const test = require("node:test");
const assert = require("node:assert/strict");
const { listingSchema, reviewSchema } = require("../schema.js");
const { ensureValidObjectId } = require("../middleware.js");

test("listing validation accepts a complete listing and rejects invalid price/title", () => {
  const valid = {
    listing: {
      title: "Coastal Villa",
      description: "A comfortable home close to the beach.",
      location: "Goa",
      price: 1200,
      country: "India",
      category: "Beach",
    },
  };
  assert.equal(listingSchema.validate(valid).error, undefined);
  assert.ok(listingSchema.validate({ listing: { ...valid.listing, price: -1 } }).error);
  assert.ok(listingSchema.validate({ listing: { ...valid.listing, title: "x" } }).error);
});

test("review validation accepts a valid review and rejects an out-of-range rating", () => {
  assert.equal(reviewSchema.validate({ review: { rating: 5, Comment: "Wonderful stay" } }).error, undefined);
  assert.ok(reviewSchema.validate({ review: { rating: 6, Comment: "Wonderful stay" } }).error);
});

test("object ID middleware allows valid IDs and returns 404 for malformed IDs", () => {
  const check = ensureValidObjectId("id");
  let passed = false;
  check({ params: { id: "507f1f77bcf86cd799439011" } }, {}, (error) => {
    assert.equal(error, undefined);
    passed = true;
  });
  assert.equal(passed, true);

  let error;
  check({ params: { id: "not-an-object-id" } }, {}, (nextError) => { error = nextError; });
  assert.equal(error.statusCode, 404);
});
