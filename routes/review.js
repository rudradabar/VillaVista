const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isReviewAuthor, validateReview, ensureValidObjectId } = require("../middleware.js");
let ReviewController = require("../controller/reviews.js");

router.use((req, res, next) => ensureValidObjectId("id")(req, res, next));

//For Review Model
//create review / Post route
router.post("/reviews", isLoggedIn, validateReview, wrapAsync(ReviewController.createReview));
//delete review route
router.delete("/reviews/:reviewId", isLoggedIn, wrapAsync(isReviewAuthor), wrapAsync(ReviewController.deleteReview));
 
module.exports = router;

