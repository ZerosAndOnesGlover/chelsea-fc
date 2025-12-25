-- Add DELETE policy for admins on analytics_events table
CREATE POLICY "Admins can delete analytics"
ON public.analytics_events
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));