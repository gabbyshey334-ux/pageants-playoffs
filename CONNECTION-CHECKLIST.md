# PageantPlayoffs Connection Checklist

Follow this checklist to ensure 100% connectivity between frontend and backend with your Supabase database.

## Prerequisites

- [ ] Node.js installed (v14 or higher)
- [ ] Supabase account with project created
- [ ] Supabase database tables created using schema.sql
- [ ] Environment variables configured in `.env` file

## Step 1: Verify Environment Configuration

1. [ ] Check that `pageant-playoffs-backend/.env` file exists
2. [ ] Verify the following variables are set:
   - `SUPABASE_URL`=your_supabase_project_url
   - `SUPABASE_SERVICE_KEY`=your_supabase_service_key
   - `SUPABASE_ANON_KEY`=your_supabase_anon_key
   - `STRIPE_SECRET_KEY`=your_stripe_secret_key (optional for testing)
   - `STRIPE_WEBHOOK_SECRET`=your_stripe_webhook_secret (optional for testing)

## Step 2: Test Database Connection

1. [ ] Open terminal/command prompt
2. [ ] Navigate to `pageant-playoffs-backend` directory
3. [ ] Run the quick database test:
   ```bash
   node quick-db-test.js
   ```
4. [ ] Verify you see "✅ Database connection successful!"

## Step 3: Verify Database Tables

1. [ ] Run the table verification script:
   ```bash
   node verify-tables.js
   ```
2. [ ] Check that all required tables show "✅ table: OK"
3. [ ] Verify sample data exists in vote_packs, contests, and badges tables

## Step 4: Start Backend Server

1. [ ] Run the backend server:
   ```bash
   npm start
   ```
2. [ ] Verify the server starts without errors
3. [ ] Check that you see:
   ```
   🚀 PageantPlayoffs API running on port 3000
   ```

## Step 5: Test Backend API

1. [ ] Open your browser
2. [ ] Navigate to: http://localhost:3000/api/health
3. [ ] Verify you see a JSON response with status "OK"
4. [ ] Test other endpoints:
   - http://localhost:3000/api/stats/homepage
   - http://localhost:3000/api/contests
   - http://localhost:3000/api/votes/vote-packs

## Step 6: Test Frontend-Backend Connection

1. [ ] Start the frontend server (if not already running):
   ```bash
   cd ../pageant-playoffs-frontend
   npx serve
   ```
2. [ ] Note the port number (usually 3000 or 5000)
3. [ ] Open your browser and navigate to the frontend
4. [ ] Go to the connection test page:
   - http://localhost:5000/connection-test.html (adjust port as needed)
5. [ ] Run all connection tests and verify they pass

## Step 7: Verify All Features

1. [ ] Test homepage stats loading
2. [ ] Test contest browsing
3. [ ] Test vote pack retrieval
4. [ ] Test contestant profiles (if sample data exists)
5. [ ] Test voting functionality (free votes)
6. [ ] Test payment functionality (with test cards)

## Troubleshooting

### If Backend Won't Start:
- [ ] Check that all environment variables are set correctly
- [ ] Verify Supabase credentials are correct
- [ ] Check for port conflicts (port 3000 might be in use)

### If Database Connection Fails:
- [ ] Verify Supabase project URL is correct
- [ ] Check that service key has proper permissions
- [ ] Ensure database tables are created using schema.sql

### If Frontend Can't Connect to Backend:
- [ ] Check that backend server is running
- [ ] Verify CORS configuration in backend
- [ ] Check API_BASE_URL in frontend api.js file
- [ ] Ensure both frontend and backend are on compatible ports

### If Vote Packs Don't Load:
- [ ] Verify vote_packs table exists in database
- [ ] Check that vote_packs table has sample data
- [ ] Verify the /api/votes/vote-packs endpoint returns data

## Common Issues and Solutions

### Issue: "Module not found: xss-clean"
**Solution:** Run `npm install xss-clean` in the backend directory

### Issue: "Supabase connection failed"
**Solution:** 
1. Verify SUPABASE_URL format (should start with https://)
2. Verify service key is correct (should start with eyJ...)
3. Check network connectivity

### Issue: "Table does not exist"
**Solution:**
1. Run schema.sql in Supabase SQL Editor
2. Run setup-database.js script
3. Verify table names match exactly

### Issue: "CORS error in browser"
**Solution:**
1. Check CORS configuration in backend index.js
2. Ensure frontend URL is in allowed origins
3. Restart backend server after CORS changes

## Success Criteria

When all of the following are true, your system is 100% connected:

- [ ] Backend server starts without errors
- [ ] Database connection test passes
- [ ] All required tables exist and are accessible
- [ ] API endpoints return data (not 404 or 500 errors)
- [ ] Frontend can successfully call backend APIs
- [ ] Vote packs load correctly
- [ ] Contests load correctly
- [ ] Homepage stats display properly

## Need Help?

If you're still having connection issues:

1. Check the terminal output for specific error messages
2. Verify all environment variables are set correctly
3. Ensure Supabase database tables are created
4. Confirm both frontend and backend servers are running
5. Check browser developer tools for network errors

For additional support, please share:
1. The exact error message you're seeing
2. Your environment variable configuration (without sensitive data)
3. The output of the quick-db-test.js script
4. Screenshots of any error messages in browser console