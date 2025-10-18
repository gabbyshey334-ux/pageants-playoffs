# 🎉 Pageant Playoffs - Full-Stack Voting Platform

A modern, professional voting platform for beauty pageants built with cutting-edge web technologies. Users can register, vote for contestants, and purchase vote packages through a seamless payment experience powered by Stripe.

![Pageant Playoffs](https://img.shields.io/badge/Status-Production--Ready-green?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-1.0.0-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)

## ✨ Features

### 🔐 Authentication & User Management
- **Secure Registration/Login** with JWT authentication
- **Professional Auth UI** with modern design and smooth animations
- **User Profile Management** with Supabase integration
- **Role-based Access Control** (Admin & User roles)
- **Facebook OAuth Integration** with one-click login

### 🗳️ Voting System
- **Free Votes** every 10 minutes
- **Premium Vote Packs** with Stripe integration
- **Real-time Leaderboards** with live updates
- **Voting Cooldowns** to prevent abuse
- **Vote History** tracking

### 👑 Contest Management
- **Multi-tier Contests** (City, State, National)
- **Contestant Profiles** with photos and bios
- **Badge System** for achievements
- **Contest Categories** and filtering
- **Admin Dashboard** for contest management

### 📱 Social Features
- **Facebook Login** (priority authentication method)
- **One-click Facebook Sharing** for contestants
- **Rich Link Previews** with Open Graph tags
- **Instagram and TikTok** sharing options
- **Comments System** for contestant profiles

### 💰 Payments & Monetization
- **Stripe Integration** for secure payments
- **Multiple Vote Pack Options** ($5, $10, $25, $50, $100)
- **Payment History** tracking
- **Secure Checkout** process

### 🎨 Design & UX
- **Mobile-first Responsive Design**
- **Clean, Energetic Interface** with purple and gold branding
- **Smooth Animations** and transitions
- **Intuitive Navigation** and user flows
- **Professional UI Components**

## 🛠️ Tech Stack

### Frontend
- **HTML5, CSS3, JavaScript (ES6+)**
- **Responsive Design** with CSS Grid and Flexbox
- **Modern CSS** with variables and animations
- **Vanilla JavaScript** (no frameworks for lightweight performance)

### Backend
- **Node.js** with Express.js
- **Supabase** for database and authentication
- **Stripe** for payment processing
- **RESTful API** architecture

### Authentication
- **JWT Tokens** for session management
- **Facebook OAuth** for social login
- **Email/Password** authentication
- **Role-based Access Control**

### Database
- **PostgreSQL** via Supabase
- **Real-time Subscriptions** for live updates
- **Row Level Security** for data protection
- **Database Functions** for business logic

### Deployment
- **Frontend**: Static hosting ready
- **Backend**: Node.js server deployment ready
- **Database**: Supabase cloud hosting
- **Payments**: Stripe production ready

## 📁 Project Structure

```
PAGEANTSPLAYOFFS/
├── pageant-playoffs-frontend/
│   ├── assets/
│   │   ├── icons/
│   │   └── images/
│   ├── css/
│   ├── js/
│   └── *.html
├── pageant-playoffs-backend/
│   ├── index.js
│   ├── .env
│   └── package.json
├── documentation/
│   ├── FACEBOOK-INTEGRATION-GUIDE.md
│   ├── FINAL-FACEBOOK-CHECKLIST.md
│   └── PROJECT-COMPLETION-SUMMARY.md
└── README.md
```

## 🚀 Quick Start

1. **Clone the repository**
2. **Set up environment variables** in backend `.env` file
3. **Install dependencies**: `npm install` in both frontend and backend directories
4. **Start backend server**: `npm start` in backend directory
5. **Start frontend server**: `npx serve` in frontend directory
6. **Access application** at `http://localhost:3000`

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the backend directory with:
```
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_key
SUPABASE_ANON_KEY=your_anon_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5500
CRON_SECRET=your_cron_secret
LOG_LEVEL=info
```

### Facebook Integration
1. Create a Facebook App at https://developers.facebook.com/
2. Add "Facebook Login" product
3. Configure OAuth redirect URLs
4. Update Facebook App ID in `js/auth.js`

## 🎯 Key Features Implementation Status

### ✅ Completed Features
- **Premium Vote Packs Page**: Fully styled with complete CSS
- **Logo Display Issues**: Fixed with relative path corrections
- **Login/Registration**: Fully functional with proper error handling
- **Facebook Integration**: Complete implementation with all must-have features
- **Backend Server**: Running successfully with all dependencies
- **Frontend Server**: Serving all pages correctly

### 📋 Documentation
- **Facebook Integration Guide**: Complete implementation details
- **Final Verification Checklist**: All features verified
- **Project Completion Summary**: Comprehensive overview
- **Setup Guide**: Complete setup instructions
- **Backend README**: Backend-specific documentation
- **Frontend README**: Frontend-specific documentation

## 📞 Support

For issues with the platform:
1. Check the documentation files
2. Verify environment variables
3. Test Facebook App configuration
4. Contact development team for code issues

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

# PageantPlayoffs - Complete Voting Platform

A modern, responsive web application for pageant competitions with voting functionality, contestant profiles, and real-time leaderboards.

![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)

## ✨ Features

### 🔐 Authentication & User Management
- **Secure Registration/Login** with JWT authentication
- **Professional Auth UI** with modern design and smooth animations
- **User Profile Management** with Supabase integration
- **Role-based Access Control** (Admin & User roles)

### 🗳️ Voting System
- **Free Daily Votes** with cooldown system (10 minutes)
- **Premium Vote Packages** with competitive pricing
- **Real-time Vote Counting** and leaderboard updates
- **Professional Payment Flow** with Stripe Elements

### 💳 Payment Integration
- **Stripe Elements** for secure, PCI-compliant payments
- **Multiple Vote Packages** (150 to 5,000 votes)
- **Instant Vote Credits** upon successful payment
- **Payment History** and transaction tracking

### 🎨 Modern UI/UX
- **Responsive Design** that works on all devices
- **Dark/Light Theme Support** with smooth transitions
- **Professional Animations** and micro-interactions
- **Accessibility Compliant** with proper ARIA labels

### 📊 Contest Management
- **Dynamic Contests** with customizable levels (City → State → National)
- **Automated Advancement** system for winners
- **Prize Pool Distribution** with percentage-based calculations
- **Real-time Rankings** and statistics

## 🚀 Tech Stack

### Frontend
- **HTML5/CSS3** - Modern semantic markup and responsive design
- **Vanilla JavaScript** - No frameworks, pure ES6+ code
- **Stripe Elements** - Secure payment forms
- **Font Awesome** - Beautiful icons and typography

### Backend
- **Node.js/Express** - Scalable REST API
- **Supabase** - PostgreSQL database with real-time features
- **JWT Authentication** - Secure token-based auth
- **Stripe** - Payment processing and webhooks

### DevOps & Tools
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API protection
- **Error Handling** - Comprehensive error management
- **Environment Config** - Secure credential management

## 📁 Project Structure

```
pageant-playoffs/
├── pageant-playoffs-backend/          # Express.js API server
│   ├── index.js                       # Main server file
│   ├── package.json                   # Dependencies
│   └── .env.example                   # Environment variables
├── pageant-playoffs-frontend/         # Static website
│   ├── index.html                     # Homepage
│   ├── login.html                     # Authentication
│   ├── register.html                  # User registration
│   ├── contestant.html                # Contestant profiles
│   ├── vote-packs.html                # Payment modal
│   ├── css/                           # Stylesheets
│   ├── js/                            # JavaScript modules
│   └── assets/                        # Images and icons
└── README.md                          # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Git**
- **Supabase Account** (for database)
- **Stripe Account** (for payments)

### Backend Setup

1. **Clone and navigate:**
   ```bash
   cd pageant-playoffs-backend
   npm install
   ```

2. **Environment Variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Required Environment Variables:**
   ```env
   # Supabase Configuration
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_KEY=your_service_key
   SUPABASE_ANON_KEY=your_anon_key

   # Stripe Configuration
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

   # JWT Secret (generate a random string)
   JWT_SECRET=your_jwt_secret_here

   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # CORS Origins (for production)
   FRONTEND_URL=https://yourdomain.com
   ```

4. **Database Setup:**
   - Create a new Supabase project
   - Run the SQL schema files in `/database/`
   - Configure authentication settings

5. **Stripe Setup:**
   - Create a Stripe account
   - Get your publishable and secret keys
   - Configure webhook endpoints for payment confirmations

### Frontend Setup

1. **Navigate to frontend:**
   ```bash
   cd pageant-playoffs-frontend
   ```

2. **Configure API endpoint:**
   Edit `js/api.js` and update the API_BASE_URL if needed:
   ```javascript
   const API_BASE_URL = 'http://localhost:3000'; // or your production URL
   ```

3. **Stripe Publishable Key:**
   Update the Stripe key in `js/vote-packs.js`:
   ```javascript
   stripe = Stripe('pk_test_your_publishable_key');
   ```

## 🚀 Running the Application

### Development Mode

1. **Start Backend:**
   ```bash
   cd pageant-playoffs-backend
   npm start
   ```

2. **Start Frontend:**
   ```bash
   cd pageant-playoffs-frontend
   # Use a local server (recommended)
   python -m http.server 5500
   # Or use any static file server
   ```

3. **Access Application:**
   - Frontend: http://localhost:5500
   - Backend API: http://localhost:3000
   - API Health: http://localhost:3000/api/health

### Production Deployment

1. **Build and Deploy Backend:**
   ```bash
   # Use services like Heroku, Railway, or Vercel
   npm run build  # if you add a build script
   ```

2. **Deploy Frontend:**
   ```bash
   # Use Netlify, Vercel, or any static hosting
   # Just upload the pageant-playoffs-frontend folder
   ```

3. **Environment Variables:**
   - Update production URLs in environment variables
   - Configure production database and Stripe keys

## 💳 Payment Flow

1. **User selects vote package** from the modal
2. **Progress indicator** shows current step (1→2→3)
3. **Stripe Elements** securely collect payment info
4. **Confirmation screen** shows order details
5. **Payment processing** with loading states
6. **Success animation** with confetti celebration
7. **Instant vote credits** added to user's account

## 🔒 Security Features

- **CORS Protection** with origin validation
- **Rate Limiting** on all API endpoints
- **Input Validation** using Joi schemas
- **JWT Authentication** with secure tokens
- **PCI Compliant** payment processing via Stripe
- **SQL Injection Protection** with parameterized queries

## 📱 Responsive Design

The application is fully responsive and works perfectly on:
- 📱 **Mobile phones** (320px+)
- 📲 **Tablets** (768px+)
- 💻 **Desktops** (1024px+)
- 🖥️ **Large screens** (1440px+)

## 🎨 Customization

### Colors & Branding
Edit `css/variables.css` to customize:
```css
:root {
  --primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  /* Add your brand colors */
}
```

### Vote Packages
Modify pricing in `js/vote-packs.js`:
```javascript
const VOTE_PACKS = {
  150: { price: 3.99, votes: 150, name: 'Starter Pack' },
  // Add or modify packages
};
```

## 🐛 Troubleshooting

### Common Issues

**CORS Errors:**
- Check that your frontend origin is allowed in backend CORS config
- For local development, add `'null'` to allowed origins

**Payment Issues:**
- Verify Stripe keys are correct
- Check that webhooks are configured
- Ensure billing information is complete

**Database Connection:**
- Confirm Supabase credentials
- Check database permissions
- Verify connection string format

**File Not Found Errors:**
- Ensure all static files are in correct directories
- Check file paths in HTML/JS imports

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Stripe** for secure payment processing
- **Supabase** for amazing database and auth services
- **Inter Font** for beautiful typography
- **Font Awesome** for comprehensive icon library

## 📞 Support

For support or questions:
- Create an issue on GitHub
- Check the troubleshooting section above
- Review the code comments for implementation details

---

**Made with ❤️ for pageant communities worldwide**

*Transforming traditional pageants with modern technology and secure, transparent voting systems.*

# PageantPlayoffs - Voting Platform

A modern, responsive web application for pageant competitions with voting functionality, contestant profiles, and real-time leaderboards.

## Features

- **Multi-tier Contests**: City, State, and National level competitions
- **Real-time Voting**: Free votes every 10 minutes, paid vote packs
- **Contestant Profiles**: Detailed profiles with photos and statistics
- **Live Leaderboards**: Real-time ranking updates
- **Secure Payments**: Stripe integration for vote purchases
- **Responsive Design**: Works on all devices from mobile to desktop
- **Social Features**: Comments, sharing, and supporter tracking
- **Badge System**: Achievement badges for contestants
- **Notification System**: Real-time notifications for users
- **Admin Panel**: Full admin controls for managing contests and users

## Voting System

### Free Votes
- 1 vote every 10 minutes per user with cooldown tracking

### Paid Vote Packs (8 tiers):
1. **Starter Pack**: $3.99 = 150 votes
2. **Value Pack**: $7.99 = 400 votes
3. **Popular Pack**: $12.99 = 1,000 votes (Most Popular)
4. **Power Pack**: $24.99 = 2,000 votes
5. **Mega Pack**: $54.99 = 5,000 votes
6. **Ultra Pack**: $99.99 = 10,000 votes
7. **Premium Pack**: $199.99 = 25,000 votes
8. **Champion Pack**: $349.99 = 50,000 votes (Best Value)

## Prize Distribution

### City Contests
- Top 10 winners paid with distribution percentages
- Prize pool calculated as 15% of total revenue

### State Contests
- Top 5 winners paid with distribution percentages
- Prize pool calculated as 15% of total revenue

### National Contests
- Top 10 winners paid with distribution percentages
- 1st place prize capped at $15,000
- Prize pool calculated as 15% of total revenue

## Contest Advancement System

1. **City Level**: Top 10 contestants advance to State level
2. **State Level**: Top 5 contestants advance to National level
3. **National Level**: Top 10 contestants compete for final prizes
4. **Bonus Votes**: Non-winning contestants receive bonus votes for engagement retention

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- A modern web browser
- Supabase account for database
- Stripe account for payments

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd PAGEANTSPLAYOFFS
   ```

2. Install backend dependencies:
   ```bash
   cd pageant-playoffs-backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../pageant-playoffs-frontend
   npm install
   ```

## Configuration

### Backend Configuration

1. Create a `.env` file in the `pageant-playoffs-backend` directory with the following variables:
   ```
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_KEY=your_supabase_service_key
   SUPABASE_ANON_KEY=your_supabase_anon_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
   CRON_SECRET=your_cron_secret_key
   ```

### Database Setup

1. Run the schema.sql file in your Supabase SQL Editor to create tables
2. Run the setup script to populate sample data:
   ```bash
   cd pageant-playoffs-backend
   node setup-database.js
   ```

### Frontend Configuration

The frontend is configured to connect to the backend at `http://localhost:3000` by default.

## Running the Application

### Method 1: Using the Start Script (Windows)

Double-click the `start-servers.bat` file to start both servers simultaneously.

### Method 2: Manual Start

1. Start the backend server:
   ```bash
   cd pageant-playoffs-backend
   npm start
   ```

2. In a new terminal, start the frontend server:
   ```bash
   cd pageant-playoffs-frontend
   npx serve
   ```

## Testing Database Connection

To verify the database connection is working:
```bash
cd pageant-playoffs-backend
node test-connection.js
```

## Testing Frontend-Backend Connection

To verify the frontend and backend are properly connected:

1. Start both servers (backend and frontend)
2. Open your browser and navigate to:
   - http://localhost:3000/connection-test.html (adjust port as needed)
3. Run all connection tests to verify 100% functionality

## Accessing the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3000/api
- API Documentation: http://localhost:3000/api/docs (if implemented)

## Testing Functionality

To verify that all functionality is working properly:

1. Open your browser and navigate to http://localhost:3000
2. Visit the test page at http://localhost:3000/test-functionality.html
3. Run all tests to verify the system is 100% functional

## Project Structure

```
PAGEANTSPLAYOFFS/
├── pageant-playoffs-backend/
│   ├── index.js          # Main server file
│   ├── schema.sql        # Database schema
│   ├── setup-database.js # Database setup script
│   ├── test-connection.js # Database connection test
│   ├── package.json      # Backend dependencies
│   └── ...               # Other backend files
├── pageant-playoffs-frontend/
│   ├── index.html        # Main homepage
│   ├── css/              # Stylesheets
│   ├── js/               # JavaScript files
│   ├── assets/           # Images and other assets
│   └── ...               # Other frontend files
├── start-servers.bat     # Windows batch script to start both servers
└── README.md             # This file
```

## Key Pages

- **Homepage**: [index.html](pageant-playoffs-frontend/index.html)
- **Contests**: [contest.html](pageant-playoffs-frontend/contest.html)
- **Login**: [login.html](pageant-playoffs-frontend/login.html)
- **Registration**: [register.html](pageant-playoffs-frontend/register.html)
- **Contestant Profile**: [contestant.html](pageant-playoffs-frontend/contestant.html)
- **Leaderboard**: [leaderboard.html](pageant-playoffs-frontend/leaderboard.html)
- **Premium Leaderboard**: [premium-leaderboard.html](pageant-playoffs-frontend/premium-leaderboard.html)
- **Premium Vote Packs**: [premium-vote-packs.html](pageant-playoffs-frontend/premium-vote-packs.html)

## Main JavaScript Modules

- **api.js**: API integration and communication
- **auth.js**: Authentication functionality
- **homepage-new.js**: Homepage interactivity
- **contests-page.js**: Contest browsing functionality
- **voting.js**: Voting and payment processing
- **vote-packs.js**: Vote pack selection and payment
- **premium-leaderboard.js**: Premium leaderboard functionality
- **utils.js**: Utility functions and helpers

## API Endpoints

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/stats/homepage` - Homepage statistics
- `GET /api/contests` - List active contests
- `GET /api/contests/:id` - Get contest details
- `GET /api/contests/:id/contestants` - Get contest contestants
- `GET /api/votes/vote-packs` - Get available vote packs

### Authentication Required
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/facebook` - Facebook login
- `POST /api/votes/free` - Cast free vote
- `POST /api/payments/create-intent` - Create payment intent
- `GET /api/contestants/:id` - Get contestant profile
- `GET /api/contestants/:id/comments` - Get contestant comments
- `POST /api/contestants/:id/comments` - Post comment
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read

### Admin Only
- `GET /api/admin/stats` - Admin statistics
- `POST /api/admin/contests` - Create contest
- `POST /api/admin/contestants` - Bulk add contestants
- `POST /api/contestants/:id/photo` - Upload contestant photo
- `GET /api/admin/users` - Get all users
- `GET /api/admin/payouts` - Get payouts
- `GET /api/admin/contests` - Get all contests
- `GET /api/admin/contestants` - Get all contestants
- `GET /api/admin/vote-packs` - Get all vote packs
- `POST /api/admin/vote-packs` - Create vote pack
- `PUT /api/admin/vote-packs/:id` - Update vote pack
- `DELETE /api/admin/vote-packs/:id` - Delete vote pack

### Cron Jobs
- `POST /api/cron/advance` - Advance contests (requires CRON_SECRET header)

## Development

To make changes to the application:

1. Edit HTML files in the `pageant-playoffs-frontend` directory
2. Modify CSS in the `pageant-playoffs-frontend/css` directory
3. Update JavaScript in the `pageant-playoffs-frontend/js` directory
4. Backend changes should be made in `pageant-playoffs-backend/index.js`

## Troubleshooting

### Common Issues

1. **API Connection Errors**: Ensure the backend server is running on port 3000
2. **Stripe Errors**: Verify Stripe keys in the backend `.env` file
3. **Database Connection**: Check Supabase credentials in the backend `.env` file
4. **CORS Errors**: Verify CORS configuration in the backend
5. **Frontend-Backend Connectivity**: Follow the CONNECTION-CHECKLIST.md guide

### Testing Functionality

Run the functionality tests at http://localhost:3000/test-functionality.html to verify all components are working correctly.

## Security Features

- **XSS Protection**: All user inputs are sanitized
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Joi validation for all API endpoints
- **Secure Headers**: Helmet.js for secure HTTP headers
- **Comment Moderation**: All comments require admin approval
- **File Upload Limits**: Size and type restrictions on uploads

## Support

For issues or questions, please check the documentation or contact the development team.
