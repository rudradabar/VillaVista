require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const { data } = require("./data.js");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/wanderlust");
  const existingCount = await Listing.countDocuments();
  if (existingCount) {
    console.log(`Seed skipped: database already has ${existingCount} listings. No data was deleted.`);
    return;
  }
  await Listing.insertMany(data.map((listing) => ({
    ...listing,
    geometry: { type: "Point", coordinates: [0, 0] },
  })));
  console.log(`Added ${data.length} sample listings.`);
}

seed().catch((error) => {
  console.error("Could not seed sample listings:", error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
