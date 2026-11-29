const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "listing", required: true },
  guest: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1, max: 16 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["reserved", "cancelled"], default: "reserved" },
  createdAt: { type: Date, default: Date.now },
});

bookingSchema.index({ listing: 1, checkIn: 1, checkOut: 1, status: 1 });
module.exports = mongoose.model("Booking", bookingSchema);
