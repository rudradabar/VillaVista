const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const listings = require("../models/listing.js");

router.get("/category/:category", wrapAsync(async (req, res) => {
  const category = req.params.category;
  const alisting = await listings.find({ category: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
  res.render("listings/category.ejs", { category, alisting });
}));

module.exports = router;
