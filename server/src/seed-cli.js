import dotenv from 'dotenv';
import path from 'node:path';
import { getStore } from './store.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

const store = await getStore();
const projects = await store.listProjects();
console.log(`[seed] storage: ${store.kind}`);
console.log(`[seed] projects: ${projects.length}`);
console.log('[seed] done — project content is re-synced from shared/content.js on every boot.');
process.exit(0);
