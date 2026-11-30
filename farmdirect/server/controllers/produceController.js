const Produce = require('../models/Produce');

// Aggregation: join latest mandi price + farmer name, compute above/below tag
exports.list = async (req, res, next) => {
  try {
    const match = {};
    if (req.query.crop) match.crop = req.query.crop.toLowerCase();
    if (req.query.district) match.district = new RegExp('^' + req.query.district.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    if (req.query.mine === 'true') match.farmer = req.user._id;
    match.quantity = { $gt: 0 };

    const data = await Produce.aggregate([
      { $match: match },
      { $lookup: { from: 'mandiprices', let: { c: '$crop' }, as: 'mandi',
          pipeline: [{ $match: { $expr: { $eq: ['$crop', '$$c'] } } }, { $sort: { date: -1 } }, { $limit: 1 }] } },
      { $lookup: { from: 'users', localField: 'farmer', foreignField: '_id', as: 'f',
          pipeline: [{ $project: { name: 1 } }] } },
      { $addFields: { mandiPrice: { $arrayElemAt: ['$mandi.price', 0] }, farmerName: { $arrayElemAt: ['$f.name', 0] } } },
      { $addFields: { priceTag: { $switch: { branches: [
          { case: { $eq: [{ $type: '$mandiPrice' }, 'missing'] }, then: 'No mandi data' },
          { case: { $gt: ['$price', '$mandiPrice'] }, then: 'Above mandi price' },
          { case: { $lt: ['$price', '$mandiPrice'] }, then: 'Below mandi price' } ],
          default: 'At mandi price' } } } },
      { $project: { mandi: 0, f: 0 } },
      { $sort: { createdAt: -1 } },
    ]);
    res.json(data);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { crop, quantity, price, district } = req.body;
    const p = await Produce.create({ crop, quantity, price, district, farmer: req.user._id });
    res.status(201).json(p);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const p = await Produce.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!p) { res.status(404); throw new Error('Listing not found'); }
    await p.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};
