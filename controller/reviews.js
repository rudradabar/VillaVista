const Review = require("../models/review.js");
const listings = require("../models/listing.js");

module.exports.createReview = async (req, res, next) => {
    let listing = await listings.findById(req.params.id);
    if (!listing) return next(new (require("../utils/ExpressError"))(404, "Listing not found"));
    let newReview = new Review({ ...req.body.review, author: req.user._id });
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success", "Review added.");
    res.redirect(`/listings/${listing._id}`);
}

module.exports.deleteReview=async (req, res) => {
    let { id, reviewId } = req.params;
    await listings.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review Deleted");
    res.redirect(`/listings/${id}`);
}


