const mongoose = require('mongoose');
const produceSchema = new mongoose.Schema({
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  crop: { type: String, required: true, trim: true, lowercase: true },
  quantity: { type: Number, required: true, min: [1, 'Quantity must be >= 1'] }, // quintal
  price: { type: Number, required: true, min: [1, 'Price must be >= 1'] },       // Rs per quintal
  district: { type: String, required: true, trim: true },
}, { timestamps: true });

produceSchema.index({ crop: 1, district: 1 }); // required index
module.exports = mongoose.model('Produce', produceSchema);
