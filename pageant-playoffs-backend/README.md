# PageantPlayoffs Backend

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
The `.env` file is already configured with:
- Supabase credentials
- Stripe API keys
- Frontend URL
- Port configuration

### 3. Start Server
```bash
npm start
```

The server will start on **http://localhost:3000**

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/facebook` - Facebook login
- `GET /api/auth/me` - Get current user (requires auth)

### Contests
- `GET /api/contests` - Get all active contests
- `GET /api/contests/:id` - Get single contest
- `GET /api/contests/:id/contestants` - Get contest contestants

### Voting
- `GET /api/votes/vote-packs` - Get available vote packs
- `POST /api/votes/free` - Cast free vote (requires auth)

### Payments
- `POST /api/payments/create-intent` - Create payment intent (requires auth)

### Admin (requires admin auth)
- `GET /api/admin/stats` - Get platform statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/contests` - Get all contests
- `GET /api/admin/contestants` - Get all contestants
- `POST /api/admin/contests` - Create new contest
- `POST /api/admin/contestants` - Bulk add contestants

### Health
- `GET /api/health` - Health check
- `GET /api/test-env` - Test environment variables

## Testing

### Test Health Check
```bash
curl http://localhost:3000/api/health
```

### Test Registration
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"name\":\"Test User\",\"password\":\"Test@123\"}"
```

### Test Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"Test@123\"}"
```

## Environment Variables

Required variables in `.env`:
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_KEY` - Supabase service role key
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
- `FRONTEND_URL` - Frontend URL (default: http://127.0.0.1:5500)
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)

## Troubleshooting

### Port already in use
If port 3000 is already in use, change the `PORT` in `.env` file.

### Supabase connection errors
Verify your Supabase credentials in `.env` are correct.

### CORS errors
The backend is configured to accept requests from:
- http://localhost:5500
- http://127.0.0.1:5500
- http://localhost:5501
- http://127.0.0.1:5501

If you're using a different port, update the CORS configuration in `index.js`.
