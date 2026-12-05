import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const records = [];
let dataFile = 'data/feedback.json';
let queue = Promise.resolve();

export async function loadStore(path) {
  dataFile = path;
  try {
    const parsed = JSON.parse(await readFile(dataFile, 'utf8'));
    if (Array.isArray(parsed)) records.push(...parsed);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  return records.length;
}

function persist() {
  // سلسلة كتابة واحدة حتى لا تتصادم التقييمات المتزامنة على نفس الملف.
  // الـ catch داخل السلسلة حتى لا يبقى الطابور مرفوضاً بعد فشل كتابة واحدة.
  queue = queue
    .then(async () => {
      await mkdir(dirname(dataFile), { recursive: true });
      await writeFile(dataFile, JSON.stringify(records, null, 2));
    })
    .catch((err) => console.error('Failed to save feedback:', err));
  return queue;
}

export function addFeedback(record) {
  records.push(record);
  return persist();
}

export function getStats() {
  const categories = {};
  let sum = 0;
  for (const r of records) {
    const c = (categories[r.category] ??= { count: 0, sum: 0, average: 0 });
    c.count += 1;
    c.sum += r.rating;
    sum += r.rating;
  }
  for (const c of Object.values(categories)) c.average = c.count ? c.sum / c.count : 0;
  return {
    total: records.length,
    average: records.length ? sum / records.length : 0,
    categories,
  };
}
