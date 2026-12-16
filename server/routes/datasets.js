const router = require('express').Router();
const Dataset = require('../models/Dataset');
const { protect, asyncHandler } = require('../middleware/auth');

router.use(protect);

const clean = (body) => {
  const columns = Array.isArray(body.columns) ? body.columns.map((c) => String(c).trim()).filter(Boolean) : [];
  const rows = Array.isArray(body.rows) ? body.rows : [];
  return { columns: [...new Set(columns)], rows };
};

// Summary numbers + recent activity for the dashboard
router.get('/stats/summary', asyncHandler(async (req, res) => {
  const all = await Dataset.find({ user: req.user._id }).select('name source columns updatedAt createdAt rows').lean();
  const datasets = all.map((d) => ({ _id: d._id, name: d.name, source: d.source, rowCount: d.rows.length, columnCount: d.columns.length, updatedAt: d.updatedAt, createdAt: d.createdAt }));
  res.json({
    totalDatasets: datasets.length,
    totalRecords: datasets.reduce((s, d) => s + d.rowCount, 0),
    datasets,
    recent: [...datasets].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6),
  });
}));

router.get('/', asyncHandler(async (req, res) => {
  const { search = '', source } = req.query;
  const filter = { user: req.user._id };
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (source) filter.source = source;
  const list = await Dataset.find(filter).sort({ updatedAt: -1 }).lean();
  res.json(list.map((d) => ({ _id: d._id, name: d.name, description: d.description, source: d.source, columns: d.columns, rowCount: d.rows.length, updatedAt: d.updatedAt })));
}));

router.post('/', asyncHandler(async (req, res) => {
  if (!req.body.name?.trim()) return res.status(400).json({ message: 'Dataset name is required.' });
  const { columns, rows } = clean(req.body);
  if (!columns.length) return res.status(400).json({ message: 'A dataset needs at least one column.' });
  const ds = await Dataset.create({ user: req.user._id, name: req.body.name.trim(), description: req.body.description || '', source: req.body.source || 'manual', columns, rows });
  res.status(201).json(ds);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const ds = await Dataset.findOne({ _id: req.params.id, user: req.user._id });
  if (!ds) return res.status(404).json({ message: 'Dataset not found.' });
  res.json(ds);
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const ds = await Dataset.findOne({ _id: req.params.id, user: req.user._id });
  if (!ds) return res.status(404).json({ message: 'Dataset not found.' });
  if (req.body.name !== undefined) {
    if (!req.body.name.trim()) return res.status(400).json({ message: 'Dataset name is required.' });
    ds.name = req.body.name.trim();
  }
  if (req.body.description !== undefined) ds.description = req.body.description;
  if (req.body.columns) {
    const { columns, rows } = clean(req.body);
    ds.columns = columns;
    ds.rows = rows;
    ds.markModified('rows');
  }
  await ds.save();
  res.json(ds);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const ds = await Dataset.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!ds) return res.status(404).json({ message: 'Dataset not found.' });
  res.json({ message: 'Dataset deleted.' });
}));

module.exports = router;
