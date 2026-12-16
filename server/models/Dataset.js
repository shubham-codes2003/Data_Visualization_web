const mongoose = require('mongoose');

const datasetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    source: { type: String, enum: ['csv', 'excel', 'manual'], default: 'manual' },
    columns: [{ type: String }],
    rows: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Dataset', datasetSchema);
