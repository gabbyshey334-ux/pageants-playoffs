require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createClient } = require('@supabase/supabase-js');
const Stripe = require('stripe');
const Joi = require('joi');
const multer = require('multer');
const sharp = require('sharp');
const winston = require('winston');

// Security check
if (!process.env.SUPABASE_URL || !process.env.STRIPE_SECRET_KEY) {
  console.error('❌ Missing required env variables');
  process.exit(1);
}

// Logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

// Init
const app = express();
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL, 
  process.env.SUPABASE_SERVICE_KEY
);
const supabase = createClient(
  process.env.SUPABASE_URL, 
  process.env.SUPABASE_ANON_KEY
);
const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({ 
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false 
}));
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:5501',
    'http://127.0.0.1:5501',
    'http://localhost:3000', // Allow localhost:3000 for testing
    'http://127.0.0.1:3000',
    'null' // Allow file:// protocol (development only)
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Handle preflight OPTIONS requests
app.options('*', cors());

// Raw body for Stripe webhook BEFORE express.json()
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));

// JSON body for other routes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const baseLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests' }
});

const userLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  keyGenerator: req => req.user?.id || req.ip,
  message: { error: 'Too many requests from user' }
});

app.use('/api/', baseLimiter);

// Validation schemas
const validator = schema => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().min(2).required(),
  password: Joi.string().min(6).required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const voteFreeSchema = Joi.object({
  contestantId: Joi.string().uuid().required()
});

const createIntentSchema = Joi.object({
  votePackId: Joi.string().required(),
  contestantId: Joi.string().uuid().required()
});

const contestSchema = Joi.object({
  name: Joi.string().min(2).required(),
  title: Joi.string().min(2).required(),
  level: Joi.valid('city', 'state', 'national').required(),
  state: Joi.string().optional().allow(null, ''),
  parent_contest_id: Joi.string().uuid().optional().allow(null, ''),
  max_contestants: Joi.number().integer().min(1).max(1000).default(100),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().greater(Joi.ref('start_date')).required(),
  voting_war_start: Joi.date().iso().optional().allow(null),
  prize_percentage: Joi.number().min(0).max(1).default(0.15)
});

const contestantSchema = Joi.object({
  name: Joi.string().min(2).required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  contest_id: Joi.string().uuid().required(),
  stripe_connect_id: Joi.string().optional().allow(null)
});

// Vote packs
const votePacks = [
  { id: '1', name: 'Starter Pack', vote_count: 150, price: 3.99, is_popular: false, is_best_value: false },
  { id: '2', name: 'Value Pack', vote_count: 400, price: 7.99, is_popular: false, is_best_value: false },
  { id: '3', name: 'Popular Pack', vote_count: 1000, price: 12.99, is_popular: true, is_best_value: false },
  { id: '4', name: 'Power Pack', vote_count: 2000, price: 24.99, is_popular: false, is_best_value: false },
  { id: '5', name: 'Mega Pack', vote_count: 5000, price: 54.99, is_popular: false, is_best_value: false },
  { id: '6', name: 'Ultra Pack', vote_count: 10000, price: 99.99, is_popular: false, is_best_value: false },
  { id: '7', name: 'Premium Pack', vote_count: 25000, price: 199.99, is_popular: false, is_best_value: false },
  { id: '8', name: 'Champion Pack', vote_count: 50000, price: 349.99, is_popular: false, is_best_value: true }
];

// Auth middleware
async function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = data.user;
    next();
  } catch (e) {
    logger.error('Auth error', e);
    res.status(401).json({ error: 'Invalid token' });
  }
}

function adminOnly(req, res, next) {
  if (!req.user.app_metadata?.is_admin) {
    return res.status(403).json({ error: 'Admin only' });
  }
  next();
}

// ==================== ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Test env vars
app.get('/api/test-env', (req, res) => {
  res.json({
    supabaseUrl: process.env.SUPABASE_URL ? 'Set' : 'Missing',
    supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY ? 'Set' : 'Missing',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY ? 'Set' : 'Missing'
  });
});

