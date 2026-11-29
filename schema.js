const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().min(3).max(100).required(),
    description: Joi.string().trim().min(10).max(5000).required(),
    location: Joi.string().trim().min(2).max(150).required(),
    price: Joi.number().integer().min(1).max(10000000).required(),
    country: Joi.string().trim().min(2).max(100).required(),
    category: Joi.string().trim().allow("", null).max(80),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    Comment: Joi.string().trim().min(2).max(2000).required(),
  }).required(),
});
