-- Create enum for user roles
CREATE TYPE public.user_role AS ENUM ('client', 'worker');

-- Create enum for booking status
CREATE TYPE public.booking_status AS ENUM ('requested', 'confirmed', 'cancelled', 'completed');

-- Create users table (extends auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create client_profiles table
CREATE TABLE public.client_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  home_area_m2 NUMERIC NOT NULL,
  rooms_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  plan_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create worker_profiles table
CREATE TABLE public.worker_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  photo_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL,
  address_text TEXT NOT NULL,
  preferred_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
  notes TEXT,
  status booking_status NOT NULL DEFAULT 'requested',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worker_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Client profiles policies
CREATE POLICY "Clients can view own profile" ON public.client_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Clients can insert own profile" ON public.client_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Clients can update own profile" ON public.client_profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Worker profiles policies
CREATE POLICY "Workers can view own profile" ON public.worker_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Workers can insert own profile" ON public.worker_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Workers can update own profile" ON public.worker_profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Bookings policies
CREATE POLICY "Clients can view own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = client_user_id);

CREATE POLICY "Clients can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = client_user_id);

CREATE POLICY "Clients can update own bookings" ON public.bookings
  FOR UPDATE USING (auth.uid() = client_user_id);

-- Workers can view all bookings
CREATE POLICY "Workers can view all bookings" ON public.bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'worker'
    )
  );

-- Workers can update booking status
CREATE POLICY "Workers can update bookings" ON public.bookings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'worker'
    )
  );

-- Create storage bucket for worker photos
INSERT INTO storage.buckets (id, name, public) VALUES ('worker-photos', 'worker-photos', true);

-- Storage policies for worker photos
CREATE POLICY "Anyone can view worker photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'worker-photos');

CREATE POLICY "Workers can upload own photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'worker-photos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Workers can update own photos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'worker-photos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add triggers for updated_at
CREATE TRIGGER update_client_profiles_updated_at
  BEFORE UPDATE ON public.client_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_worker_profiles_updated_at
  BEFORE UPDATE ON public.worker_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();