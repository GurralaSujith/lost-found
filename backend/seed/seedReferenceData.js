require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Location = require('../models/Location');

const DEFAULT_CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: 'Laptop', description: 'Laptops, phones, tablets, chargers, and accessories', priority: 1 },
  { name: 'Bags & Wallets', slug: 'bags-wallets', icon: 'Briefcase', description: 'Backpacks, purses, totes, wallets, and cardholders', priority: 2 },
  { name: 'Keys & Access Cards', slug: 'keys-access', icon: 'Key', description: 'Dorm keys, car keys, lanyards, and fob controllers', priority: 3 },
  { name: 'Books & Stationery', slug: 'books-stationery', icon: 'BookOpen', description: 'Textbooks, notebooks, calculators, and binders', priority: 4 },
  { name: 'Personal Accessories', slug: 'accessories', icon: 'Watch', description: 'Watches, glasses, jewelry, and sunglasses', priority: 5 },
  { name: 'Clothing & Gear', slug: 'clothing-gear', icon: 'Shirt', description: 'Jackets, sports equipment, umbrellas, and water bottles', priority: 6 },
  { name: 'Student IDs & Documents', slug: 'ids-documents', icon: 'CreditCard', description: 'Campus ID cards, driver licenses, and passports', priority: 7 }
];

const DEFAULT_LOCATIONS = [
  { name: 'Central University Library', building: 'William Rainey Memorial Library', floor: '3rd Floor Quiet Study', description: 'Main reading hall & tech checkouts' },
  { name: 'Science & Engineering Complex', building: 'Maxwell Science Center', floor: '1st Floor Atrium / Lab 102', description: 'Near the physics auditorium' },
  { name: 'Student Union Hub', building: 'Campus Center', floor: 'Ground Floor Dining Hall', description: 'Food court and central lounge booths' },
  { name: 'Athletic Center & Gym', building: 'Recreation Facility', floor: 'Locker Area & Court 2', description: 'Gymnasium and fitness tracking desk' },
  { name: 'North Quad Law Commons', building: 'Sterling Law Hall', floor: '2nd Floor Seminar Wing', description: 'Quiet seminar rooms and lawn benches' },
  { name: 'University Health Clinic', building: 'Well-being Pavilion', floor: 'Waiting Lobby', description: 'First floor intake area' }
];

const seedReferenceData = async () => {
  try {
    await connectDB();
    console.log('[Seed Meta] Upserting reference categories and campus locations...');

    let categoryUpserts = 0;
    for (const cat of DEFAULT_CATEGORIES) {
      const existing = await Category.findOne({ $or: [{ slug: cat.slug }, { name: cat.name }] });
      if (!existing) {
        await Category.create(cat);
        categoryUpserts++;
      }
    }

    let locationUpserts = 0;
    for (const loc of DEFAULT_LOCATIONS) {
      const existing = await Location.findOne({ name: loc.name });
      if (!existing) {
        await Location.create(loc);
        locationUpserts++;
      }
    }

    console.log(`[Seed Meta] Complete. Added ${categoryUpserts} categories, ${locationUpserts} locations.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Meta Error]', error);
    process.exit(1);
  }
};

seedReferenceData();
