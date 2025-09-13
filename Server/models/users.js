const mongoose = require("mongoose");
const { Types } = mongoose;

const userSchema = new mongoose.Schema(
  {
    _id: { type: Types.ObjectId, auto: true },
    fullname: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    phone: { type: String },
    address: { type: String },
    dob: { type: Date },
    gender: { type: Boolean },
    image: { type: String },
    height: { type: Number },
    weight: { type: Number },
    smoke: { type: Boolean, default: false },
    alcohol: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Users = mongoose.model("users", userSchema);

module.exports = Users;
