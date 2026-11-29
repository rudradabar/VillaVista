const listings = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const ExpressError = require("../utils/ExpressError.js");

const geocodingClient = process.env.MAP_TOKEN
  ? mbxGeocoding({ accessToken: process.env.MAP_TOKEN })
  : null;

function imageFromUpload(file) {
  if (!file) return null;

  const remoteUrl = [
    file.path,
    file.secure_url,
    file.url,
    file.cloudinary?.secure_url,
    file.cloudinary?.url,
  ].find((value) => typeof value === "string" && /^https?:\/\//i.test(value.trim()));

  const filename = [
    file.filename,
    file.public_id,
    file.cloudinary?.public_id,
  ].find((value) => typeof value === "string" && value.trim() && value !== "undefined");

  if (remoteUrl) return { url: remoteUrl, filename: filename || "" };

  const localPath = typeof file.path === "string" && !/^https?:\/\//i.test(file.path)
    ? file.path.split(/[\\/]/).pop()
    : "";
  const localFilename = filename || localPath;

  if (!localFilename || localFilename === "undefined") return null;
  return { url: `/uploads/${encodeURIComponent(localFilename)}`, filename: localFilename };
}

module.exports.index = async (req, res) => {
  const allListing = await listings.find({}).sort({ _id: -1 });
  res.render("listings/index.ejs", { allListing });
};

module.exports.rendernewForm = (req, res) => res.render("listings/form.ejs");

module.exports.showsallListings = async (req, res, next) => {
  const listing = await listings.findById(req.params.id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) return next(new ExpressError(404, "Listing not found"));
  res.render("listings/show.ejs", { listing });
};

module.exports.rendereditForm = async (req, res, next) => {
  const listing = await listings.findById(req.params.id);
  if (!listing) return next(new ExpressError(404, "Listing not found"));
  const originalImageUrl = listing.image?.url || "/images/listing-placeholder.svg";
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res, next) => {
  const listing = await listings.findById(req.params.id);
  if (!listing) return next(new ExpressError(404, "Listing not found"));

  Object.assign(listing, req.body.listing);

  if (geocodingClient) {
    try {
      const query = [listing.location, listing.country].filter(Boolean).join(", ");
      const response = await geocodingClient.forwardGeocode({ query, limit: 1 }).send();
      const geometry = response.body.features?.[0]?.geometry;
      if (geometry) listing.geometry = geometry;
    } catch (error) {
      console.warn("Map location lookup failed; kept the previous map pin.");
    }
  }

  const image = imageFromUpload(req.file);
  if (req.file && !image) {
    return next(new ExpressError(400, "The photo upload did not return a usable image. Please try again."));
  }
  if (image) listing.image = image;

  await listing.save();
  req.flash("success", "Listing updated successfully.");
  res.redirect(`/listings/${listing._id}`);
};

module.exports.destroyListing = async (req, res, next) => {
  const listing = await listings.findByIdAndDelete(req.params.id);
  if (!listing) return next(new ExpressError(404, "Listing not found"));
  req.flash("success", "Listing deleted.");
  res.redirect("/listings");
};

module.exports.createListing = async (req, res, next) => {
  const image = imageFromUpload(req.file);
  if (!image) return next(new ExpressError(400, "Please choose a listing photo."));

  let geometry = { type: "Point", coordinates: [0, 0] };
  if (geocodingClient) {
    try {
      const response = await geocodingClient.forwardGeocode({ query: req.body.listing.location, limit: 1 }).send();
      geometry = response.body.features?.[0]?.geometry || geometry;
    } catch (error) {
      console.warn("Map location lookup failed; saved the listing without a map pin.");
    }
  }

  const listing = new listings({
    ...req.body.listing,
    owner: req.user._id,
    image,
    geometry,
  });
  await listing.save();
  req.flash("success", "Your listing is live.");
  res.redirect(`/listings/${listing._id}`);
};
