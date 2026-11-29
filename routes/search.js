const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const listings = require("../models/listing.js");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.post("/", wrapAsync(async (req, res) => {
  const query = String(req.body.search || "").trim().slice(0, 100);
  const results = query
    ? await listings.find({ $or: ["title", "description", "location", "country", "category"].map((field) => ({ [field]: new RegExp(escapeRegex(query), "i") })) })
    : [];
  res.render("listings/search.ejs", { results, query });
}));

module.exports = router;
