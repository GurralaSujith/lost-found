const dns = require('dns');
// Set standard DNS servers to avoid Windows Node.js querySrv ECONNREFUSED with MongoDB Atlas
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  console.warn('Could not set custom DNS servers:', e.message);
}

const mongoose = require('mongoose');
const { ensureAdminAndDemoUsers } = require('./seedAdmin');

// Explicit database handles
const DB_NAMES = {
  USERS: 'lost_found_users_db',
  ITEMS: 'lost_found_items_db',
  CLAIMS: 'lost_found_claims_db',
  MATCHING: 'lost_found_matching_db',
  ADMIN: 'lost_found_admin_db',
};

const getDb = (dbName) => {
  return mongoose.connection.useDb(dbName, { useCache: true });
};

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`[MongoDB Connected] Host: ${conn.connection.host}`);
    console.log(`[Multi-DB Active] 5 Databases Connected: ${Object.values(DB_NAMES).join(', ')}`);

    // Run seed/verification for admin@123 and demo user passwords
    await ensureAdminAndDemoUsers(getDb(DB_NAMES.ADMIN), getDb(DB_NAMES.USERS));

    return conn;
  } catch (error) {
    console.error(`[MongoDB Connection Error] ${error.message}`);
    process.exit(1);
  }
};

// Export as callable function AND named exports for models
connectDB.connectDB = connectDB;
connectDB.DB_NAMES = DB_NAMES;
connectDB.getDb = getDb;
Object.defineProperty(connectDB, 'usersDb', { get: () => getDb(DB_NAMES.USERS) });
Object.defineProperty(connectDB, 'itemsDb', { get: () => getDb(DB_NAMES.ITEMS) });
Object.defineProperty(connectDB, 'claimsDb', { get: () => getDb(DB_NAMES.CLAIMS) });
Object.defineProperty(connectDB, 'matchingDb', { get: () => getDb(DB_NAMES.MATCHING) });
Object.defineProperty(connectDB, 'adminDb', { get: () => getDb(DB_NAMES.ADMIN) });

module.exports = connectDB;
