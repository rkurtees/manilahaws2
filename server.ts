import express from 'express';
import { createServer as createViteServer } from 'vite';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'manila-house-secret-key';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// --- Models ---
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' }
});
const User = mongoose.model('User', UserSchema);

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, default: 'Manila House' },
  image: { type: String },
  date: { type: Date, default: Date.now },
  published: { type: Boolean, default: true }
});
const Blog = mongoose.model('Blog', BlogSchema);

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String, default: 'Manila House' },
  image: { type: String },
  type: { type: String, enum: ['Club Event', 'Private Event'], default: 'Club Event' }
});
const Event = mongoose.model('Event', EventSchema);

const ContentSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true }
});
const Content = mongoose.model('Content', ContentSchema);

// --- Middleware ---
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Setup MongoDB Memory Server
  const mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
  console.log('Connected to In-Memory MongoDB');

  // Seed Admin User
  const hashedAdminPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.create({ email: 'admin@manilahouse.com', password: hashedAdminPassword });

  // Seed initial content
  await Content.create({
    key: 'home',
    value: {
      heroTitle: 'A CULTURALLY SHAPED SPACE',
      heroSubtitle: 'Of ideas and passions expressed, And inspired conversations articulated',
      aboutText: 'Manila House is a private club with a diverse membership drawn together by shared interests and a sense of curiosity.'
    }
  });

  app.use(cors());
  app.use(express.json());

  // --- API Routes ---

  // Auth
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { email: user.email, role: user.role } });
  });

  // Blog
  app.get('/api/blogs', async (req, res) => {
    const blogs = await Blog.find({ published: true }).sort({ date: -1 });
    res.json(blogs);
  });

  app.post('/api/blogs', authenticate, async (req, res) => {
    const blog = await Blog.create(req.body);
    res.status(201).json(blog);
  });

  app.delete('/api/blogs/:id', authenticate, async (req, res) => {
    await Blog.findByIdAndDelete(req.params.id);
    res.status(204).send();
  });

  // Events
  app.get('/api/events', async (req, res) => {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  });

  app.post('/api/events', authenticate, async (req, res) => {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  });

  // Content
  app.get('/api/content/:key', async (req, res) => {
    const content = await Content.findOne({ key: req.params.key });
    res.json(content?.value || {});
  });

  app.put('/api/content/:key', authenticate, async (req, res) => {
    await Content.findOneAndUpdate({ key: req.params.key }, { value: req.body }, { upsert: true });
    res.json({ message: 'Content updated' });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
