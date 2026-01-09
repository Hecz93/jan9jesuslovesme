-- 1. USERS (Business Owners)
create table public.profiles (
  id uuid references auth.users not null primary key,
  business_name text not null,
  business_phone text, -- The Twilio number assigned
  industry text, -- e.g., 'Dentist', 'Plumber'
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. BUSINESS KNOWLEDGE (RAG Data)
create table public.business_info (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  key text not null, -- e.g., 'opening_hours', 'parking_info'
  value text not null -- e.g., '9AM - 5PM Mon-Fri'
);

-- 3. APPOINTMENTS
create table public.appointments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  client_phone text not null,
  client_name text,
  start_time timestamp with time zone not null,
  status text default 'pending', -- pending, confirmed, cancelled
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 4. CALL LOGS (For Dashboard)
create table public.call_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  recording_url text,
  transcript text,
  sentiment_score float, -- -1.0 to 1.0
  duration_seconds int,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
