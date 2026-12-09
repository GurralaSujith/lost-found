const bcrypt = require('bcryptjs');

async function seedAdminIfMissing(adminDb) {
  const username = process.env.DEMO_ADMIN_USERNAME?.trim();
  const password = process.env.DEMO_ADMIN_PASSWORD;

  if (!username && !password) {
    return false;
  }
  if (!username || !password) {
    throw new Error('Set both DEMO_ADMIN_USERNAME and DEMO_ADMIN_PASSWORD to seed a demo admin');
  }

  const admins = adminDb.collection('admins');
  const existingAdmin = await admins.findOne({
    $or: [{ username }, { email: username }]
  });
  if (existingAdmin) {
    return false;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date();
  await admins.insertOne({
    _id: `ADM${Date.now()}${Math.floor(Math.random() * 1000)}`,
    username,
    email: username,
    passwordHash,
    name: 'RECLAIM Demo Administrator',
    role: 'admin',
    department: 'Campus Security & Recovery Hub',
    permissions: ['users', 'items', 'claims', 'matches', 'audit_logs'],
    status: 'active',
    isActive: true,
    createdAt: now,
    updatedAt: now
  });

  return true;
}

module.exports = { seedAdminIfMissing };
