-- Check if tables exist and their permissions
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE schemaname = 'public' 
    AND tablename IN ('users', 'contests', 'contestants', 'votes', 'payments', 'comments', 'payouts')
ORDER BY tablename;

-- Check RLS status
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
    AND tablename IN ('users', 'contests', 'contestants', 'votes', 'payments', 'comments', 'payouts')
ORDER BY tablename;

-- Try to select from contests
SELECT * FROM contests LIMIT 1;
