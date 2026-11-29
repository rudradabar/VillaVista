const express = require("express");
const router = express.Router();
const listings = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing, ensureValidObjectId } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");
let listtingController = require("../controller/listing.js");
const multer  = require('multer');
const {storage}=require("../cloudConfig.js");
const bookingController = require("../controller/booking.js");
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (!file.mimetype.startsWith("image/")) return callback(new Error("Please upload an image file."));
        callback(null, true);
    },
});

router.route("/")
    .get(wrapAsync(listtingController.index))
    .post(isLoggedIn,upload.single('listing[image]'),validateListing, wrapAsync(listtingController.createListing));
    //new route
router.get("/new", isLoggedIn, wrapAsync(listtingController.rendernewForm));

router.param("id", (req, res, next, id) => ensureValidObjectId("id")(req, res, next));

router.route("/:id")
    .get(wrapAsync(listtingController.showsallListings))
    .put(isLoggedIn, wrapAsync(isOwner), upload.single('listing[image]'), validateListing, wrapAsync(listtingController.updateListing))
    .delete(isLoggedIn, wrapAsync(isOwner), wrapAsync(listtingController.destroyListing))




router.get("/:id/edit", isLoggedIn, wrapAsync(isOwner), wrapAsync(listtingController.rendereditForm));
router.post("/:id/bookings", isLoggedIn, wrapAsync(bookingController.create));


module.exports = router;

 





