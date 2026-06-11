import { randomUUID } from 'crypto';
import { mongoConnected } from '../lib/database.js';
import { Plant } from '../models/Plant.js';
import { readJson, writeJson } from './jsonStore.js';
import { legacySeedNames, samplePlants } from '../seed/plants.js';

const file = 'plants.json';

export class PlantRepository {
  async seedIfEmpty() {
    if (mongoConnected) {
      const count = await Plant.countDocuments();
      if (!count) await Plant.insertMany(samplePlants);
      else await this.mergeCatalog();
      return;
    }
    const data = await readJson(file, []);
    if (!data.length) await writeJson(file, samplePlants.map((plant) => ({ ...plant, id: randomUUID() })));
    else await this.mergeCatalog();
  }

  async mergeCatalog() {
    if (mongoConnected) {
      const existing = await Plant.find({}, 'name');
      const names = new Set(existing.map((plant) => plant.name));
      const missing = samplePlants.filter((plant) => !names.has(plant.name));
      if (missing.length) await Plant.insertMany(missing);
      await Plant.deleteMany({ name: { $in: legacySeedNames } });
      return;
    }

    const data = await readJson(file, []);
    const names = new Set(data.map((plant) => plant.name));
    const missing = samplePlants
      .filter((plant) => !names.has(plant.name))
      .map((plant) => ({ ...plant, id: randomUUID(), createdAt: new Date().toISOString() }));
    const cleaned = data.filter((plant) => !legacySeedNames.includes(plant.name));
    if (missing.length || cleaned.length !== data.length) await writeJson(file, [...missing, ...cleaned]);
  }

  async list(filters = {}) {
    const search = filters.search?.toLowerCase().trim();
    const category = filters.category?.trim();
    const availability = filters.availability?.trim();

    if (mongoConnected) {
      const query = {};
      if (category && category !== 'All') query.category = category;
      if (availability && availability !== 'All') query.availability = availability;
      if (search) query.$or = [{ name: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
      return Plant.find(query).sort({ createdAt: -1 });
    }

    const data = await readJson(file, []);
    return data.filter((plant) => {
      const matchesSearch =
        !search ||
        plant.name.toLowerCase().includes(search) ||
        plant.description.toLowerCase().includes(search);
      const matchesCategory = !category || category === 'All' || plant.category === category;
      const matchesAvailability = !availability || availability === 'All' || plant.availability === availability;
      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }

  async create(payload) {
    if (mongoConnected) return Plant.create(payload);

    const data = await readJson(file, []);
    const plant = { ...payload, id: randomUUID(), createdAt: new Date().toISOString() };
    data.unshift(plant);
    await writeJson(file, data);
    return plant;
  }

  async update(id, payload) {
    if (mongoConnected) return Plant.findByIdAndUpdate(id, payload, { new: true, runValidators: true });

    const data = await readJson(file, []);
    const index = data.findIndex((plant) => plant.id === id);
    if (index === -1) return null;
    data[index] = { ...data[index], ...payload, updatedAt: new Date().toISOString() };
    await writeJson(file, data);
    return data[index];
  }

  async remove(id) {
    if (mongoConnected) return Plant.findByIdAndDelete(id);

    const data = await readJson(file, []);
    const next = data.filter((plant) => plant.id !== id);
    if (next.length === data.length) return null;
    await writeJson(file, next);
    return true;
  }

  async categories() {
    const data = await this.list();
    return ['All', ...Array.from(new Set(data.map((plant) => plant.category)))];
  }
}
