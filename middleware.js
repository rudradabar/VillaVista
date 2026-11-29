const listings = require("./models/listing.js");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError.js");
const mongoose = require("mongoose");

module.exports.ensureValidObjectId = (paramName) => (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params[paramName])) {
    return next(new ExpressError(404, "Page not found"));
  }
  next();
};
const { listingSchema, reviewSchema } = require("./schema.js");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "Please log in to continue.");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
    delete req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  const listing = await listings.findById(req.params.id);
  if (!listing) return next(new ExpressError(404, "Listing not found"));
  if (!listing.owner || !listing.owner.equals(req.user._id)) {
    req.flash("error", "Only the host who created this listing can change it.");
    return res.redirect(`/listings/${listing._id}`);
  }
  next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) return next(new ExpressError(404, "Review not found"));
  if (!review.author || !review.author.equals(req.user._id)) {
    req.flash("error", "Only the author can delete this review.");
    return res.redirect(`/listings/${req.params.id}`);
  }
  next();
};

module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) return next(new ExpressError(400, error.details.map((item) => item.message).join(", ")));
  next();
};

module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) return next(new ExpressError(400, error.details.map((item) => item.message).join(", ")));
  next();
};
