const mongoose = require("mongoose");
const { Types } = mongoose;

const healthRecordSchema = new mongoose.Schema(
  {
    _id: { type: Types.ObjectId, auto: true },
    user: { type: Types.ObjectId, ref: "users", required: true },
    heartrate: Number,
    spo2: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("healthRecords", healthRecordSchema);
