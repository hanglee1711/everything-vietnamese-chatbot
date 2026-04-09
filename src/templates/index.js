'use strict';

const ecommerce = require('./ecommerce');
const restaurant = require('./restaurant');
const customerSupport = require('./customer-support');
const banking = require('./banking');
const healthcare = require('./healthcare');
const education = require('./education');

module.exports = {
  ecommerce,
  restaurant,
  customerSupport,
  banking,
  healthcare,
  education,
};
