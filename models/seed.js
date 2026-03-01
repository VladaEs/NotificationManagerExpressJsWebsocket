const mongoose = require('mongoose');
const Company = require('./company');

async function seed() {
  await mongoose.connect('mongodb://127.0.0.1:27017/uni');

  await Company.insertMany([
    {
      name: "TechNova",
      api_key: "tech_12345"
    },
    {
      name: "SkyBridge Solutions",
      api_key: "sky_67890"
    },
    {
      name: "GreenField Corp",
      api_key: "green_54321"
    }
  ]);

  console.log('Test companies created');
  process.exit();
}

seed();