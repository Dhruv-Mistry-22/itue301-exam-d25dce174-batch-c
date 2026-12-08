const bcrypt = require('bcryptjs');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

function publicCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role
  };
}

router.post('/register', asyncHandler(async (req, res) => {
  const Customer = mongoose.model('Customer');
  const { name, email, password, phone } = req.body || {};
  const validEmail = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  if (typeof name !== 'string' || !name.trim()
    || !validEmail
    || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'A name, valid email, and password of at least 6 characters are required.'
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: passwordHash,
    phone: typeof phone === 'string' ? phone.trim() : undefined,
    role: 'customer'
  });

  return res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: publicCustomer(customer)
  });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const Customer = mongoose.model('Customer');
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'email and password are required.' });
  }

  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  const passwordMatches = customer && await bcrypt.compare(password || '', customer.password);

  if (!passwordMatches) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return res.json({
    success: true,
    data: {
      customer: publicCustomer(customer),
      token,
      role: customer.role
    }
  });
}));

module.exports = router;
