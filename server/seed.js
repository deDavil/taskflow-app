const bcrypt = require('bcryptjs');
const db = require('./database');

const hash = bcrypt.hashSync('demo123', 10);

db.prepare('DELETE FROM tasks').run();
db.prepare('DELETE FROM projects').run();
db.prepare('DELETE FROM users').run();

const user = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)').run('demo@taskflow.app', hash, 'Demo User');
const userId = user.lastInsertRowid;

const p1 = db.prepare('INSERT INTO projects (name, description, user_id) VALUES (?, ?, ?)').run('Website Redesign', 'Complete overhaul of the marketing site', userId);
const p2 = db.prepare('INSERT INTO projects (name, description, user_id) VALUES (?, ?, ?)').run('API v2', 'New API version with breaking changes', userId);

const tasks = [
  ['Design new homepage', 'Create mockups for the hero section and feature grid', 'done', 'high', p1.lastInsertRowid, 0],
  ['Implement responsive nav', 'Mobile hamburger menu with smooth transitions', 'done', 'medium', p1.lastInsertRowid, 1],
  ['Build pricing page', 'Three-tier pricing cards with toggle for annual/monthly', 'in_progress', 'high', p1.lastInsertRowid, 0],
  ['Add contact form', 'Form with validation and email integration', 'in_progress', 'medium', p1.lastInsertRowid, 1],
  ['SEO optimization', 'Meta tags, sitemap, structured data', 'todo', 'low', p1.lastInsertRowid, 0],
  ['Performance audit', 'Run Lighthouse and fix issues', 'todo', 'medium', p1.lastInsertRowid, 1],
  ['Write API docs', 'OpenAPI spec for all endpoints', 'todo', 'high', p2.lastInsertRowid, 0],
  ['Auth endpoint migration', 'Move from session to JWT', 'in_progress', 'high', p2.lastInsertRowid, 0],
  ['Rate limiting', 'Implement per-user rate limits', 'todo', 'medium', p2.lastInsertRowid, 1],
  ['Deprecation notices', 'Add sunset headers to v1 endpoints', 'done', 'low', p2.lastInsertRowid, 0],
];

const insert = db.prepare('INSERT INTO tasks (title, description, status, priority, project_id, position, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)');
for (const t of tasks) {
  insert.run(...t, userId);
}

console.log('Seeded: 1 user, 2 projects, 10 tasks');
console.log('Login: demo@taskflow.app / demo123');
