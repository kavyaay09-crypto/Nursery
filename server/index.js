import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from './lib/database.js';
import { PlantRepository } from './repositories/plantRepository.js';
import { ReviewRepository } from './repositories/reviewRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, '..', 'dist');

const app = express();
const port = process.env.PORT || 3001;
const jwtSecret = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const adminUsername = process.env.ADMIN_USERNAME || 'admin';
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
const whatsappNumber = process.env.WHATSAPP_NUMBER || '919876543210';

// Ensure required directories exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

await connectDatabase();

const plants = new PlantRepository();
const reviews = new ReviewRepository();
await plants.seedIfEmpty();
await reviews.seedIfEmpty();

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, 'uploads'),
    filename: (_req, file, cb) => {
      const safeName = file.originalname.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
      cb(null, `${Date.now()}-${safeName}`);
    }
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image uploads are allowed.'));
    cb(null, true);
  }
});

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
if (fs.existsSync(distDir)) app.use(express.static(distDir));

function createToken() {
  return jwt.sign({ role: 'admin', username: adminUsername }, jwtSecret, { expiresIn: '8h' });
}

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Admin authorization is required.' });

  try {
    const payload = jwt.verify(token, jwtSecret);
    if (payload.role !== 'admin') return res.status(403).json({ error: 'Admin access only.' });
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please login again.' });
  }
}

function validatePlant(body) {
  const errors = {};
  if (!body.name?.trim()) errors.name = 'Plant name is required.';
  if (!body.category?.trim()) errors.category = 'Category is required.';
  if (!body.description?.trim()) errors.description = 'Description is required.';
  if (Number.isNaN(Number(body.price)) || Number(body.price) < 0) errors.price = 'Price must be a positive number.';
  if (!body.availability?.trim()) errors.availability = 'Availability status is required.';
  return errors;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, store: 'Manikanta Nursery' });
});

app.get('/api/config', (_req, res) => {
  res.json({ whatsappNumber });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const passwordMatches =
    adminPassword.startsWith('$2') ? await bcrypt.compare(password || '', adminPassword) : password === adminPassword;

  if (username !== adminUsername || !passwordMatches) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }

  res.json({ token: createToken(), admin: { username: adminUsername } });
});

app.get('/api/plants', async (req, res, next) => {
  try {
    const data = await plants.list({
      search: req.query.search,
      category: req.query.category,
      availability: req.query.availability
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.post('/api/plants', requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    const errors = validatePlant(req.body);
    if (Object.keys(errors).length) return res.status(422).json({ errors });

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl || '';
    const plant = await plants.create({ ...req.body, price: Number(req.body.price), imageUrl });
    res.status(201).json(plant);
  } catch (error) {
    next(error);
  }
});

app.put('/api/plants/:id', requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    const errors = validatePlant(req.body);
    if (Object.keys(errors).length) return res.status(422).json({ errors });

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl || '';
    const plant = await plants.update(req.params.id, { ...req.body, price: Number(req.body.price), imageUrl });
    if (!plant) return res.status(404).json({ error: 'Plant not found.' });
    res.json(plant);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/plants/:id', requireAdmin, async (req, res, next) => {
  try {
    const deleted = await plants.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Plant not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/categories', async (_req, res, next) => {
  try {
    res.json(await plants.categories());
  } catch (error) {
    next(error);
  }
});

app.get('/api/reviews', async (_req, res, next) => {
  try {
    res.json(await reviews.list());
  } catch (error) {
    next(error);
  }
});

app.post('/api/reviews', async (req, res, next) => {
  try {
    const { name, rating, text } = req.body;
    if (!name?.trim() || !text?.trim() || !rating) {
      return res.status(422).json({ error: 'Name, rating, and text are required.' });
    }
    const review = await reviews.create({ name, rating: Number(rating), text });
    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
});

app.post('/api/contact', (req, res) => {
  const { name, phone, message } = req.body;
  if (!name?.trim() || !phone?.trim() || !message?.trim()) {
    return res.status(422).json({ error: 'Name, phone, and message are required.' });
  }
  res.status(201).json({ ok: true, message: 'Thanks. Manikanta Nursery will contact you shortly.' });
});

app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  const indexFile = path.join(distDir, 'index.html');
  if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
  next();
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: error.message || 'Something went wrong.' });
});

app.listen(port, () => {
  console.log(`Manikanta Nursery API running at http://localhost:${port}`);
});
