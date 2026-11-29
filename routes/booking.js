const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, ensureValidObjectId } = require("../middleware.js");
const bookingController = require("../controller/booking.js");

router.get("/", isLoggedIn, wrapAsync(bookingController.index));
router.param("bookingId", (req, res, next, id) => ensureValidObjectId("bookingId")(req, res, next));
router.get("/:bookingId", isLoggedIn, wrapAsync(bookingController.show));
router.post("/:bookingId/cancel", isLoggedIn, wrapAsync(bookingController.cancel));

module.exports = router;
