const { Router } = require('express');
const db = require('../database');
const { authenticate } = require('../middleware/auth');

const router = Router();
router.use(authenticate);

router.get('/', (req, res) => {
  const { project_id, status, priority } = req.query;
  let sql = 'SELECT * FROM tasks WHERE user_id = ?';
  const params = [req.userId];

  if (project_id) { sql += ' AND project_id = ?'; params.push(project_id); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (priority) { sql += ' AND priority = ?'; params.push(priority); }

  sql += ' ORDER BY position ASC, created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

router.post('/', (req, res) => {
  const { title, description, status, priority, due_date, project_id } = req.body;
  if (!title || !project_id) return res.status(400).json({ error: 'Title and project_id are required' });

  const project = db.prepare('SELECT id FROM projects WHERE id = ? AND user_id = ?').get(project_id, req.userId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const maxPos = db.prepare('SELECT MAX(position) as max FROM tasks WHERE project_id = ? AND status = ?').get(project_id, status || 'todo');
  const position = (maxPos?.max ?? -1) + 1;

  const result = db.prepare(
    'INSERT INTO tasks (title, description, status, priority, due_date, project_id, user_id, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(title, description || '', status || 'todo', priority || 'medium', due_date || null, project_id, req.userId, position);

  res.status(201).json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { title, description, status, priority, due_date, position } = req.body;

  db.prepare(`
    UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, position = ?, updated_at = datetime('now') WHERE id = ?
  `).run(
    title ?? task.title,
    description ?? task.description,
    status ?? task.status,
    priority ?? task.priority,
    due_date ?? task.due_date,
    position ?? task.position,
    task.id
  );

  res.json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(task.id));
});

router.delete('/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  db.prepare('DELETE FROM tasks WHERE id = ?').run(task.id);
  res.status(204).end();
});

module.exports = router;
