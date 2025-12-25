import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { showToast } from "@/components/ui/custom-toast";
import { getUserDisplayName } from "@/lib/userUtils";
import { trimFormData } from "@/lib/formUtils";

export interface Contact {
  id: string;
  name: string;
  phone?: string;
  birthday?: string;
  location?: string;
  gender?: "Male" | "Female";
  favourite_player_past?: string;
  favourite_player_present?: string;
  favourite_coach?: string;
  best_chelsea_moment?: string;
  how_became_chelsea_fan?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export const useContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, userRole } = useAuth();

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("contacts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching contacts:", error);
        showToast.error("Failed to load contacts");
        return;
      }

      setContacts(data || []);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      showToast.error("Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const addContact = async (
    contactData: Omit<
      Contact,
      "id" | "created_at" | "updated_at" | "created_by"
    >
  ) => {
    if (!user) {
      showToast.error("You must be logged in to add contacts");
      return { data: null, error: new Error("Not authenticated") };
    }

    try {
      const trimmedData = trimFormData(contactData);

      // Check for duplicate phone number
      if (trimmedData.phone) {
        const { data: existingContact } = await supabase
          .from("contacts")
          .select("id, name, phone")
          .eq("phone", trimmedData.phone)
          .maybeSingle();

        if (existingContact) {
          showToast.error(
            "Phone number already in use",
            `This number is already assigned to ${existingContact.name}`
          );
          return { data: null, error: new Error("Duplicate phone number") };
        }
      }

      const { data, error } = await supabase
        .from("contacts")
        .insert([
          {
            ...trimmedData,
            created_by: user.id,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Error adding contact:", error);
        showToast.error("Failed to add contact");
        return { data: null, error };
      }

      setContacts((prev) => [data, ...prev]);
      showToast.success("Contact added successfully");

      // Track activity
      const userName = await getUserDisplayName(user.id);

      await supabase.from("analytics_events").insert({
        event_type: "contact_action",
        user_id: user.id,
        event_data: {
          action: "create",
          target: "member",
          targetName: data.name,
          userName,
        },
      });

      // Also log to user_activity_logs for admin history
      await supabase.from("user_activity_logs").insert({
        user_id: user.id,
        activity_type: "create_contact",
        activity_description: `Created a new contact: ${data.name}`,
        metadata: { contactName: data.name, contactId: data.id },
      });

      return { data, error: null };
    } catch (error: any) {
      console.error("Error adding contact:", error);
      showToast.error("Failed to add contact");
      return { data: null, error };
    }
  };

  const updateContact = async (id: string, updates: Partial<Contact>) => {
    if (!user) {
      showToast.error("You must be logged in to update contacts");
      return { data: null, error: new Error("Not authenticated") };
    }

    try {
      const trimmedUpdates = trimFormData(updates);

      // Check for duplicate phone number (excluding current contact)
      if (trimmedUpdates.phone) {
        const { data: existingContact } = await supabase
          .from("contacts")
          .select("id, name, phone")
          .eq("phone", trimmedUpdates.phone)
          .neq("id", id)
          .maybeSingle();

        if (existingContact) {
          showToast.error(
            "Phone number already in use",
            `This number is already assigned to ${existingContact.name}`
          );
          return { data: null, error: new Error("Duplicate phone number") };
        }
      }

      const { data, error } = await supabase
        .from("contacts")
        .update(trimmedUpdates)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.error("Error updating contact:", error);
        showToast.error("Failed to update contact");
        return { data: null, error };
      }

      setContacts((prev) =>
        prev.map((contact) => (contact.id === id ? data : contact))
      );
      showToast.success("Contact updated successfully");

      // Track activity
      const userName = await getUserDisplayName(user.id);

      await supabase.from("analytics_events").insert({
        event_type: "contact_action",
        user_id: user.id,
        event_data: {
          action: "update",
          target: "member",
          targetName: data.name,
          userName,
        },
      });

      // Also log to user_activity_logs for admin history
      await supabase.from("user_activity_logs").insert({
        user_id: user.id,
        activity_type: "update_contact",
        activity_description: `Updated contact: ${data.name}`,
        metadata: {
          contactName: data.name,
          contactId: data.id,
          changes: Object.keys(trimmedUpdates),
        },
      });

      return { data, error: null };
    } catch (error: any) {
      console.error("Error updating contact:", error);
      showToast.error("Failed to update contact");
      return { data: null, error };
    }
  };

  const deleteContact = async (id: string) => {
    if (!user) {
      showToast.error("You must be logged in to delete contacts");
      return { error: new Error("Not authenticated") };
    }

    try {
      // Get contact name before deleting
      const contact = contacts.find((c) => c.id === id);
      const contactName = contact?.name || "Unknown";

      const { error } = await supabase.from("contacts").delete().eq("id", id);

      if (error) {
        console.error("Error deleting contact:", error);
        showToast.error("Failed to delete contact");
        return { error };
      }

      setContacts((prev) => prev.filter((contact) => contact.id !== id));
      showToast.success("Contact deleted successfully");

      // Track activity
      const userName = await getUserDisplayName(user.id);

      await supabase.from("analytics_events").insert({
        event_type: "contact_action",
        user_id: user.id,
        event_data: {
          action: "delete",
          target: "member",
          targetName: contactName,
          userName,
        },
      });

      // Also log to user_activity_logs for admin history
      await supabase.from("user_activity_logs").insert({
        user_id: user.id,
        activity_type: "delete_contact",
        activity_description: `Deleted contact: ${contactName}`,
        metadata: { contactName, contactId: id },
      });

      return { error: null };
    } catch (error: any) {
      console.error("Error deleting contact:", error);
      showToast.error("Failed to delete contact");
      return { error };
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  return {
    contacts,
    loading,
    addContact,
    updateContact,
    deleteContact,
    refetch: fetchContacts,
  };
};