// PUBLIC - Homepage stats (no auth required)
app.get('/api/stats/homepage', async (req, res) => {
  try {
    const [
      { data: contestantsData },
      { data: contestsData },
      { data: votesData },
      { data: paymentsData }
    ] = await Promise.all([
      supabaseAdmin.from('contestants').select('id'),
      supabaseAdmin.from('contests').select('id').eq('is_active', true),
      supabaseAdmin.from('votes').select('vote_count'),
      supabaseAdmin.from('payments').select('amount, contestant_id').eq('status', 'completed')
    ]);

    const totalVotes = (votesData || []).reduce((sum, vote) => sum + vote.vote_count, 0);
    
    // Calculate total prize pool
    let totalPrizePool = 0;
    if (paymentsData) {
      for (const payment of paymentsData) {
        const { data: contestant } = await supabaseAdmin
          .from('contestants')
          .select('contest_id')
          .eq('id', payment.contestant_id)
          .single();

        if (contestant) {
          const { data: contestInfo } = await supabaseAdmin
            .from('contests')
            .select('prize_percentage')
            .eq('id', contestant.contest_id)
            .single();

          if (contestInfo) {
            totalPrizePool += parseFloat(payment.amount) * contestInfo.prize_percentage;
          }
        }
      }
    }

    res.json({
      totalContestants: (contestantsData || []).length,
      activeContests: (contestsData || []).length,
      totalPrizePool: Math.round(totalPrizePool),
      votesToday: totalVotes,
      lastUpdated: new Date().toISOString()
    });
  } catch (e) {
    logger.error('Get homepage stats error', e);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// AUTH - Get current user
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.user_metadata?.name || req.user.email,
        created_at: req.user.created_at
      }
    });
  } catch (e) {
    logger.error('Get current user error', e);
    res.status(500).json({ error: 'Failed to get user data' });
  }
});

