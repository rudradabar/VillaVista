const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.index = async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate("listing")
    .sort({ checkIn: -1 });
  res.render("bookings/index.ejs", { bookings });
};

module.exports.create = async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return next(new ExpressError(404, "Listing not found"));
  if (listing.owner && listing.owner.equals(req.user._id)) {
    return next(new ExpressError(400, "You cannot reserve your own listing."));
  }

  const checkIn = new Date(`${req.body.checkIn}T00:00:00.000Z`);
  const checkOut = new Date(`${req.body.checkOut}T00:00:00.000Z`);
  const guests = Number(req.body.guests);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (!Number.isFinite(checkIn.getTime()) || !Number.isFinite(checkOut.getTime()) || checkIn < today || checkOut <= checkIn) {
    return next(new ExpressError(400, "Choose a future check-in date and a later check-out date."));
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 16) {
    return next(new ExpressError(400, "Guest count must be between 1 and 16."));
  }

  const conflict = await Booking.exists({
    listing: listing._id,
    status: "reserved",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });
  if (conflict) return next(new ExpressError(409, "Those dates are already reserved. Please choose different dates."));

  const nights = (checkOut - checkIn) / (24 * 60 * 60 * 1000);
  const booking = await Booking.create({
    listing: listing._id,
    guest: req.user._id,
    checkIn,
    checkOut,
    guests,
    total: nights * listing.price,
  });
  req.flash("success", "Your reservation has been recorded.");
  res.redirect(`/bookings/${booking._id}`);
};

module.exports.show = async (req, res, next) => {
  const booking = await Booking.findOne({ _id: req.params.bookingId, guest: req.user._id }).populate("listing");
  if (!booking) return next(new ExpressError(404, "Reservation not found."));
  res.render("bookings/show.ejs", { booking });
};

module.exports.cancel = async (req, res, next) => {
  const booking = await Booking.findOne({ _id: req.params.bookingId, guest: req.user._id });
  if (!booking) return next(new ExpressError(404, "Reservation not found."));
  if (booking.checkIn <= new Date() && booking.status === "reserved") {
    return next(new ExpressError(400, "A reservation cannot be cancelled after check-in."));
  }
  booking.status = "cancelled";
  await booking.save();
  req.flash("success", "Reservation cancelled.");
  res.redirect("/bookings");
};
