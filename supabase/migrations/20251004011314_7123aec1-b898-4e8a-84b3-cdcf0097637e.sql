-- Delete demo/static contact data
DELETE FROM public.contacts 
WHERE name IN ('John Smith', 'Sarah Johnson', 'Mike Wilson', 'Emma Thompson', 'David Brown');

-- Update the handle_new_user function to default to 'manager' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  -- Insert into profiles
  INSERT INTO public.profiles (user_id, first_name, last_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    NEW.email
  );
  
  -- Assign default manager role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'manager');
  
  RETURN NEW;
END;
$function$;

-- Set default role to 'manager' in user_roles table
ALTER TABLE public.user_roles ALTER COLUMN role SET DEFAULT 'manager'::app_role;