const test = require('node:test');
const assert = require('node:assert/strict');
const calculateCharge = require('../utils/parcelPricing');

test('calculates standard parcel charge from the required base and weight rates', () => {
  assert.equal(calculateCharge(1, 'standard'), 70);
});

test('applies the express multiplier and rounds to the nearest rupee', () => {
  assert.equal(calculateCharge(1, 'express'), 105);
  assert.equal(calculateCharge(0.1, 'express'), 78);
});
