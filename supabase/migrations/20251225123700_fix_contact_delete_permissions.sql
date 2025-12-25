-- Add policy for admins and managers to delete all contacts
CREATE POLICY "Admins and managers can delete all contacts"
ON public.contacts
FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR
  public.has_role(auth.uid(), 'manager')
);