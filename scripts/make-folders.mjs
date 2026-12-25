// สร้างโฟลเดอร์รูปให้การ์ดที่ยังไม่มี ไม่ลบหรือแก้ของเดิม
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories } from '../src/cards.js';

const root = fileURLToPath(new URL('../src/images/', import.meta.url));
const clean = (s) => s.replace(/[<>:"/\\|?*]/g, '').replace(/[. ]+$/, '');
mkdirSync(root, { recursive: true });
const have = new Set(
  readdirSync(root, { recursive: true }).map(String).map((p) => p.split(/[\\/]/))
    .filter((p) => p.length === 2).map((p) => parseInt(p[1], 10)),
);
let made = 0;
categories.forEach((c, i) => {
  for (const d of c.cards) {
    if (have.has(d.id)) continue;
    const dir = join(root, `${String(i + 1).padStart(2, '0')} ${clean(c.name)}`, `${String(d.id).padStart(3, '0')} ${clean(d.name)}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, '.gitkeep'), '');
    made++;
  }
});
console.log(`สร้างโฟลเดอร์ใหม่ ${made} โฟลเดอร์`);
