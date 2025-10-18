const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock users array
const users = [
  { id: '1', email: 'test@example.com', name: 'Test User', password: 'password123' }
];

// Simple login endpoint
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Find user
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    res.json({
      token: 'mock-jwt-token-12345',
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } else {
    res.status(401).json({ error: 'Invalid email or password' });
  }
});

// Simple register endpoint
app.post('/api/auth/register', (req, res) => {
  const { email, name, password } = req.body;
  
  // Check if user already exists
  const existingUser = users.find(u => u.email === email);
  
  if (existingUser) {
    res.status(400).json({ error: 'User already exists' });
    return;
  }
  
  // Create new user
  const newUser = {
    id: `${users.length + 1}`,
    email,
    name,
    password
  };
  
  users.push(newUser);
  
  res.json({
    token: 'mock-jwt-token-67890',
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`🚀 Simple Auth Server running on port ${port}`);
  console.log(`📝 Login endpoint: http://localhost:${port}/api/auth/login`);
  console.log(`📝 Register endpoint: http://localhost:${port}/api/auth/register`);
  console.log(`📝 Health check: http://localhost:${port}/api/health`);
});