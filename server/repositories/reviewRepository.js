import { randomUUID } from 'crypto';
import { mongoConnected } from '../lib/database.js';
import { Review } from '../models/Review.js';
import { readJson, writeJson } from './jsonStore.js';

const file = 'reviews.json';
const sampleReviews = [
  { name: 'Sravani K.', rating: 5, text: 'Healthy plants, careful packing, and very kind guidance for beginners.' },
  { name: 'Rahul M.', rating: 5, text: 'The bonsai I ordered looked even better than the pictures.' },
  { name: 'Nithya P.', rating: 4, text: 'Loved the medicinal plant collection and quick WhatsApp response.' }
];

export class ReviewRepository {
  async seedIfEmpty() {
    if (mongoConnected) {
      const count = await Review.countDocuments();
      if (!count) await Review.insertMany(sampleReviews);
      return;
    }
    const data = await readJson(file, []);
    if (!data.length) await writeJson(file, sampleReviews.map((review) => ({ ...review, id: randomUUID() })));
  }

  async list() {
    if (mongoConnected) return Review.find().sort({ createdAt: -1 });
    const data = await readJson(file, []);
    return data.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  async create(payload) {
    const review = { 
      ...payload, 
      id: randomUUID(), 
      createdAt: new Date().toISOString() 
    };

    if (mongoConnected) return Review.create(review);

    const data = await readJson(file, []);
    data.unshift(review);
    await writeJson(file, data);
    return review;
  }
}
