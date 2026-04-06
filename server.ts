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
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const JWT_SECRET = process.env.JWT_SECRET || 'manila-house-secret-key';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// --- Models ---
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
  name: { type: String },
  memberId: { type: String, unique: true, sparse: true }
});
const User = mongoose.model('User', UserSchema);

const MemberProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  benefits: { type: String, default: 'Standard Membership Benefits' },
  voucherBalance: { type: Number, default: 0 },
  qrCodeData: { type: String } // e.g., memberId
});
const MemberProfile = mongoose.model('MemberProfile', MemberProfileSchema);

const BillingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['Paid', 'Unpaid'], default: 'Unpaid' },
  date: { type: Date, default: Date.now }
});
const Billing = mongoose.model('Billing', BillingSchema);

const MemberFileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional: null for global files
  title: { type: String, required: true },
  category: { type: String, enum: ['SOA', 'Memos', 'Government'], required: true },
  url: { type: String, required: true },
  date: { type: Date, default: Date.now }
});
const MemberFile = mongoose.model('MemberFile', MemberFileSchema);

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  date: { type: Date, default: Date.now }
});
const Notification = mongoose.model('Notification', NotificationSchema);

const ReservationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  spaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Space', required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});
const Reservation = mongoose.model('Reservation', ReservationSchema);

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
const ClubEvent = mongoose.model('ClubEvent', EventSchema);

const SpaceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true }, // Private Rooms, Semi-Private Rooms, Al Fresco, etc.
  description: { type: String, required: true },
  images: [{ type: String }],
  detailsLink: { type: String }
});
const Space = mongoose.model('Space', SpaceSchema);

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
  await User.create({ 
    email: 'admin@manilahouse.com', 
    password: hashedAdminPassword, 
    role: 'admin',
    name: 'Manila House Admin'
  });

  // Seed a test member
  const hashedMemberPassword = await bcrypt.hash('member123', 10);
  const testMember = await User.create({
    email: 'member@example.com',
    password: hashedMemberPassword,
    role: 'member',
    name: 'John Doe',
    memberId: 'MH-2026-001'
  });
  await MemberProfile.create({
    userId: testMember._id,
    benefits: 'Exclusive access to the Private Rooms, 10% off on Al Fresco dining, and priority booking for Club Events.',
    voucherBalance: 5000,
    qrCodeData: 'MH-2026-001'
  });
  await Billing.create({
    userId: testMember._id,
    title: 'Monthly Membership Fee - April 2026',
    amount: 2500,
    dueDate: new Date('2026-04-30'),
    status: 'Unpaid'
  });
  await Notification.create({
    userId: testMember._id,
    title: 'Welcome to Member\'s Corner',
    message: 'We are excited to have you here! Explore your exclusive benefits and manage your account with ease.'
  });

  // Seed initial content
  await Content.create({
    key: 'home',
    value: {
      heroTitle: 'A CULTURALLY SHAPED SPACE',
      heroSubtitle: 'Of ideas and passions expressed, And inspired conversations articulated',
      heroImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=2070',
      aboutText: 'Manila House is a private club with a diverse membership drawn together by shared interests and a sense of curiosity.',
      features: [
        { title: 'DINING', subtitle: 'Bonifacio Main Dining', image: 'https://images.unsplash.com/photo-1550966842-2849a2202768?auto=format&fit=crop&q=80&w=1000', link: '/membership' },
        { title: 'EVENTS', subtitle: 'Meetings & Private Events', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000', link: '/events' },
        { title: 'COMMUNITY', subtitle: 'Club Events & Culture', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000', link: '/blog' }
      ]
    }
  });

  // Seed initial spaces
  await Space.create([
    {
      title: 'PRIVATE ROOMS',
      category: 'Indoor',
      description: 'Spaces of intimacy and privacy—exclusively for members. Exquisitely appointed rooms for smaller gatherings also serve as a gallery of rotating contemporary works of art to inspire.',
      images: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=1000'
      ],
      detailsLink: '#'
    },
    {
      title: 'SEMI-PRIVATE ROOMS',
      category: 'Indoor',
      description: 'Enclosed yet open—semi-private rooms create an atmosphere of ease. These flexible spaces are designed for a seamless flow of people and exchange; for intimate events, amplified by inspiring alternating contemporary art.',
      images: [
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=1000'
      ],
      detailsLink: '#'
    },
    {
      title: 'AL FRESCO',
      category: 'Outdoor',
      description: 'Open-air settings perfect for al fresco settings amidst refreshing garden blooms and greens, complemented by panoramic views of the BGC skyline—lively during daytime, brilliant at night.',
      images: [
        'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1000'
      ],
      detailsLink: '#'
    }
  ]);

  app.use(cors());
  app.use(express.json());
  app.use('/uploads', express.static(uploadDir));

  // --- API Routes ---

  // Upload
  app.post('/api/upload', authenticate, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  // Auth
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token, user: { email: user.email, role: user.role, name: user.name, id: user._id } });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // Member Routes
  app.get('/api/member/profile', authenticate, async (req: any, res) => {
    const profile = await MemberProfile.findOne({ userId: req.user.id });
    res.json(profile || {});
  });

  app.get('/api/member/billings', authenticate, async (req: any, res) => {
    const billings = await Billing.find({ userId: req.user.id }).sort({ date: -1 });
    res.json(billings);
  });

  app.get('/api/member/files', authenticate, async (req: any, res) => {
    const files = await MemberFile.find({ 
      $or: [{ userId: req.user.id }, { userId: null }] 
    }).sort({ date: -1 });
    res.json(files);
  });

  app.get('/api/member/notifications', authenticate, async (req: any, res) => {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ date: -1 });
    res.json(notifications);
  });

  app.get('/api/member/reservations', authenticate, async (req: any, res) => {
    const reservations = await Reservation.find({ userId: req.user.id }).populate('spaceId').sort({ date: 1 });
    res.json(reservations);
  });

  app.post('/api/member/reservations', authenticate, async (req: any, res) => {
    const reservation = await Reservation.create({ ...req.body, userId: req.user.id });
    res.status(201).json(reservation);
  });

  // Admin Member Management
  app.get('/api/admin/members', authenticate, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const members = await User.find({ role: 'member' }).select('-password');
    res.json(members);
  });

  app.post('/api/admin/members', authenticate, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
      const { email, password, name, memberId } = req.body;
      
      // Check if user already exists
      const existingUser = await User.findOne({ $or: [{ email }, { memberId }] });
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email or Member ID already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({ email, password: hashedPassword, name, memberId, role: 'member' });
      await MemberProfile.create({ userId: user._id, qrCodeData: memberId });
      res.status(201).json(user);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/members/:id/billing', authenticate, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const billing = await Billing.create({ ...req.body, userId: req.params.id });
    res.status(201).json(billing);
  });

  app.post('/api/admin/members/:id/notification', authenticate, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const notification = await Notification.create({ ...req.body, userId: req.params.id });
    res.status(201).json(notification);
  });

  app.post('/api/admin/files', authenticate, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const file = await MemberFile.create(req.body);
    res.status(201).json(file);
  });

  app.put('/api/admin/members/:id/voucher', authenticate, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const profile = await MemberProfile.findOneAndUpdate(
      { userId: req.params.id },
      { voucherBalance: req.body.balance },
      { new: true, upsert: true }
    );
    res.json(profile);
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

  // Club Events
  app.get('/api/club-events', async (req, res) => {
    const events = await ClubEvent.find().sort({ date: 1 });
    res.json(events);
  });

  app.post('/api/club-events', authenticate, async (req, res) => {
    const event = await ClubEvent.create(req.body);
    res.status(201).json(event);
  });

  app.delete('/api/club-events/:id', authenticate, async (req, res) => {
    await ClubEvent.findByIdAndDelete(req.params.id);
    res.status(204).send();
  });

  // Spaces
  app.get('/api/spaces', async (req, res) => {
    const spaces = await Space.find();
    res.json(spaces);
  });

  app.post('/api/spaces', authenticate, async (req, res) => {
    const space = await Space.create(req.body);
    res.status(201).json(space);
  });

  app.put('/api/spaces/:id', authenticate, async (req, res) => {
    const space = await Space.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(space);
  });

  app.delete('/api/spaces/:id', authenticate, async (req, res) => {
    await Space.findByIdAndDelete(req.params.id);
    res.status(204).send();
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

  // 404 handler for API routes
  app.all('/api/*', (req, res) => {
    res.status(404).json({ message: `API route ${req.method} ${req.url} not found` });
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
