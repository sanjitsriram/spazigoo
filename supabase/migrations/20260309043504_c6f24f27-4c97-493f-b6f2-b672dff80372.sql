-- Remove duplicate business role from driver account
DELETE FROM public.user_roles 
WHERE user_id = 'afb224e3-ca10-43bb-b164-9287e2faa9a1' 
AND role = 'business';