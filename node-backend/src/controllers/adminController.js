const User = require('../models/User');
const Watchlist = require('../models/Watchlist');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort('-createdAt').lean();
    const userIds = users.map((u) => u._id);
    const counts = await Watchlist.aggregate([
      { $match: { user: { $in: userIds } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => { countMap[c._id.toString()] = c.count; });

    const result = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      watchlistCount: countMap[u._id.toString()] || 0,
    }));

    res.json({ users: result });
  } catch (err) {
    next(err);
  }
};
