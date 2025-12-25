-- Create audit trail table for tracking user activities
CREATE TABLE public.user_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type text NOT NULL,
  activity_description text,
  metadata jsonb,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX idx_user_activity_logs_user_id ON public.user_activity_logs(user_id);
CREATE INDEX idx_user_activity_logs_created_at ON public.user_activity_logs(created_at DESC);
CREATE INDEX idx_user_activity_logs_activity_type ON public.user_activity_logs(activity_type);

-- Enable RLS
ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view all activity logs"
  ON public.user_activity_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can insert their own activity
CREATE POLICY "Users can insert their own activity"
  ON public.user_activity_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Clean existing data - trim whitespace and collapse multiple spaces
UPDATE public.contacts 
SET location = TRIM(REGEXP_REPLACE(location, '\s+', ' ', 'g')) 
WHERE location IS NOT NULL AND location != TRIM(REGEXP_REPLACE(location, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET favourite_player_present = TRIM(REGEXP_REPLACE(favourite_player_present, '\s+', ' ', 'g')) 
WHERE favourite_player_present IS NOT NULL AND favourite_player_present != TRIM(REGEXP_REPLACE(favourite_player_present, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET favourite_player_past = TRIM(REGEXP_REPLACE(favourite_player_past, '\s+', ' ', 'g')) 
WHERE favourite_player_past IS NOT NULL AND favourite_player_past != TRIM(REGEXP_REPLACE(favourite_player_past, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET favourite_coach = TRIM(REGEXP_REPLACE(favourite_coach, '\s+', ' ', 'g')) 
WHERE favourite_coach IS NOT NULL AND favourite_coach != TRIM(REGEXP_REPLACE(favourite_coach, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET best_chelsea_moment = TRIM(REGEXP_REPLACE(best_chelsea_moment, '\s+', ' ', 'g')) 
WHERE best_chelsea_moment IS NOT NULL AND best_chelsea_moment != TRIM(REGEXP_REPLACE(best_chelsea_moment, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET how_became_chelsea_fan = TRIM(REGEXP_REPLACE(how_became_chelsea_fan, '\s+', ' ', 'g')) 
WHERE how_became_chelsea_fan IS NOT NULL AND how_became_chelsea_fan != TRIM(REGEXP_REPLACE(how_became_chelsea_fan, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET name = TRIM(REGEXP_REPLACE(name, '\s+', ' ', 'g')) 
WHERE name != TRIM(REGEXP_REPLACE(name, '\s+', ' ', 'g'));

UPDATE public.contacts 
SET phone = TRIM(REGEXP_REPLACE(phone, '\s+', ' ', 'g')) 
WHERE phone IS NOT NULL AND phone != TRIM(REGEXP_REPLACE(phone, '\s+', ' ', 'g'));