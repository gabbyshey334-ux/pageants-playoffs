# PageantPlayoffs - Server Setup Guide

## Quick Start Instructions

### 1. Start the Backend Server

Open a terminal in the backend folder and run:

```bash
cd pageant-playoffs-backend
npm start
```

The backend will start on **http://localhost:3000**

You should see:
```
🚀 PageantPlayoffs API running on port 3000
📊 Environment: development
🔗 Supabase: Connected
💳 Stripe: Ready
```

### 2. Start the Frontend Server

Open another terminal or use Live Server in VS Code:

**Option A: Using Live Server (Recommended)**
- Right-click on `index.html` in the `pageant-playoffs-frontend` folder
- Select "Open with Live Server"
- It will open on **http://127.0.0.1:5500** or **http://localhost:5500**

**Option B: Using Python**
```bash
cd pageant-playoffs-frontend
python -m http.server 5500
```

**Option C: Using Node.js http-server**
```bash
cd pageant-playoffs-frontend
npx http-server -p 5500
```

### 3. Test the Connection

Open your browser and navigate to:
- Frontend: **http://127.0.0.1:5500** or **http://localhost:5500**
- Backend Health Check: **http://localhost:3000/api/health**

### 4. Test Login/Signup

1. Go to **http://127.0.0.1:5500/register.html**
2. Create a new account with:
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Password: Test@123 (must meet requirements)
   - Confirm Password: Test@123
   - Check "I agree to terms"
3. Click "Create Account"

If successful, you'll be redirected to the contest page.

To test login:
1. Go to **http://127.0.0.1:5500/login.html**
2. Enter the credentials you just created
3. Click "Sign In"

## Troubleshooting

### Backend won't start
- Make sure you're in the `pageant-playoffs-backend` folder
- Run `npm install` to install dependencies
- Check that `.env` file exists with all required variables

### Frontend can't connect to backend
- Verify backend is running on port 3000
- Check browser console (F12) for error messages
- Make sure you're accessing frontend via http://127.0.0.1:5500 or http://localhost:5500

### CORS errors
- Backend is configured to accept requests from:
  - http://localhost:5500
  - http://127.0.0.1:5500
  - http://localhost:5501
  - http://127.0.0.1:5501

### Login/Signup errors
- Check browser console for detailed error messages
- Verify Supabase credentials in `.env` file
- Make sure password meets requirements:
  - At least 8 characters
  - One uppercase letter
  - One lowercase letter
  - One special character

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Health Check
- GET `/api/health` - Check if backend is running

## Configuration Files

### Backend (.env)
Located in `pageant-playoffs-backend/.env`
Contains Supabase, Stripe, and other API keys

### Frontend (js/api.js & js/utils.js)
API_BASE_URL is set to `http://localhost:3000`

## Notes

- Both servers must be running simultaneously
- Backend runs on port 3000
- Frontend runs on port 5500 (or 5501)
- All API calls from frontend go to http://localhost:3000
