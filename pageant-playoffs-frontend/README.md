# PageantPlayoffs Frontend

The frontend for the PageantPlayoffs platform, built with vanilla HTML, CSS, and JavaScript.

## 🚀 Features

- **Modern Design** with purple and gold branding
- **Responsive Layout** for all device sizes
- **Real-time Updates** with live leaderboards
- **Facebook Integration** for login and sharing
- **Payment Integration** with Stripe
- **Authentication System** with protected routes
- **Social Sharing** for Facebook, Instagram, TikTok

## 📁 Project Structure

```
pageant-playoffs-frontend/
├── index.html              # Homepage
├── login.html              # Login page
├── register.html           # Registration page
├── contest.html            # Contest leaderboard
├── contestant.html         # Contestant profile
├── premium-vote-packs.html # Premium vote packs
├── premium-leaderboard.html # Premium leaderboard
├── admin.html              # Admin dashboard
├── /assets/                # Images, icons, and other assets
├── /css/                   # Stylesheets
├── /js/                    # JavaScript files
├── README.md               # This file
└── server.js               # Development server
```

## 🛠️ Setup Instructions

### Prerequisites
- Modern web browser
- Local web server for development
- Node.js (for development server)

### Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd pageant-playoffs-frontend
   ```

2. **Start development server**
   ```bash
   # Using Node.js
   npx serve .
   
   # Or using Python
   python -m http.server 8000
   
   # Or using the provided batch file
   start-frontend.bat
   ```

3. **Access the application**
   Open `http://localhost:3000` in your browser

## 🎨 Design System

### Colors
- **Primary Purple**: #8B5CF6
- **Primary Gold**: #F59E0B
- **Secondary Pink**: #EC4899
- **Secondary Teal**: #14B8A6
- **Secondary Orange**: #F97316

### Typography
- **Font Family**: Inter
- **Weights**: 300, 400, 500, 600, 700, 800

### Breakpoints
- **Mobile**: 320px
- **Tablet**: 768px
- **Desktop**: 1024px+

## 🔧 API Integration

The frontend integrates with the backend API at:
```
Base URL: http://localhost:3000
```

### Key Endpoints
- `GET /api/contests` - List active contests
- `GET /api/contests/:id/contestants` - Get contest leaderboard
- `POST /api/votes/free` - Cast free vote
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/auth/login` - User login
- `GET /api/admin/stats` - Admin statistics

## 🎯 Key Pages

### Homepage (`index.html`)
- Hero section with CTAs
- Featured contests
- How it works section
- Testimonials
- FAQ

### Authentication Pages
- **Login** (`login.html`) - Email and Facebook login
- **Register** (`register.html`) - Email and Facebook registration

### Contest Pages
- **Leaderboard** (`contest.html`) - Live contestant rankings
- **Contestant Profile** (`contestant.html`) - Detailed contestant information

### Premium Features
- **Vote Packs** (`premium-vote-packs.html`) - Purchase vote packages
- **Premium Leaderboard** (`premium-leaderboard.html`) - Enhanced leaderboard

### Admin Dashboard
- **Admin** (`admin.html`) - Contest and user management

## 📱 Responsive Design

All pages are fully responsive:
- Mobile-first approach
- Flexible grid layouts
- Media queries for different breakpoints
- Touch-friendly interactions

## 🔒 Authentication

### Login Options
1. **Email/Password** - Traditional authentication
2. **Facebook OAuth** - One-click social login

### Protected Routes
- Contest pages
- Voting functionality
- Premium features
- Admin dashboard

## 💰 Payment Integration

### Stripe Integration
- Secure payment processing
- Multiple vote pack options
- Payment history tracking

### Vote Packs
- $5 - 50 votes
- $10 - 120 votes
- $25 - 350 votes
- $50 - 800 votes
- $100 - 2000 votes

## 🌐 Social Features

### Facebook Integration
- **Login** - Priority authentication method
- **Share** - One-click contestant sharing
- **Open Graph** - Rich link previews

### Other Social Platforms
- Instagram sharing
- TikTok sharing

## 🛠️ Development

### Scripts
- `js/api.js` - API integration
- `js/auth.js` - Authentication functionality
- `js/utils.js` - Utility functions
- `js/leaderboard.js` - Leaderboard functionality
- `js/contestant.js` - Contestant profile functionality

### Stylesheets
- `css/reset.css` - CSS reset
- `css/components.css` - Reusable components
- `css/auth-new.css` - Authentication pages
- `css/homepage-new.css` - Homepage styles
- `css/leaderboard.css` - Leaderboard styles
- `css/premium.css` - Premium vote packs

## 🧪 Testing

Test pages included:
- `test-login.html` - Login functionality
- `test-register.html` - Registration functionality
- `test-premium-leaderboard.html` - Premium leaderboard

## 🚀 Deployment

### Static Hosting
The frontend can be deployed to any static hosting service:
- Netlify
- Vercel
- GitHub Pages
- Firebase Hosting
- AWS S3

### Build Process
No build process required - vanilla HTML, CSS, and JavaScript

## 📞 Support

For issues with the frontend:
1. Check browser console for errors
2. Verify API endpoint connectivity
3. Ensure all assets are loading correctly
4. Test on different browsers and devices

## 📄 License

This project is licensed under the MIT License.