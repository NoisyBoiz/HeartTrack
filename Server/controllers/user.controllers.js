const Users = require("../models/users.js");
const Notifications = require("../utils/notifications.js");

const updateProfile = async (req, res) => {
  const { fullname, phone, address, dob, gender, height, weight, smoke, alcohol } = req.body;
  const _id = req.user._id;

  if (phone && !/^\d{10,15}$/.test(phone))
    return res.status(400).json({ message: Notifications.phoneNotValid });

  try {
    const user = await Users.findById(_id);
    if (!user) return res.status(404).json({ message: Notifications.userNotFound });

    if (fullname) user.fullname = fullname;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (dob) user.dob = dob;
    if (typeof gender === "boolean") user.gender = gender;

    if (height) user.height = height;
    if (weight) user.weight = weight;
    if (typeof smoke === "boolean") user.smoke = smoke;
    if (typeof alcohol === "boolean") user.alcohol = alcohol;
    await user.save();

    let info = await Users.findById(user._id).select("-password");
    if (!info) return res.status(404).json({ message: Notifications.userNotFound });

    res.status(200).json({ message: Notifications.updateSuccess, info });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: Notifications.serverError });
  }
};

const myInfo = async (req, res) => {
  try {
    const _id = req.user._id;
    if (!_id) return res.status(400).json({ message: Notifications.missingId });

    let info = await Users.findById(_id).select("-password");
    if (!info) return res.status(404).json({ message: Notifications.userNotFound });
    return res.status(200).json(info);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: Notifications.serverError });
  }
};

const getProfile = async (id) => {
  try {
    if (!id) return null;
    const user = await Users.findById(id).select("-password");
    if (!user) return null;
    return user;
  } catch (error) {
    console.error(error);
    return null;
  }
}


module.exports = { updateProfile, myInfo, getProfile };
