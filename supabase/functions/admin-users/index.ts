import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    // Verify requesting user is admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { data: roleData } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (roleData?.role !== 'admin') {
      throw new Error('Admin access required');
    }

    const body = await req.json();
    const { action } = body;

    switch (action) {
      case 'list': {
        // Get all users from auth.users
        const { data: { users }, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
        
        if (usersError) throw usersError;

        // Get profiles and roles for each user
        const usersWithDetails = await Promise.all(
          users.map(async (authUser) => {
            const { data: profile } = await supabaseAdmin
              .from('profiles')
              .select('first_name, last_name, email')
              .eq('user_id', authUser.id)
              .maybeSingle();

            const { data: roleData } = await supabaseAdmin
              .from('user_roles')
              .select('role')
              .eq('user_id', authUser.id)
              .maybeSingle();

            return {
              id: authUser.id,
              email: authUser.email,
              first_name: profile?.first_name,
              last_name: profile?.last_name,
              role: roleData?.role || 'manager',
              created_at: authUser.created_at,
            };
          })
        );

        return new Response(
          JSON.stringify({ users: usersWithDetails }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'create': {
        const { email, password, firstName, lastName, role } = body;

        // Create user in auth
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            first_name: firstName,
            last_name: lastName,
          }
        });

        if (createError) throw createError;

        // Insert into profiles
        await supabaseAdmin
          .from('profiles')
          .insert({
            user_id: newUser.user.id,
            first_name: firstName,
            last_name: lastName,
            email: email
          });

        // Set role (default to manager)
        await supabaseAdmin
          .from('user_roles')
          .upsert({
            user_id: newUser.user.id,
            role: role || 'manager'
          });

        // Log activity for user creation
        await supabaseAdmin.from('user_activity_logs').insert({
          user_id: user.id,
          activity_type: 'create_user',
          activity_description: `Created new user account: ${email}`,
          metadata: { 
            targetUserId: newUser.user.id, 
            email, 
            firstName, 
            lastName, 
            role: role || 'manager' 
          }
        });

        console.log(`User created: ${email} by admin ${user.id}`);

        return new Response(
          JSON.stringify({ success: true, user: newUser.user }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'update': {
        const { userId, email, firstName, lastName, role, password } = body;

        // Get existing user info for logging
        const { data: existingProfile } = await supabaseAdmin
          .from('profiles')
          .select('email, first_name, last_name')
          .eq('user_id', userId)
          .maybeSingle();

        // Update auth user
        const updates: any = {};
        if (email) updates.email = email;
        if (password) updates.password = password;
        if (firstName || lastName) {
          updates.user_metadata = { first_name: firstName, last_name: lastName };
        }

        if (Object.keys(updates).length > 0) {
          const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
            userId,
            updates
          );
          if (updateError) throw updateError;
        }

        // Update profile
        if (firstName || lastName || email) {
          await supabaseAdmin
            .from('profiles')
            .update({
              first_name: firstName,
              last_name: lastName,
              email: email,
            })
            .eq('user_id', userId);
        }

        // Update role
        if (role) {
          await supabaseAdmin
            .from('user_roles')
            .update({ role })
            .eq('user_id', userId);
        }

        // Log activity for user update
        await supabaseAdmin.from('user_activity_logs').insert({
          user_id: user.id,
          activity_type: 'update_user',
          activity_description: `Updated user account: ${email || existingProfile?.email || userId}`,
          metadata: { 
            targetUserId: userId, 
            email, 
            firstName, 
            lastName, 
            role,
            passwordChanged: !!password,
            previousEmail: existingProfile?.email,
            previousName: `${existingProfile?.first_name || ''} ${existingProfile?.last_name || ''}`.trim()
          }
        });

        console.log(`User updated: ${userId} by admin ${user.id}`);

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'delete': {
        const { userId } = body;

        // Get user info before deletion for logging
        const { data: deletedUserProfile } = await supabaseAdmin
          .from('profiles')
          .select('email, first_name, last_name')
          .eq('user_id', userId)
          .maybeSingle();

        const deletedEmail = deletedUserProfile?.email || userId;
        const deletedName = `${deletedUserProfile?.first_name || ''} ${deletedUserProfile?.last_name || ''}`.trim();

        // Log activity BEFORE deletion (since we need the user info)
        await supabaseAdmin.from('user_activity_logs').insert({
          user_id: user.id,
          activity_type: 'delete_user',
          activity_description: `Deleted user account: ${deletedEmail}`,
          metadata: { 
            targetUserId: userId, 
            deletedEmail,
            deletedName: deletedName || 'Unknown'
          }
        });

        const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
        if (deleteError) throw deleteError;

        console.log(`User deleted: ${deletedEmail} by admin ${user.id}`);

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        throw new Error('Invalid action');
    }
  } catch (error: any) {
    console.error('Error in admin-users function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: error.message.includes('Unauthorized') || error.message.includes('Admin') ? 403 : 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
