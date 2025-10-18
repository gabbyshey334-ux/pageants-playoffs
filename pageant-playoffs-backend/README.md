# PageantPlayoffs Backend

The backend API for the PageantPlayoffs platform, built with Node.js, Express, Supabase, and Stripe.

## 🚀 Features

- **RESTful API** with Express.js
- **User Authentication** with Supabase and Facebook OAuth
- **Payment Processing** with Stripe
- **Database Management** with Supabase PostgreSQL
- **Rate Limiting** for API protection
- **CORS** configuration for frontend integration
- **Environment-based** configuration

## 📁 Project Structure

```
pageant-playoffs-backend/
├── index.js              # Main server file
├── .env.example          # Environment variables template
├── package.json          # Dependencies and scripts
├── schema.sql            # Database schema
├── README.md             # This file
└── /routes/              # API route handlers
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js v18+
- npm or yarn
- Supabase account
- Stripe account

### Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd pageant-playoffs-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your actual credentials
   ```

4. **Start the server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## 🔧 Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
SUPABASE_ANON_KEY=your_supabase_anon_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# Server Configuration
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5500

# Security
CRON_SECRET=generate_a_secure_random_string_here
LOG_LEVEL=info
```

## 🔄 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/facebook` - Facebook login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Contests
- `GET /api/contests` - Get active contests
- `GET /api/contests/:id` - Get specific contest
- `GET /api/contests/:id/contestants` - Get contest contestants

### Voting
- `POST /api/votes/free` - Cast free vote
- `POST /api/votes/paid` - Cast paid votes
- `GET /api/votes/cooldown` - Get vote cooldown status

### Payments
- `POST /api/payments/create-intent` - Create Stripe payment intent
- `POST /api/payments/confirm` - Confirm payment
- `GET /api/payments/history` - Get payment history

### Admin
- `GET /api/admin/stats` - Get admin statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/contests` - Get all contests

## 🔒 Security Features

- Rate limiting to prevent abuse
- CORS configuration for controlled access
- Input validation with Joi
- XSS protection
- Helmet.js for HTTP headers security
- Environment-based configuration

## 📈 Logging

Uses Winston for logging with different levels:
- error
- warn
- info
- http
- verbose
- debug
- silly

## 🧪 Testing

Run tests with:
```bash
npm test
```

## 🚀 Deployment

### Production Environment Variables
```env
NODE_ENV=production
LOG_LEVEL=info
PORT=8080
```

### Deployment Platforms
- Heroku
- AWS Elastic Beanstalk
- DigitalOcean App Platform
- Render
- Vercel (Backend API)

## 📞 Support

For issues with the backend:
1. Check server logs
2. Verify environment variables
3. Ensure Supabase and Stripe credentials are correct
4. Test API endpoints with Postman or curl

## 📄 License

This project is licensed under the MIT License.