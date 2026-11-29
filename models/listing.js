
const mongoose = require("mongoose");
const { Schema } = mongoose;

const Review = require("./review.js");



const listingSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        image: {
            url: String,
            filename: String,
        },
        price: {
            type: Number,
            required: true,
        },
        location: {
            type: String,
            required: true,
        },
        country: {
            type: String,
            required: true,
            trim: true,
        },
        reviews: [
            {
                type: Schema.Types.ObjectId,
                ref: "Review",
            },
        ],
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        geometry: {
            type: {
                type: String, // Don't do `{ location: { type: String } }`
                enum: ['Point'], // 'location.type' must be 'Point'
                required: true,
                default: "Point",
            },
            coordinates: {
                type: [Number],
                required: true,
                default: [0, 0],
            }
        },
        category: {
            type : String,
            

        },

    }
);

listingSchema.post("findOneAndDelete", async (listing) => {

    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }


})

const listing = mongoose.model("listing", listingSchema);

module.exports = listing;

