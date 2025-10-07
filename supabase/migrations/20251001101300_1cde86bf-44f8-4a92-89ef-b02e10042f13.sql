-- Drop the old admin-only delete policy
DROP POLICY IF EXISTS "Admins and managers can delete contacts" ON public.contacts;

-- Allow authenticated users to delete their own contacts
CREATE POLICY "Users can delete their own contacts"
ON public.contacts
FOR DELETE
TO authenticated
USING (auth.uid() = created_by);