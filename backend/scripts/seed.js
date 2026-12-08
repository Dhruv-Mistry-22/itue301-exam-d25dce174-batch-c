require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

const hubs = [
  { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Central', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara Central', city: 'Vadodara', pincode: '390001', isOperational: true }
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be set in backend/.env before seeding.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  for (const hub of hubs) {
    await Hub.updateOne(
      { name: hub.name, city: hub.city },
      { $setOnInsert: hub },
      { upsert: true, runValidators: true }
    );
  }

  if (process.env.AGENT_EMAIL || process.env.AGENT_PASSWORD) {
    if (!process.env.AGENT_EMAIL || !process.env.AGENT_PASSWORD || process.env.AGENT_PASSWORD.length < 12) {
      throw new Error('Set both AGENT_EMAIL and an AGENT_PASSWORD of at least 12 characters.');
    }

    const email = process.env.AGENT_EMAIL.trim().toLowerCase();
    const existingAgent = await Customer.findOne({ email });
    if (existingAgent && existingAgent.role !== 'agent') {
      throw new Error('AGENT_EMAIL belongs to a non-agent account; choose a different email.');
    }
    if (!existingAgent) {
      await Customer.create({
        name: 'SwiftParcel Agent',
        email,
        password: await bcrypt.hash(process.env.AGENT_PASSWORD, 10),
        role: 'agent'
      });
      console.log(`Created agent account for ${email}.`);
    } else {
      console.log(`Agent account ${email} already exists; no changes made.`);
    }
  }

  console.log(`Seeded ${hubs.length} courier hubs.`);
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
