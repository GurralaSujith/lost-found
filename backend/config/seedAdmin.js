const bcrypt = require('bcryptjs');

/**
 * Ensures admin@123 account exists in lost_found_admin_db.admins
 * and normal users have a valid passwordHash in lost_found_users_db.users.
 */
async function ensureAdminAndDemoUsers(adminDb, usersDb) {
  try {
    const adminCol = adminDb.collection('admins');
    const userCol = usersDb.collection('users');

    // 1. Check if admin@123 already exists
    const existingAdmin = await adminCol.findOne({
      $or: [
        { username: 'admin@123' },
        { email: 'admin@123' }
      ]
    });

    const adminPasswordHash = await bcrypt.hash('admin@1025', 10);

    if (!existingAdmin) {
      // Check if ADM0001 is available or already used
      const adm1 = await adminCol.findOne({ _id: 'ADM0001' });
      if (adm1) {
        // Update ADM0001 to have username admin@123 and the required passwordHash
        await adminCol.updateOne(
          { _id: 'ADM0001' },
          {
            $set: {
              username: 'admin@123',
              passwordHash: adminPasswordHash,
              role: 'admin',
              status: 'active',
              isActive: true,
              updatedAt: new Date()
            }
          }
        );
        console.log('[Auth Seed] Updated ADM0001 with username admin@123 and hashed password.');
      } else {
        await adminCol.insertOne({
          _id: 'ADM0001',
          username: 'admin@123',
          email: 'admin@123',
          passwordHash: adminPasswordHash,
          name: 'RECLAIM Administrator',
          role: 'admin',
          status: 'active',
          isActive: true,
          department: 'Campus Security & Recovery Hub',
          permissions: ['users', 'items', 'claims', 'matches', 'audit_logs'],
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log('[Auth Seed] Created new admin account admin@123 (ADM0001).');
      }
    } else if (!existingAdmin.passwordHash) {
      await adminCol.updateOne(
        { _id: existingAdmin._id },
        {
          $set: {
            passwordHash: adminPasswordHash,
            role: 'admin',
            status: 'active',
            isActive: true,
            updatedAt: new Date()
          }
        }
      );
      console.log('[Auth Seed] Set passwordHash on existing admin@123.');
    }

    // 2. Ensure normal users in lost_found_users_db have passwordHash for demo testing
    // Default password for pre-existing seed users: user@1025
    const defaultUserHash = await bcrypt.hash('user@1025', 10);
    const usersWithoutPassword = await userCol.countDocuments({
      passwordHash: { $exists: false }
    });

    if (usersWithoutPassword > 0) {
      await userCol.updateMany(
        { passwordHash: { $exists: false } },
        {
          $set: {
            passwordHash: defaultUserHash,
            role: 'user',
            status: 'active',
            isActive: true,
            updatedAt: new Date()
          }
        }
      );
      console.log(`[Auth Seed] Initialized passwordHash for ${usersWithoutPassword} users (default: user@1025).`);
    }

    // Also ensure example user "sujith@example.com" exists if not already present
    const demoUser = await userCol.findOne({
      $or: [
        { email: 'sujith@example.com' },
        { email: 'user1@lostfind.in' }
      ]
    });
    if (!demoUser) {
      await userCol.insertOne({
        _id: 'USR0001',
        name: 'Sujith Gurrala',
        email: 'sujith@example.com',
        passwordHash: defaultUserHash,
        phone: '9876543210',
        department: 'CSE',
        studentId: 'AU2025CSE001',
        role: 'user',
        status: 'active',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('[Auth Seed] Created demo user sujith@example.com (USR0001).');
    }
  } catch (err) {
    console.error('[Auth Seed Error]:', err.message);
  }
}

module.exports = { ensureAdminAndDemoUsers };
