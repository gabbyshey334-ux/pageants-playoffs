# PageantPlayoffs Complete Setup Guide

A comprehensive guide to setting up the PageantPlayoffs platform locally.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** v18 or higher
- **Git** (for version control)
- **Modern web browser** (Chrome, Firefox, Edge, Safari)
- **Text editor** (VS Code, Sublime Text, etc.)

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/pageant-playoffs.git
   cd pageant-playoffs
   ```

2. **Install backend dependencies**
   ```bash
   cd pageant-playoffs-backend
   npm install
   cd ..
   ```

3. **Install frontend dependencies (optional)**
   ```bash
   cd pageant-playoffs-frontend
   npm install serve -g
   cd ..
   ```

4. **Configure environment variables**
   ```bash
   cd pageant-playoffs-backend
   cp .env.example .env
   # Edit .env with your actual credentials
   cd ..
   ```

5. **Start the servers**
   ```bash
   # Start backend server
   cd pageant-playoffs-backend
   npm start
   
   # In a new terminal, start frontend server
   cd pageant-playoffs-frontend
   npx serve
   ```

## 🔧 Backend Setup

### 1. Environment Configuration

Create a `.env` file in the `pageant-playoffs-backend` directory based on `.env.example`:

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

# Facebook App (for OG tags)
FACEBOOK_APP_ID=your_facebook_app_id
```

### 2. Supabase Setup

1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Get your project URL and API keys from Settings > API
4. Run the database schema from `schema.sql`
5. Configure Row Level Security (RLS) as needed

### 3. Stripe Setup

1. Create a Stripe account at https://stripe.com
2. Get your API keys from Developers > API keys
3. Set up webhook endpoints for payment confirmation

### 4. Facebook App Setup

1. Create a Facebook Developer account at https://developers.facebook.com
2. Create a new app
3. Add "Facebook Login" product
4. Configure OAuth redirect URLs
5. Get your App ID

## 🖥️ Frontend Setup

### 1. Development Server

You can use any of these methods to serve the frontend:

**Option 1: Using serve (recommended)**
```bash
cd pageant-playoffs-frontend
npx serve
```

**Option 2: Using Python**
```bash
cd pageant-playoffs-frontend
python -m http.server 8000
```

**Option 3: Using the provided batch files**
```bash
# Double-click start-frontend.bat
# or run from command line
start-frontend.bat
```

### 2. Configuration

Update the following files with your actual credentials:

1. **Facebook App ID** in `js/auth.js`:
   ```javascript
   appId: 'your-facebook-app-id'
   ```

2. **API Base URL** in `js/api.js` (if different from localhost:3000):
   ```javascript
   const API_BASE_URL = 'http://localhost:3000';
   ```

3. **Stripe Public Key** in `js/voting.js`:
   ```javascript
   const STRIPE_PUBLIC_KEY = 'pk_test_your_stripe_public_key';
   ```

## 🗄️ Database Setup

### 1. Schema Installation

Run the `schema.sql` file in your Supabase SQL editor to create all necessary tables:

```sql
-- This will create tables for:
-- users, contests, contestants, votes, payments, comments, etc.
```

### 2. RLS Configuration

Run the security scripts to enable Row Level Security:

1. `enable-rls-secure.sql` - Enable RLS with secure policies
2. `grant-permissions.sql` - Grant necessary permissions
3. `fix-permissions.sql` - Fix any permission issues

### 3. Sample Data

Optionally, populate the database with sample data using the provided scripts.

## 🔌 API Integration

### Backend Endpoints

The frontend communicates with the backend via these endpoints:

- **Auth**: `/api/auth/*`
- **Contests**: `/api/contests/*`
- **Contestants**: `/api/contestants/*`
- **Votes**: `/api/votes/*`
- **Payments**: `/api/payments/*`
- **Admin**: `/api/admin/*`

### Testing API

You can test the API using curl or Postman:

```bash
# Health check
curl http://localhost:3000/api/health

# Test environment variables
curl http://localhost:3000/api/test-env
```

