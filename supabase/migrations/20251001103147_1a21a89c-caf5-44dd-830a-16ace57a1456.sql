-- Upgrade existing user to admin role
UPDATE public.user_roles
SET role = 'admin'
WHERE user_id = '7dc9a1a6-aa95-4c87-8c69-c19b165f2d97';