const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock users array
let users = [
  { 
    id: '1', 
    email: 'test@example.com', 
    name: 'Test User', 
    password: 'password123',
    created_at: new Date().toISOString()
  }
];

// Simple login endpoint
app.post('/api/auth/login', (req, res) => {
  console.log('Login request received:', req.body);
  const { email, password } = req.body;
  
  // Find user
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    console.log('Login successful for user:', user.email);
    res.json({
      token: 'mock-jwt-token-12345',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at
      }
    });
  } else {
    console.log('Login failed for email:', email);
    res.status(401).json({ error: 'Invalid email or password' });
  }
});

// Simple register endpoint
app.post('/api/auth/register', (req, res) => {
  console.log('Register request received:', req.body);
  const { email, name, password } = req.body;
  
  // Check if user already exists
  const existingUser = users.find(u => u.email === email);
  
  if (existingUser) {
    console.log('Registration failed - user already exists:', email);
    res.status(400).json({ error: 'User already exists' });
    return;
  }
  
  // Create new user
  const newUser = {
    id: `${users.length + 1}`,
    email,
    name,
    password,
    created_at: new Date().toISOString()
  };
  
  users.push(newUser);
  console.log('Registration successful for user:', email);
  
  res.json({
    token: 'mock-jwt-token-67890',
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      created_at: newUser.created_at
    }
  });
});

// Get current user
app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  console.log('Get user request received with auth header:', authHeader);
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  // In a real app, we would verify the token here
  // For this test, we'll just return a mock user
  res.json({ 
    user: {
      id: '1',
      email: 'test@example.com',
      name: 'Test User',
      created_at: new Date().toISOString()
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`🚀 Auth Test Server running on port ${port}`);
  console.log(`📝 Login endpoint: http://localhost:${port}/api/auth/login`);
  console.log(`📝 Register endpoint: http://localhost:${port}/api/auth/register`);
  console.log(`📝 Health check: http://localhost:${port}/api/health`);
  console.log(`📝 Get user: http://localhost:${port}/api/auth/me`);
});