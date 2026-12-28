import { getAll } from './database.js';

/** Course metadata. Falls back to downloaded courses if the catalogue cannot be loaded. */
export async function loadCatalog() {
  try {
    const response = await fetch('/content/catalog.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()).courses;
  } catch (error) {
    const saved = await getAll('courses');
    if (saved.length) return saved;
    throw error;
  }
}
