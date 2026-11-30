const Produce = require('../models/Produce');
const Order = require('../models/Order');

exports.place = async (req, res, next) => {
  try {
    const { produceId, quantity } = req.body;
    const p = await Produce.findById(produceId);
    if (!p) { res.status(404); throw new Error('Produce not found'); }
    if (!(quantity >= 1) || quantity > p.quantity) { res.status(400); throw new Error(`Quantity must be 1 to ${p.quantity}`); }
    const order = await Order.create({ produce: p._id, buyer: req.user._id, farmer: p.farmer,
      quantity, totalPrice: quantity * p.price });
    res.status(201).json(order);
  } catch (e) { next(e); }
};

// buyer: own orders, farmer: orders on own produce
exports.mine = async (req, res, next) => {
  try {
    const q = req.user.role === 'farmer' ? { farmer: req.user._id } : { buyer: req.user._id };
    const orders = await Order.find(q).sort('-createdAt')
      .populate('produce', 'crop price district').populate('buyer', 'name').populate('farmer', 'name');
    res.json(orders);
  } catch (e) { next(e); }
};

exports.setStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['confirmed', 'rejected'].includes(status)) { res.status(400); throw new Error('Status must be confirmed or rejected'); }
    const order = await Order.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!order) { res.status(404); throw new Error('Order not found'); }
    if (order.status !== 'pending') { res.status(400); throw new Error('Order already ' + order.status); }
    if (status === 'confirmed') {
      const p = await Produce.findById(order.produce);
      if (!p || p.quantity < order.quantity) { res.status(400); throw new Error('Not enough stock'); }
      p.quantity -= order.quantity; await p.save();
    }
    order.status = status; await order.save();
    res.json(order);
  } catch (e) { next(e); }
};
