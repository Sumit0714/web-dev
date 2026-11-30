const jwt = require('jsonwebtoken');
const User = require('../models/User');

const makeTokens = (id) => ({
  accessToken: jwt.sign({ id }, process.env.ACCESS_SECRET, { expiresIn: '15m' }),
  refreshToken: jwt.sign({ id }, process.env.REFRESH_SECRET, { expiresIn: '7d' }),
});
const userOut = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, district: u.district });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, district } = req.body;
    if (!['farmer', 'buyer'].includes(role)) { res.status(400); throw new Error('Role must be farmer or buyer'); }
    const user = await User.create({ name, email, password, role, district });
    const t = makeTokens(user._id);
    user.refreshToken = t.refreshToken; await user.save();
    res.status(201).json({ ...t, user: userOut(user) });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error('Invalid email or password'); }
    const t = makeTokens(user._id);
    user.refreshToken = t.refreshToken; await user.save({ validateModifiedOnly: true });
    res.json({ ...t, user: userOut(user) });
  } catch (e) { next(e); }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) { res.status(401); throw new Error('Refresh token required'); }
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== refreshToken) { res.status(401); throw new Error('Invalid refresh token'); }
    const t = makeTokens(user._id);
    user.refreshToken = t.refreshToken; await user.save({ validateModifiedOnly: true });
    res.json(t);
  } catch (e) { next(e); }
};

exports.logout = async (req, res, next) => {
  try { req.user.refreshToken = null; await req.user.save({ validateModifiedOnly: true }); res.json({ message: 'Logged out' }); }
  catch (e) { next(e); }
};

exports.me = (req, res) => res.json(userOut(req.user));
