const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Request = require('./models/Request');
const Notification = require('./models/Notification');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'supersecretjwtkey';

// Middleware to verify JWT
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// --- AUTH API ---
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, ...rest } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword, ...rest });

    await user.save();
//to get user id
    const userObj = user.toObject();
    delete userObj.password;


    res.status(201).json({
  message: 'User created successfully',
  user: userObj
});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });
//changed jwt
   const token = jwt.sign(
  {
    id: user._id,
    role: user.role,
    email: user.email
  },
  JWT_SECRET,
  { expiresIn: '7d' }
);
//
    const userObj = user.toObject();
    delete userObj.password;
    res.json({ token, user: userObj, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- USER (DONOR) API ---
app.get('/api/users/donors', authMiddleware, async (req, res) => {
  const donors = await User.find({ category: 'Donor' }).select('-password');
  res.json(donors);
});

app.post('/api/users/add-donor', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { email, password, ...rest } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Donor already exists' });
    
    const hashedPassword = await bcrypt.hash(password || 'password123', 10);
    const user = new User({ email, password: hashedPassword, category: 'Donor', ...rest });
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//2nd change
app.get('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:email', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const user = await User.findOneAndUpdate({ email: req.params.email }, req.body, { new: true });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:email', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    await User.findOneAndDelete({ email: req.params.email });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- REQUESTS API ---
app.post('/api/requests', authMiddleware, async (req, res) => {
  try {
    const reqData = new Request(req.body);
    await reqData.save();
    res.json(reqData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/requests', authMiddleware, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.email = req.user.email;
    }
    const requests = await Request.find(query).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/requests/:id/status', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { status } = req.body;
    const request = await Request.findByIdAndUpdate(req.params.id, { status }, { new: true });
    
    await new Notification({
      recipientEmail: request.email,
      message:` Your blood request for ${request.bloodType} has been ${status}.`,
      status,
      timestamp: new Date().toLocaleString()
    }).save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- NOTIFICATIONS API ---
app.get('/api/notifications', authMiddleware, async (req, res) => {
  try {
    const notifs = await Notification.find({ recipientEmail: req.user.email }).sort({ createdAt: -1 });
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DB Setup & Server Start
async function startServer() {
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  await mongoose.connect(uri);
  console.log('Connected to In-Memory MongoDB');

  // Create default admin user
  const adminExists = await User.findOne({ email: 'admin@lifeblood.com' });
  if (!adminExists) {
    const hashedPass = await bcrypt.hash('admin123', 10);
    await User.create({
      fullName: 'System Admin',
      email: 'admin@lifeblood.com',
      password: hashedPass,
      age: 30,
      phone: '0000000000',
      bloodGroup: 'O+',
      category: 'Donor',
      role: 'admin'
    });
    console.log('Default Admin Created (admin@lifeblood.com / admin123)');
  }

  app.listen(5000, () => {
    console.log('Backend server running on http://localhost:5000');
  });
}

startServer();