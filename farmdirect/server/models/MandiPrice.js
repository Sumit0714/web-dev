const mongoose = require('mongoose');
const mandiSchema = new mongoose.Schema({
  crop: { type: String, required: true, lowercase: true, trim: true },
  price: { type: Number, required: true, min: 1 },
  date: { type: Date, required: true, default: Date.now },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
mandiSchema.index({ crop: 1, date: 1 }, { unique: true });
module.exports = mongoose.model('MandiPrice', mandiSchema);
