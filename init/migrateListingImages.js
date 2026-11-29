require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const { data: sampleListings } = require("./data.js");

async function migrateListingImages() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/wanderlust");
  const sampleByTitle = new Map(sampleListings.map((listing) => [listing.title, listing.image]));
  const legacyListings = await Listing.find({ image: { $type: "string" } }).select("title image");
  let migrated = 0;
  let skipped = 0;

  for (const listing of legacyListings) {
    const image = sampleByTitle.get(listing.title);
    if (!image?.url) {
      skipped += 1;
      continue;
    }
    await Listing.collection.updateOne(
      { _id: listing._id, image: listing.image },
      { $set: { legacyImageUrl: listing.image, image } }
    );
    migrated += 1;
  }
  console.log(`Updated ${migrated} legacy listing photos; skipped ${skipped} unmatched records. Old URLs were retained.`);
}

migrateListingImages()
  .catch((error) => {
    console.error("Could not migrate listing photos:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
