import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');

export async function readJson(file, fallback) {
  await fs.mkdir(dataDir, { recursive: true });
  const target = path.join(dataDir, file);
  try {
    return JSON.parse(await fs.readFile(target, 'utf8'));
  } catch {
    await writeJson(file, fallback);
    return fallback;
  }
}

export async function writeJson(file, data) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(path.join(dataDir, file), JSON.stringify(data, null, 2));
}
