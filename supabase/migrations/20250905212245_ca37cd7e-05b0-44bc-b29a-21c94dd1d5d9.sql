-- Create enum for app roles
CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'member');

-- Create enum for gender
CREATE TYPE public.gender_type AS ENUM ('Male', 'Female');

-- Create profiles table for authenticated users
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Create contacts table with all Chelsea FC fields
CREATE TABLE public.contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  birthday TEXT, -- Format: MM-DD
  location TEXT,
  gender gender_type,
  favourite_player_past TEXT,
  favourite_player_present TEXT,
  favourite_coach TEXT,
  best_chelsea_moment TEXT,
  how_became_chelsea_fan TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create analytics_events table for tracking
CREATE TABLE public.analytics_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL,
  event_data JSONB,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Create security definer function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid UUID)
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = user_uuid LIMIT 1;
$$;

-- Create security definer function to check if user has role
CREATE OR REPLACE FUNCTION public.has_role(user_uuid UUID, check_role app_role)
RETURNS boolean
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = user_uuid AND role = check_role
  );
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles" 
  ON public.user_roles FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all user roles" 
  ON public.user_roles FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for contacts (readable by everyone, writable by authenticated users)
CREATE POLICY "Everyone can view contacts" 
  ON public.contacts FOR SELECT 
  USING (true);

CREATE POLICY "Authenticated users can insert contacts" 
  ON public.contacts FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update contacts" 
  ON public.contacts FOR UPDATE 
  TO authenticated
  USING (true);

CREATE POLICY "Admins and managers can delete contacts" 
  ON public.contacts FOR DELETE 
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin') OR 
    public.has_role(auth.uid(), 'manager')
  );

-- RLS Policies for analytics_events
CREATE POLICY "Admins can view all analytics" 
  ON public.analytics_events FOR SELECT 
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated users can insert analytics" 
  ON public.analytics_events FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Create trigger function for updating timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON public.contacts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger function to create profile and assign default role on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Insert into profiles
  INSERT INTO public.profiles (user_id, first_name, last_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    NEW.email
  );
  
  -- Assign default member role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member');
  
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Insert some sample contacts for immediate testing
INSERT INTO public.contacts (name, phone, birthday, location, gender, favourite_player_past, favourite_player_present, favourite_coach, best_chelsea_moment, how_became_chelsea_fan) VALUES
('John Smith', '+44 20 7946 0958', '03-15', 'London', 'Male', 'Frank Lampard', 'Thiago Silva', 'José Mourinho', '2012 Champions League Final', 'Born into a Chelsea family'),
('Sarah Johnson', '+44 20 7946 0234', '07-22', 'Manchester', 'Female', 'Didier Drogba', 'Sam Kerr', 'Emma Hayes', '2021 Champions League Victory', 'Fell in love with the beautiful game watching Chelsea'),
('Mike Wilson', '+44 20 7946 0567', '11-08', 'Birmingham', 'Male', 'John Terry', 'Mason Mount', 'Frank Lampard', '2005 First Premier League Title', 'Started supporting during the Roman era'),
('Emma Thompson', '+44 20 7946 0789', '01-30', 'Liverpool', 'Female', 'Ashley Cole', 'Reece James', 'Thomas Tuchel', '2021 FA Cup Final', 'Inspired by Chelsea Women'),
('David Brown', '+44 20 7946 0123', '09-12', 'Leeds', 'Male', 'Petr Čech', 'Enzo Fernández', 'Carlo Ancelotti', '2008 Champions League run', 'Dad took me to Stamford Bridge as a kid');