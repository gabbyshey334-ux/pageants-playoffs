# PageantPlayoffs Frontend

A modern, vibrant voting contest platform frontend for PageantPlayoffs - a multi-tier pageant competition system (City → State → National).

## 🚀 Features

- **Modern Design**: Clean, energetic interface with purple and gold branding
- **Real-time Updates**: Live leaderboard updates every 5 seconds
- **Mobile Responsive**: Optimized for all screen sizes
- **Authentication**: Facebook OAuth + Email/Password login
- **Payment Integration**: Stripe-powered vote pack purchases
- **Admin Dashboard**: Complete management interface
- **Social Sharing**: Built-in sharing for Facebook, Instagram, TikTok

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Styling**: CSS Grid, Flexbox, CSS Variables
- **Animations**: CSS transitions and keyframes
- **Payment**: Stripe.js
- **Icons**: SVG icons and emoji
- **Charts**: Chart.js (admin dashboard)

## 📁 Project Structure

```
/pageant-playoffs-frontend/
├── index.html              # Homepage
├── contest.html            # Leaderboard page
├── contestant.html         # Profile page
├── login.html              # Login page
├── register.html           # Registration page
├── admin.html              # Admin dashboard
├── css/
│   ├── main.css           # Global styles
│   ├── components.css     # Reusable components
│   ├── responsive.css     # Media queries
│   └── admin.css          # Admin styles
├── js/
│   ├── utils.js           # Utility functions
│   ├── api.js             # API integration
│   ├── auth.js            # Authentication
│   ├── voting.js          # Voting & payments
│   ├── leaderboard.js     # Leaderboard functionality
│   ├── contestant.js      # Profile functionality
│   └── admin.js           # Admin dashboard
└── assets/
    ├── logo.svg           # Brand logo
    └── icons/             # UI icons
```

## 🚀 Getting Started

### Prerequisites

- Modern web browser
- Local web server (for development)
- Stripe account (for payments)
- Facebook Developer account (for OAuth)

### Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd pageant-playoffs-frontend
   ```

2. **Set up environment variables**
   Create a `.env` file or update the following in `js/voting.js`:
   ```javascript
   const STRIPE_PUBLISHABLE_KEY = 'your_stripe_publishable_key';
   ```

3. **Update API endpoints**
   Update the base URL in `js/api.js`:
   ```javascript
   const API_BASE_URL = 'https://your-backend-api.com';
   ```

4. **Set up Facebook OAuth**
   Update the Facebook App ID in `js/auth.js`:
   ```javascript
   appId: 'your-facebook-app-id'
   ```

5. **Start development server**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   ```

6. **Access the application**
   Open `http://localhost:8000` in your browser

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
Base URL: https://2fe3d087-ab3c-4da5-911c-c7d8a112a4c3-00-95ej998s15rr.kirk.replit.dev
```

### Key Endpoints
- `GET /api/contests` - List active contests
- `GET /api/contests/:id/contestants` - Get contest leaderboard
- `POST /api/votes/free` - Cast free vote
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/auth/login` - User login
- `GET /api/admin/stats` - Admin statistics

## 📱 Responsive Design

- **Mobile-first** approach
- **Flexible grids** using CSS Grid and Flexbox
- **Touch-friendly** buttons and interactions
- **Optimized images** for different screen sizes

## 🎯 Vote Packs

| Pack Name | Votes | Price | Best Value |
|-----------|--------|-------|------------|
| Starter | 150 | $3.99 | |
| Value | 400 | $7.99 | |
| Popular | 1,000 | $12.99 | ⭐ |
| Power | 2,000 | $24.99 | |
| Elite | 5,000 | $49.99 | |
| Champion | 10,000 | $89.99 | |
| Legend | 25,000 | $199.99 | |
| Ultimate | 50,000 | $349.99 | 💎 |

## 🚀 Deployment

### Netlify
1. Connect your GitHub repository
3. Set publish directory: `.`
4. Add environment variables in Netlify dashboard

### Vercel
1. Import from GitHub
2. Set framework preset to "Other"
3. Add environment variables

### GitHub Pages
1. Push to `gh-pages` branch
2. Enable GitHub Pages in repository settings
3. Update base URLs for assets

## 🔒 Security

- **HTTPS only** for production
- **Input validation** on all forms
- **CSRF protection** via tokens
- **Rate limiting** on API endpoints
- **Content Security Policy** headers

## 🧪 Testing

### Manual Testing Checklist
- [ ] Homepage loads correctly
- [ ] Contest filtering works
- [ ] Authentication flow
- [ ] Voting functionality
- [ ] Payment processing
- [ ] Admin dashboard access
- [ ] Mobile responsiveness
- [ ] Social sharing

## 📈 Performance

- **Lighthouse Score**: 90+ target
- **Page Load**: <3 seconds on 3G
- **Time to Interactive**: <5 seconds
- **Image optimization**: WebP with fallbacks
- **Code splitting**: Lazy loading for admin features

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@pageantplayoffs.com or join our Discord server.

## 🔄 Updates

The application includes:
- **Auto-refresh** for live leaderboards
- **Real-time notifications** for vote confirmations
- **Progressive Web App** capabilities
- **Offline support** for cached data

---

Built with ❤️ by the PageantPlayoffs team
