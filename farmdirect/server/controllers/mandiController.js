const MandiPrice = require('../models/MandiPrice');

exports.add = async (req, res, next) => {
  try {
    const { crop, price, date } = req.body;
    const m = await MandiPrice.create({ crop, price, date: date || Date.now(), addedBy: req.user._id });
    res.status(201).json(m);
  } catch (e) { next(e); }
};

exports.latest = async (req, res, next) => {
  try {
    res.json(await MandiPrice.aggregate([
      { $sort: { date: -1 } },
      { $group: { _id: '$crop', price: { $first: '$price' }, date: { $first: '$date' } } },
      { $sort: { _id: 1 } },
    ]));
  } catch (e) { next(e); }
};

// Price-trend list per crop (aggregation)
exports.trend = async (req, res, next) => {
  try {
    res.json(await MandiPrice.aggregate([
      { $sort: { date: 1 } },
      { $group: { _id: '$crop', avgPrice: { $avg: '$price' }, minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }, first: { $first: '$price' }, latest: { $last: '$price' },
          history: { $push: { date: '$date', price: '$price' } } } },
      { $addFields: { change: { $subtract: ['$latest', '$first'] },
          trend: { $cond: [{ $gt: ['$latest', '$first'] }, 'Rising', { $cond: [{ $lt: ['$latest', '$first'] }, 'Falling', 'Stable'] }] },
          avgPrice: { $round: ['$avgPrice', 0] } } },
      { $sort: { _id: 1 } },
    ]));
  } catch (e) { next(e); }
};
