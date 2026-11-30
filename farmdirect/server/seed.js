require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Produce = require('./models/Produce');
const Order = require('./models/Order');
const MandiPrice = require('./models/MandiPrice');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Produce.deleteMany(), Order.deleteMany(), MandiPrice.deleteMany()]);

  // ---------- USERS ----------
  const admin = await User.create({ name: 'Admin', email: 'admin@farm.com', password: 'Admin@123', role: 'admin' });
  const farmerData = [
    ['Ramesh Yadav', 'ramesh@farm.com', 'Karnal'],
    ['Suresh Patil', 'suresh@farm.com', 'Nashik'],
    ['Gurpreet Singh', 'gurpreet@farm.com', 'Ludhiana'],
    ['Mohan Lal', 'mohan@farm.com', 'Indore'],
    ['Kishan Meena', 'kishan@farm.com', 'Jaipur'],
  ];
  const buyerData = [
    ['Amit Sharma', 'amit@buyer.com', 'Delhi'],
    ['Priya Mehta', 'priya@buyer.com', 'Mumbai'],
    ['Rahul Verma', 'rahul@buyer.com', 'Lucknow'],
    ['Neha Gupta', 'neha@buyer.com', 'Pune'],
  ];
  const F = [], B = [];
  for (const [name, email, district] of farmerData) F.push(await User.create({ name, email, password: 'Farmer@123', role: 'farmer', district }));
  for (const [name, email, district] of buyerData) B.push(await User.create({ name, email, password: 'Buyer@123', role: 'buyer', district }));

  // ---------- MANDI PRICES (7 days, Rs/quintal, oldest -> today) ----------
  const mandi = {
    wheat:   [2200, 2210, 2225, 2230, 2250, 2260, 2275],
    rice:    [3100, 3090, 3085, 3070, 3060, 3055, 3040],
    tomato:  [1500, 1650, 1800, 1700, 1900, 2100, 2000],
    onion:   [1800, 1790, 1810, 1830, 1850, 1840, 1870],
    potato:  [1200, 1200, 1210, 1205, 1200, 1195, 1200],
    maize:   [2000, 2010, 2020, 2045, 2060, 2075, 2090],
    mustard: [5600, 5580, 5550, 5520, 5490, 5470, 5450],
    soybean: [4400, 4420, 4450, 4500, 4520, 4580, 4600],
  };
  const docs = [];
  for (const [crop, arr] of Object.entries(mandi))
    arr.forEach((price, i) => {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i));
      docs.push({ crop, price, date: d, addedBy: admin._id });
    });
  await MandiPrice.insertMany(docs);

  // ---------- PRODUCE LISTINGS (farmer index, crop, qty, price, district) ----------
  const listings = [
    [0, 'wheat', 120, 2350, 'Karnal'],      // above
    [0, 'rice', 80, 2950, 'Karnal'],        // below
    [0, 'maize', 60, 2090, 'Karnal'],       // at
    [1, 'onion', 200, 1870, 'Nashik'],      // at
    [1, 'tomato', 60, 1800, 'Nashik'],      // below
    [1, 'potato', 110, 1250, 'Nashik'],     // above
    [2, 'wheat', 150, 2200, 'Ludhiana'],    // below
    [2, 'potato', 90, 1300, 'Ludhiana'],    // above
    [2, 'rice', 100, 3100, 'Ludhiana'],     // above
    [2, 'maize', 75, 1950, 'Ludhiana'],     // below
    [3, 'soybean', 140, 4700, 'Indore'],    // above
    [3, 'wheat', 130, 2275, 'Indore'],      // at
    [3, 'onion', 95, 1750, 'Indore'],       // below
    [3, 'maize', 85, 2150, 'Indore'],       // above
    [4, 'mustard', 70, 5300, 'Jaipur'],     // below
    [4, 'wheat', 110, 2400, 'Jaipur'],      // above
    [4, 'tomato', 45, 2200, 'Jaipur'],      // above
    [4, 'soybean', 60, 4500, 'Jaipur'],     // below
  ];
  const P = await Produce.insertMany(listings.map(([fi, crop, quantity, price, district]) =>
    ({ farmer: F[fi]._id, crop, quantity, price, district })));

  // ---------- ORDERS (produce idx, buyer idx, qty, status) ----------
  const orderData = [
    [0, 0, 10, 'pending'], [1, 1, 15, 'pending'], [5, 2, 20, 'pending'],
    [4, 1, 5, 'confirmed'], [6, 0, 30, 'confirmed'], [10, 3, 25, 'confirmed'],
    [7, 0, 8, 'rejected'], [14, 2, 12, 'rejected'], [11, 3, 20, 'pending'],
  ];
  for (const [pi, bi, qty, status] of orderData) {
    const p = P[pi];
    await Order.create({ produce: p._id, buyer: B[bi]._id, farmer: p.farmer, quantity: qty, totalPrice: qty * p.price, status });
    if (status === 'confirmed') await Produce.updateOne({ _id: p._id }, { $inc: { quantity: -qty } });
  }

  console.log(`Seeded: ${1 + F.length + B.length} users, ${docs.length} mandi prices, ${P.length} listings, ${orderData.length} orders`);
  console.log('Logins -> admin@farm.com/Admin@123 | ramesh@farm.com/Farmer@123 | amit@buyer.com/Buyer@123');
  process.exit();
})().catch(e => { console.error(e.message); process.exit(1); });