// AUTH - Logout
app.post('/api/auth/logout', auth, async (req, res) => {
  try {
    // For JWT, logout is just clearing client-side token
    // In a production app, you might want to invalidate the token server-side
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (e) {
    logger.error('Logout error', e);
    res.status(500).json({ error: 'Logout failed' });
  }
});

// AUTH - Register
app.post('/api/auth/register', validator(registerSchema), async (req, res) => {
  try {
    const { email, name, password } = req.body;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { name, is_admin: false }
      }
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data.user) {
      return res.status(400).json({ error: 'Registration failed' });
    }

    await supabaseAdmin.from('users').insert({ 
      id: data.user.id, 
      email,
      name 
    });

    res.json({ 
      user: data.user, 
      token: data.session?.access_token 
    });
  } catch (e) {
    logger.error('Register error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// AUTH - Login
app.post('/api/auth/login', validator(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    const { data: user } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    res.json({ 
      user, 
      token: data.session.access_token 
    });
  } catch (e) {
    logger.error('Login error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// AUTH - Facebook Login
app.post('/api/auth/facebook', async (req, res) => {
  try {
    const { access_token } = req.body;

    if (!access_token) {
      return res.status(400).json({ error: 'Access token required' });
    }

    const { data, error } = await supabase.auth.getUser(access_token);

    if (error || !data.user) {
      return res.status(401).json({ error: 'Invalid Facebook token' });
    }

    let { data: user } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (!user) {
      await supabaseAdmin.from('users').insert({
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || data.user.email,
        facebook_id: data.user.user_metadata?.provider_id
      });

      const { data: newUser } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      user = newUser;
    }

    res.json({ 
      user, 
      token: access_token 
    });
  } catch (e) {
    logger.error('Facebook login error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// AUTH - Get current user
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, photo_url, last_free_vote, is_admin')
      .eq('id', req.user.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ 
      user: data, 
      token: req.headers.authorization?.replace('Bearer ', '') 
    });
  } catch (e) {
    logger.error('Get me error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// CONTESTS - Get active contests
app.get('/api/contests', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contests')
      .select('id, title, level, state, start_date, end_date, is_active, prize_pool, voting_war_start')
      .eq('is_active', true)
      .order('start_date', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Fetch failed' });
    }

    res.json({ contests: data || [] });
  } catch (e) {
    logger.error('Get contests error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// CONTESTS - Get single contest
app.get('/api/contests/:id', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contests')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    res.json({ contest: data });
  } catch (e) {
    logger.error('Get contest error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// CONTESTS - Get contestants
app.get('/api/contests/:id/contestants', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contestants')
      .select('*')
      .eq('contest_id', req.params.id)
      .order('current_rank', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Fetch failed' });
    }

    res.json({ contestants: data || [] });
  } catch (e) {
    logger.error('Get contestants error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// VOTES - Get vote packs
app.get('/api/votes/vote-packs', async (req, res) => {
  try {
    res.json({ votePacks });
  } catch (e) {
    logger.error('Get vote packs error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// VOTES - Free vote
app.post('/api/votes/free', auth, userLimiter, validator(voteFreeSchema), async (req, res) => {
  try {
    const { contestantId } = req.body;
    const now = new Date().toISOString();

    const { data, error } = await supabaseAdmin.rpc('try_free_vote', {
      p_user_id: req.user.id,
      p_contestant_id: contestantId,
      p_now: now
    });

    if (error) {
      logger.error('Free vote RPC error', error);
      return res.status(500).json({ error: 'Vote failed' });
    }

    if (!data || (Array.isArray(data) && data.length === 0) || data[0]?.contest_id == null) {
      const { data: user } = await supabaseAdmin
        .from('users')
        .select('last_free_vote')
        .eq('id', req.user.id)
        .single();

      const last = new Date(user?.last_free_vote || 0).getTime();
      const elapsedMs = Date.now() - last;
      const cooldownMs = 10 * 60 * 1000;

      return res.status(400).json({
        error: 'Cooldown active',
        cooldownRemainingMs: Math.max(0, cooldownMs - elapsedMs)
      });
    }

    const result = Array.isArray(data) ? data[0] : data;

    res.json({
      success: true,
      contestId: result.contest_id,
      newTotalVotes: result.new_total_votes,
      newRank: result.new_rank
    });
  } catch (e) {
    logger.error('Free vote error', e);
    res.status(500).json({ error: 'Vote failed' });
  }
});

// PAYMENTS - Create payment intent
app.post('/api/payments/create-intent', auth, userLimiter, validator(createIntentSchema), async (req, res) => {
  try {
    const { votePackId, contestantId } = req.body;

    const pack = votePacks.find(p => p.id === votePackId);
    if (!pack) {
      return res.status(404).json({ error: 'Vote pack not found' });
    }

    const { data: contestant } = await supabaseAdmin
      .from('contestants')
      .select('name, contest_id')
      .eq('id', contestantId)
      .single();

    if (!contestant) {
      return res.status(404).json({ error: 'Contestant not found' });
    }

    const { data: contest } = await supabaseAdmin
      .from('contests')
      .select('is_active')
      .eq('id', contestant.contest_id)
      .single();

    if (!contest?.is_active) {
      return res.status(400).json({ error: 'Contest is not active' });
    }

    const pi = await stripeClient.paymentIntents.create({
      amount: Math.round(pack.price * 100),
      currency: 'usd',
      metadata: {
        user_id: req.user.id,
        vote_pack_id: votePackId,
        contestant_id: contestantId,
        contest_id: contestant.contest_id,
        vote_count: pack.vote_count.toString()
      }
    });

    await supabaseAdmin.from('payments').insert({
      user_id: req.user.id,
      stripe_payment_intent_id: pi.id,
      amount: pack.price,
      vote_count: pack.vote_count,
      contestant_id: contestantId,
      status: 'pending'
    });

    res.json({ 
      clientSecret: pi.client_secret, 
      paymentIntentId: pi.id 
    });
  } catch (e) {
    logger.error('Create payment intent error', e);
    res.status(500).json({ error: 'Payment failed' });
  }
});

// STRIPE WEBHOOK
app.post('/api/webhooks/stripe', async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      logger.error('Webhook secret not configured');
      return res.status(500).send('Webhook secret not configured');
    }

    let evt;
    try {
      evt = stripeClient.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      logger.error('Webhook signature verification failed', err);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (evt.type === 'payment_intent.succeeded') {
      const pi = evt.data.object;
      const { user_id, contestant_id, contest_id, vote_count } = pi.metadata;

      const { data: exist } = await supabaseAdmin
        .from('votes')
        .select('id')
        .eq('stripe_payment_id', pi.id)
        .single();

      if (exist) {
        return res.json({ received: true });
      }

      await supabaseAdmin.from('payments').update({
        status: 'completed',
        completed_at: new Date().toISOString()
      }).eq('stripe_payment_intent_id', pi.id);

      await supabaseAdmin.from('votes').insert({
        user_id,
        contestant_id,
        contest_id,
        vote_type: 'paid',
        vote_count: parseInt(vote_count),
        amount_paid: pi.amount / 100,
        stripe_payment_id: pi.id
      });

      await supabaseAdmin.rpc('refresh_rankings', { 
        p_contest_id: contest_id 
      });

      logger.info(`Payment succeeded: ${pi.id}, votes: ${vote_count}`);
    }

    res.json({ received: true });
  } catch (e) {
    logger.error('Webhook error', e);
    res.status(400).send(`Webhook Error: ${e.message}`);
  }
});

// CONTESTANTS - Get profile
app.get('/api/contestants/:id', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contestants')
      .select('id, name, photo_url, city, state, total_votes, current_rank, prize_amount, contests(title, level)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Contestant not found' });
    }

    res.json({ contestant: data });
  } catch (e) {
    logger.error('Get contestant error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// COMMENTS - Get comments
app.get('/api/contestants/:id/comments', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('comments')
      .select('*, users:user_id(name, photo_url)')
      .eq('contestant_id', req.params.id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return res.status(500).json({ error: 'Fetch failed' });
    }

    res.json({ comments: data || [] });
  } catch (e) {
    logger.error('Get comments error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// COMMENTS - Post comment
app.post('/api/contestants/:id/comments', auth, userLimiter, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    const { data, error } = await supabaseAdmin
      .from('comments')
      .insert({
        user_id: req.user.id,
        contestant_id: req.params.id,
        content: content.trim(),
        is_approved: true
      })
      .select('*, users:user_id(name, photo_url)')
      .single();

    if (error) {
      return res.status(500).json({ error: 'Comment failed' });
    }

    res.json({ comment: data });
  } catch (e) {
    logger.error('Post comment error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Get stats
app.get('/api/admin/stats', auth, adminOnly, async (req, res) => {
  try {
    const [
      { data: revenueData },
      { data: votesData },
      { data: usersData },
      { data: contestantsData },
      { data: contestsData },
      { data: paymentsData }
    ] = await Promise.all([
      supabaseAdmin.from('payments').select('amount').eq('status', 'completed'),
      supabaseAdmin.from('votes').select('vote_count, user_id'),
      supabaseAdmin.from('users').select('id'),
      supabaseAdmin.from('contestants').select('id'),
      supabaseAdmin.from('contests').select('id').eq('is_active', true),
      supabaseAdmin.from('payments').select('amount, contestant_id').eq('status', 'completed')
    ]);

    const totalRevenue = (revenueData || []).reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
    const totalVotes = (votesData || []).reduce((sum, vote) => sum + vote.vote_count, 0);
    const uniqueVoters = new Set((votesData || []).map(vote => vote.user_id)).size;

    let cityPrizePool = 0;
    let statePrizePool = 0;
    let nationalPrizePool = 0;

    if (paymentsData) {
      for (const payment of paymentsData) {
        const { data: contestant } = await supabaseAdmin
          .from('contestants')
          .select('contest_id')
          .eq('id', payment.contestant_id)
          .single();

        if (contestant) {
          const { data: contestInfo } = await supabaseAdmin
            .from('contests')
            .select('level, prize_percentage')
            .eq('id', contestant.contest_id)
            .single();

          if (contestInfo) {
            const prizeAmount = parseFloat(payment.amount) * contestInfo.prize_percentage;
            if (contestInfo.level === 'city') cityPrizePool += prizeAmount;
            else if (contestInfo.level === 'state') statePrizePool += prizeAmount;
            else if (contestInfo.level === 'national') nationalPrizePool += prizeAmount;
          }
        }
      }
    }

    const totalPrizePool = cityPrizePool + statePrizePool + nationalPrizePool;
    const platformProfit = totalRevenue - totalPrizePool;

    res.json({
      totalRevenue: totalRevenue.toFixed(2),
      platformProfit: platformProfit.toFixed(2),
      totalPrizePool: totalPrizePool.toFixed(2),
      cityPrizePool: cityPrizePool.toFixed(2),
      statePrizePool: statePrizePool.toFixed(2),
      nationalPrizePool: nationalPrizePool.toFixed(2),
      totalVotes,
      activeUsers: uniqueVoters,
      totalUsers: (usersData || []).length,
      totalContestants: (contestantsData || []).length,
      activeContests: (contestsData || []).length,
      lastUpdated: new Date().toISOString()
    });
  } catch (e) {
    logger.error('Get stats error', e);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// ADMIN - Create contest
app.post('/api/admin/contests', auth, adminOnly, validator(contestSchema), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contests')
      .insert(req.body)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Contest creation failed' });
    }

    res.json({ success: true, contest: data });
  } catch (e) {
    logger.error('Create contest error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Bulk add contestants
app.post('/api/admin/contestants', auth, adminOnly, async (req, res) => {
  try {
    const list = Joi.array().items(contestantSchema).validate(req.body);
    if (list.error) {
      return res.status(400).json({ error: list.error.details[0].message });
    }

    const { data, error } = await supabaseAdmin
      .from('contestants')
      .insert(list.value.map(c => ({ 
        ...c, 
        round: 'city', 
        total_votes: 0, 
        current_rank: 0 
      })))
      .select();

    if (error) {
      return res.status(500).json({ error: 'Bulk insert failed' });
    }

    res.json({ success: true, count: data.length });
  } catch (e) {
    logger.error('Bulk insert error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Upload contestant photo
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/image/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Only images allowed'));
  }
});

app.post('/api/contestants/:id/photo', auth, adminOnly, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const buffer = await sharp(req.file.buffer)
      .resize(600, 600, { fit: 'cover' })
      .jpeg({ quality: 85 })
      .toBuffer();

    const { data, error } = await supabaseAdmin.storage
      .from('contestant-photos')
      .upload(`pageants/${req.params.id}.jpg`, buffer, { 
        contentType: 'image/jpeg',
        upsert: true 
      });

    if (error) {
      logger.error('Upload error', error);
      return res.status(500).json({ error: 'Upload failed' });
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('contestant-photos')
      .getPublicUrl(`pageants/${req.params.id}.jpg`);

    await supabaseAdmin
      .from('contestants')
      .update({ photo_url: urlData.publicUrl })
      .eq('id', req.params.id);

    res.json({ success: true, photo_url: urlData.publicUrl });
  } catch (e) {
    logger.error('Photo upload error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Get all users
app.get('/api/admin/users', auth, adminOnly, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, photo_url, created_at, last_free_vote, total_votes_purchased, total_spent')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch users' });
    }

    res.json({ users: data || [] });
  } catch (e) {
    logger.error('Get users error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Get payouts
app.get('/api/admin/payouts', auth, adminOnly, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('payouts')
      .select('*, contestants:contestant_id(name, photo_url), contests:contest_id(title, level)')
      .order('requested_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch payouts' });
    }

    res.json({ payouts: data || [] });
  } catch (e) {
    logger.error('Get payouts error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Get all contests
app.get('/api/admin/contests', auth, adminOnly, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch contests' });
    }

    res.json({ contests: data || [] });
  } catch (e) {
    logger.error('Get contests error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ADMIN - Get all contestants
app.get('/api/admin/contestants', auth, adminOnly, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contestants')
      .select('*, contests(title, level)')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch contestants' });
    }

    res.json({ contestants: data || [] });
  } catch (e) {
    logger.error('Get contestants error', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// CRON - Contest advancement
app.post('/api/cron/advance', async (req, res) => {
  try {
    if (req.headers['x-cron-secret'] !== process.env.CRON_SECRET) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { data: done } = await supabaseAdmin
      .from('contests')
      .select('id, title, level')
      .eq('is_active', true)
      .lt('end_date', new Date().toISOString());

    const processed = [];

    for (const c of done || []) {
      try {
        await supabaseAdmin.rpc('calculate_prize_pools', { 
          p_contest_id: c.id 
        });

        const { data: moved } = await supabaseAdmin.rpc('advance_contestants', { 
          p_contest_id: c.id 
        });

        await supabaseAdmin
          .from('contests')
          .update({ is_active: false })
          .eq('id', c.id);

        await supabaseAdmin
          .from('contests')
          .update({ is_active: true })
          .eq('parent_contest_id', c.id);

        processed.push({ 
          contestId: c.id, 
          contestName: c.title, 
          movedCount: moved?.length || 0 
        });

        logger.info(`Contest ${c.title} advanced successfully`);
      } catch (e) {
        logger.error(`Error advancing contest ${c.id}`, e);
        processed.push({ 
          contestId: c.id, 
          error: e.message 
        });
      }
    }

    res.json({ success: true, processed });
  } catch (e) {
    logger.error('Cron advance error', e);
    res.status(500).json({ error: 'Contest advancement failed' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error', err);
  res.status(500).json({ error: 'Internal server error' });
});

// SERVER START
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 PageantPlayoffs API running on port ${PORT}`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🔗 Supabase: ${process.env.SUPABASE_URL ? 'Connected' : 'Not configured'}`);
  logger.info(`💳 Stripe: ${process.env.STRIPE_SECRET_KEY ? 'Ready' : 'Not configured'}`);
});