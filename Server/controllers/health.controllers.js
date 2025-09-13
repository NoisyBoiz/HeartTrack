const HealthRecord = require("../models/healthRecords.js");
const Users = require("../models/users.js");
const Notifications = require("../utils/notifications.js");

const getHealth = async (req, res) => {
  try {
    let _id = req.user._id;
    const date = req.params.date;

    if (!_id) return res.status(400).json({ message: Notifications.missingId });

    const user = await Users.findById(_id);
    if (!user) return res.status(404).json({ message: Notifications.userNotFound });

    let now = new Date();
    if (date) now = new Date(date);

    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    const health = await HealthRecord.find({ user: _id, createdAt: { $gte: start, $lt: end } }).sort({ createdAt: 1 });
    res.status(200).json({ health });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err });
  }
};

const postHealth = async (req, res) => {
  try {
    const _id = req.body._id;
    if (!_id) return res.status(400).json({ message: Notifications.missingId });

    const user = await Users.findById(_id);
    if (!user) return res.status(404).json({ message: Notifications.userNotFound });

    const health = await HealthRecord.create(req.body);
    res.status(200).json({ health });
  } catch (error) {
    res.status(400).json({ error });
  }
};

const handlePostHealth = async (_id, heartrate, spo2) => {
  try {
    if (!_id || !heartrate || !spo2) return false;
    if (heartrate <= 0 || spo2 <= 0 || spo2 > 100) return false;

    const user = await Users.findById(_id);
    if (!user) return false;
    await HealthRecord.create({ user: _id, heartrate, spo2 });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

module.exports = { getHealth, postHealth, handlePostHealth };