## 🔐 Authentication Setup

### Email/Password Authentication

Handled automatically through Supabase Auth.

### Facebook OAuth

1. Configure Facebook App with correct OAuth redirect URLs
2. Update App ID in frontend
3. Backend verifies tokens with Facebook Graph API

## 💰 Payment Setup

### Stripe Integration

1. Configure Stripe keys in backend `.env`
2. Set up webhook endpoint in Stripe Dashboard
3. Update public key in frontend
4. Test with Stripe test keys before going live

### Vote Pack Pricing

Default vote pack pricing:
- $5 - 50 votes
- $10 - 120 votes
- $25 - 350 votes
- $50 - 800 votes
- $100 - 2000 votes

## 🧪 Testing

### Backend Tests

Run backend tests:
```bash
cd pageant-playoffs-backend
npm test
```

### Frontend Tests

Test pages are included:
- `test-login.html`
- `test-register.html`
- `test-premium-leaderboard.html`

### API Testing

Use the provided test scripts:
- `test-connection.js` - Test database connection
- `quick-db-test.js` - Quick database test
- `verify-tables.js` - Verify table structure

## 🐛 Troubleshooting

### Common Issues

1. **Server won't start**
   - Check if port 3000 is already in use
   - Verify all environment variables are set
   - Check for syntax errors in `.env` file

2. **Frontend can't connect to backend**
   - Verify backend is running on port 3000
   - Check CORS configuration
   - Ensure FRONTEND_URL matches your frontend server

3. **Facebook login not working**
   - Verify Facebook App ID
   - Check OAuth redirect URLs
   - Ensure app is in development mode or published

4. **Payment processing issues**
   - Verify Stripe keys
   - Check webhook configuration
   - Test with Stripe test keys

### Logs and Debugging

Backend logs are output to console. For more detailed logging:
```env
LOG_LEVEL=debug
```

Frontend debugging:
- Open browser developer tools
- Check console for errors
- Inspect network requests to API

## 🚀 Production Deployment

### Backend Deployment

Recommended platforms:
- **Heroku** - Easy deployment with environment variables
- **AWS Elastic Beanstalk** - Scalable deployment
- **DigitalOcean App Platform** - Simple deployment
- **Render** - Free tier available

Environment variables for production:
```env
NODE_ENV=production
LOG_LEVEL=info
PORT=8080
```

### Frontend Deployment

Recommended platforms:
- **Netlify** - Drag and drop deployment
- **Vercel** - Fast global CDN
- **GitHub Pages** - Free hosting
- **Firebase Hosting** - Google's CDN

### Domain Configuration

1. Point domain DNS to your hosting provider
2. Update FRONTEND_URL in backend `.env`
3. Configure SSL certificates (most platforms provide free SSL)

## 🔒 Security Considerations

### Environment Variables

Never commit `.env` files to version control. Use `.env.example` as a template.

### API Security

- Rate limiting is implemented
- CORS is configured
- Input validation with Joi
- XSS protection middleware

### Database Security

- Row Level Security enabled
- Service role keys only used in backend
- Anonymous keys used in frontend

## 📈 Performance Optimization

### Backend

- Connection pooling with Supabase
- Rate limiting to prevent abuse
- Caching where appropriate
- Efficient database queries

### Frontend

- Lazy loading of images
- Code splitting (manual)
- Asset optimization
- Efficient DOM manipulation

## 🔄 Maintenance

### Regular Tasks

1. Update dependencies
   ```bash
   npm outdated
   npm update
   ```

2. Monitor logs for errors
3. Check payment processing
4. Verify database backups
5. Update SSL certificates

### Updates

When pulling updates from repository:
1. Check for new environment variables
2. Run `npm install` if package.json changed
3. Review database schema changes
4. Test all functionality

## 📞 Support

For issues with setup:
1. Check this documentation
2. Review error messages in logs
3. Verify all configuration steps
4. Contact development team

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.