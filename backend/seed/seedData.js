require('dotenv').config({ path: __dirname + '/../.env' });
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Location = require('../models/Location');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Match = require('../models/Match');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('[Seed] Checking existing database records...');

    const itemCount = await Item.countDocuments();
    if (itemCount > 0) {
      console.log(`[Seed] Database already has ${itemCount} items. Skipping initial seed.`);
      process.exit(0);
    }

    console.log('[Seed] Database is clean or empty. Seeding realistic campus recovery data...');

    // 1. Users
    const users = await User.insertMany([
      {
        name: 'Sujith Gurrala',
        email: 'sujith.gurrala@campus.edu',
        role: 'student',
        studentId: 'STU-2024-8841',
        department: 'Computer Science & Engineering',
        phone: '+1 (555) 349-8120',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Elena Rostova',
        email: 'elena.r@campus.edu',
        role: 'student',
        studentId: 'STU-2023-4192',
        department: 'Biomedical Sciences',
        phone: '+1 (555) 782-9901',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Marcus Vance',
        email: 'm.vance@campus.edu',
        role: 'faculty',
        studentId: 'FAC-1049',
        department: 'Physics & Astronomy',
        phone: '+1 (555) 219-4482',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Aisha Al-Mansoor',
        email: 'aisha.m@campus.edu',
        role: 'admin',
        studentId: 'ADM-0012',
        department: 'Campus Security & Recovery Hub',
        phone: '+1 (555) 441-2099',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80'
      }
    ]);

    // 2. Categories
    const categories = await Category.insertMany([
      { name: 'Electronics', slug: 'electronics', icon: 'Laptop', description: 'Laptops, phones, tablets, chargers, and accessories' },
      { name: 'Bags & Wallets', slug: 'bags-wallets', icon: 'Briefcase', description: 'Backpacks, purses, totes, wallets, and cardholders' },
      { name: 'Keys & Access Cards', slug: 'keys-access', icon: 'Key', description: 'Dorm keys, car keys, lanyards, and fob controllers' },
      { name: 'Books & Stationery', slug: 'books-stationery', icon: 'BookOpen', description: 'Textbooks, notebooks, calculators, and binders' },
      { name: 'Personal Accessories', slug: 'accessories', icon: 'Watch', description: 'Watches, glasses, jewelry, and sunglasses' },
      { name: 'Clothing & Gear', slug: 'clothing-gear', icon: 'Shirt', description: 'Jackets, sports equipment, umbrellas, and water bottles' },
      { name: 'Student IDs & Documents', slug: 'ids-documents', icon: 'CreditCard', description: 'Campus ID cards, driver licenses, and passports' }
    ]);

    // 3. Locations
    const locations = await Location.insertMany([
      { name: 'Central University Library', building: 'William Rainey Memorial Library', floor: '3rd Floor Quiet Study', description: 'Main reading hall & tech checkouts' },
      { name: 'Science & Engineering Complex', building: 'Maxwell Science Center', floor: '1st Floor Atrium / Lab 102', description: 'Near the physics auditorium' },
      { name: 'Student Union Hub', building: 'Campus Center', floor: 'Ground Floor Dining Hall', description: 'Food court and central lounge booths' },
      { name: 'Athletic Center & Gym', building: 'Recreation Facility', floor: 'Locker Area & Court 2', description: 'Gymnasium and fitness tracking desk' },
      { name: 'North Quad Law Commons', building: 'Sterling Law Hall', floor: '2nd Floor Seminar Wing', description: 'Quiet seminar rooms and lawn benches' },
      { name: 'University Health Clinic', building: 'Well-being Pavilion', floor: 'Waiting Lobby', description: 'First floor intake area' }
    ]);

    // 4. Items (Real items matching prompt specs)
    const items = await Item.insertMany([
      {
        type: 'lost',
        title: 'Dell XPS 15 9520 Laptop',
        description: 'Matte black Dell XPS 15 with carbon fiber interior. Has a small GitHub Octocat sticker and a National Parks sticker on top lid. Left near window cubicle.',
        categoryId: categories[0]._id,
        locationId: locations[0]._id,
        reportedBy: users[0]._id,
        status: 'active',
        color: 'Black / Carbon Fiber',
        brand: 'Dell',
        dateReported: new Date(Date.now() - 3600000 * 14),
        tags: ['laptop', 'dell', 'stickers', 'electronics', 'work'],
        imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 1650,
        contactEmail: 'sujith.gurrala@campus.edu',
        contactPhone: '+1 (555) 349-8120'
      },
      {
        type: 'found',
        title: 'Dell XPS Laptop with Protective Sleeve',
        description: 'Turned in to 3rd floor library circulation desk by cleaning staff. Black aluminum Dell laptop in grey felt sleeve with charger included.',
        categoryId: categories[0]._id,
        locationId: locations[0]._id,
        reportedBy: users[3]._id,
        status: 'matched',
        color: 'Black',
        brand: 'Dell',
        dateReported: new Date(Date.now() - 3600000 * 8),
        tags: ['dell', 'laptop', 'grey sleeve', 'charger', 'library'],
        imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 1600,
        contactEmail: 'recovery@campus.edu'
      },
      {
        type: 'lost',
        title: 'Apple AirPods Pro (2nd Gen)',
        description: 'White MagSafe charging case in a clear silicone case with a tiny green carabiner. One bud might have 40% battery left. Lost during lab session.',
        categoryId: categories[0]._id,
        locationId: locations[1]._id,
        reportedBy: users[1]._id,
        status: 'active',
        color: 'White',
        brand: 'Apple',
        dateReported: new Date(Date.now() - 3600000 * 28),
        tags: ['airpods', 'apple', 'headphones', 'audio', 'earbuds'],
        imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 249,
        contactEmail: 'elena.r@campus.edu'
      },
      {
        type: 'found',
        title: 'AirPods Charging Case (Found)',
        description: 'Found under bench seat in Science Complex Atrium right outside lecture hall B. Has a small clip attached.',
        categoryId: categories[0]._id,
        locationId: locations[1]._id,
        reportedBy: users[2]._id,
        status: 'active',
        color: 'White',
        brand: 'Apple',
        dateReported: new Date(Date.now() - 3600000 * 18),
        tags: ['airpods', 'earphones', 'white', 'science complex'],
        imageUrl: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 200,
        contactEmail: 'm.vance@campus.edu'
      },
      {
        type: 'lost',
        title: 'Brown Fossil Leather Bifold Wallet',
        description: 'Dark cognac brown leather wallet containing university student ID (Sujith Gurrala), metro transit card, and driving license. Reward offered.',
        categoryId: categories[1]._id,
        locationId: locations[2]._id,
        reportedBy: users[0]._id,
        status: 'claimed',
        color: 'Brown',
        brand: 'Fossil',
        dateReported: new Date(Date.now() - 3600000 * 48),
        tags: ['wallet', 'leather', 'id cards', 'personal'],
        imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 85,
        contactEmail: 'sujith.gurrala@campus.edu'
      },
      {
        type: 'found',
        title: 'Fossil Leather Wallet (Secured at Front Desk)',
        description: 'Handed over by cafeteria staff after lunchtime rush. Contains ID card and commuter card. Safe inside security lockbox.',
        categoryId: categories[1]._id,
        locationId: locations[2]._id,
        reportedBy: users[3]._id,
        status: 'claimed',
        color: 'Brown',
        brand: 'Fossil',
        dateReported: new Date(Date.now() - 3600000 * 40),
        tags: ['wallet', 'leather', 'brown', 'student center'],
        imageUrl: 'https://images.unsplash.com/photo-1554412933-514a83d2f3c8?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 85,
        contactEmail: 'recovery@campus.edu'
      },
      {
        type: 'found',
        title: 'Subaru Key Fob with Braided Lanyard',
        description: 'Silver electronic car key fob with 3 keys and a navy blue braided cord. Found in the recreation center main gym bleachers.',
        categoryId: categories[2]._id,
        locationId: locations[3]._id,
        reportedBy: users[2]._id,
        status: 'active',
        color: 'Silver & Navy',
        brand: 'Subaru',
        dateReported: new Date(Date.now() - 3600000 * 72),
        tags: ['keys', 'car key', 'subaru', 'gym', 'lanyard'],
        imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 220,
        contactEmail: 'm.vance@campus.edu'
      },
      {
        type: 'lost',
        title: 'Sony WH-1000XM4 Wireless Headphones',
        description: 'Matte black over-ear headphones with copper accents. Left inside the North Quad Law seminar room 204 on desk 4.',
        categoryId: categories[0]._id,
        locationId: locations[4]._id,
        reportedBy: users[1]._id,
        status: 'active',
        color: 'Matte Black',
        brand: 'Sony',
        dateReported: new Date(Date.now() - 3600000 * 32),
        tags: ['sony', 'audio', 'bluetooth', 'headphones'],
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 348,
        contactEmail: 'elena.r@campus.edu'
      },
      {
        type: 'found',
        title: 'The North Face Borealis Backpack',
        description: 'Dark heather grey backpack with turquoise bungees. Contains chemistry notebook and insulated tumbler. Safe at lost & found counter.',
        categoryId: categories[1]._id,
        locationId: locations[0]._id,
        reportedBy: users[3]._id,
        status: 'returned',
        color: 'Grey / Turquoise',
        brand: 'The North Face',
        dateReported: new Date(Date.now() - 3600000 * 120),
        tags: ['backpack', 'north face', 'bag', 'notebooks'],
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 110,
        contactEmail: 'recovery@campus.edu',
        resolutionDate: new Date(Date.now() - 3600000 * 24)
      },
      {
        type: 'lost',
        title: 'TI-84 Plus CE Color Graphing Calculator',
        description: 'Rose gold edition graphing calculator with white sliding cover. Has scratch on the battery door on the back.',
        categoryId: categories[3]._id,
        locationId: locations[1]._id,
        reportedBy: users[0]._id,
        status: 'active',
        color: 'Rose Gold',
        brand: 'Texas Instruments',
        dateReported: new Date(Date.now() - 3600000 * 5),
        tags: ['calculator', 'math', 'ti84', 'engineering'],
        imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=900&q=80',
        estimatedValue: 140,
        contactEmail: 'sujith.gurrala@campus.edu'
      }
    ]);

    // 5. Matches (Calculated real pairing)
    await Match.insertMany([
      {
        lostItemId: items[0]._id, // Dell XPS 15 lost
        foundItemId: items[1]._id, // Dell XPS found
        matchScore: 94,
        reasons: [
          'Identical category: Electronics (Laptops)',
          'Exact brand match: Dell XPS Series',
          'Same location zone: Central University Library (3rd Floor)',
          'Reported within 6-hour time window of turnover'
        ],
        status: 'potential'
      },
      {
        lostItemId: items[2]._id, // AirPods lost
        foundItemId: items[3]._id, // AirPods found
        matchScore: 88,
        reasons: [
          'Same category: Personal Electronics & Audio',
          'Exact model match: Apple AirPods Pro',
          'Proximate recovery: Science Complex 1st Floor / Lecture Hall B',
          'Matching visual description: White case with attachment clip'
        ],
        status: 'potential'
      },
      {
        lostItemId: items[4]._id, // Fossil wallet lost
        foundItemId: items[5]._id, // Fossil wallet found
        matchScore: 98,
        reasons: [
          'Exact brand and color match: Brown Fossil Bifold',
          'Same facility: Student Union Hub Dining Area',
          'Matching government ID and student credentials inside'
        ],
        status: 'verified'
      }
    ]);

    // 6. Claims
    await Claim.insertMany([
      {
        itemId: items[5]._id, // Found wallet
        claimantId: users[0]._id, // Sujith
        evidence: 'My student card STU-2024-8841 is in the front card pocket. I also provided a photo of my state driving license with matching address.',
        status: 'approved',
        dateClaimed: new Date(Date.now() - 3600000 * 20),
        reviewNotes: 'ID details verified by Campus Security officer. Claimant provided secondary photo verification.',
        reviewedBy: users[3]._id
      },
      {
        itemId: items[1]._id, // Found Dell
        claimantId: users[0]._id,
        evidence: 'Can provide serial number ending in #994A and unlock desktop with campus NetID account.',
        status: 'under_review',
        dateClaimed: new Date(Date.now() - 3600000 * 4),
        reviewNotes: 'Awaiting student verification at central library security counter.',
        reviewedBy: users[3]._id
      }
    ]);

    // 7. Notifications (Grouped by Today, Yesterday, Earlier)
    await Notification.insertMany([
      {
        userId: users[0]._id,
        title: 'High-Confidence Match Identified (94%)',
        message: 'A Dell XPS laptop matching your reported specifications was handed over to Central Library Circulation Desk.',
        type: 'match',
        link: '/matches',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000 * 2) // Today
      },
      {
        userId: users[0]._id,
        title: 'Claim Status Updated: Approved',
        message: 'Your claim for Brown Fossil Leather Bifold Wallet was approved. You may collect it at the Campus Recovery Hub.',
        type: 'claim',
        link: '/claims',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000 * 6) // Today
      },
      {
        userId: users[0]._id,
        title: 'Item Report Confirmed & Published',
        message: 'Your report for "TI-84 Plus CE Color Graphing Calculator" has been indexed and broadcasted across recovery points.',
        type: 'status_update',
        link: '/items/' + items[9]._id,
        isRead: true,
        createdAt: new Date(Date.now() - 3600000 * 26) // Yesterday
      },
      {
        userId: users[0]._id,
        title: 'Automated Daily Sweep Completed',
        message: 'Campus command center ran automated match verification across 48 new recovery entries.',
        type: 'system',
        link: '/matches',
        isRead: true,
        createdAt: new Date(Date.now() - 3600000 * 80) // Earlier
      }
    ]);

    // 8. Reports
    await Report.insertMany([
      {
        itemId: items[6]._id,
        reportedBy: users[1]._id,
        reason: 'Item location information might have changed as gym staff moved keys to main office.',
        status: 'reviewed',
        notes: 'Updated description to indicate front desk custody.'
      }
    ]);

    // 9. Audit Logs
    await AuditLog.insertMany([
      {
        action: 'CLAIM_APPROVED',
        performedBy: users[3]._id,
        performerName: 'Officer Aisha Al-Mansoor',
        details: 'Approved claim #CLM-4012 for student Sujith Gurrala with verified credentials.',
        targetType: 'Claim',
        targetId: items[5]._id,
        ipAddress: '192.168.10.42',
        createdAt: new Date(Date.now() - 3600000 * 6)
      },
      {
        action: 'MATCH_VERIFIED',
        performedBy: users[3]._id,
        performerName: 'Officer Aisha Al-Mansoor',
        details: 'Verified AI match confidence between item #ITM-902 and #ITM-903.',
        targetType: 'Match',
        targetId: items[0]._id,
        ipAddress: '192.168.10.42',
        createdAt: new Date(Date.now() - 3600000 * 7)
      },
      {
        action: 'ITEM_PUBLISHED',
        performedBy: users[0]._id,
        performerName: 'Sujith Gurrala',
        details: 'Submitted lost item report for Dell XPS 15 9520 Laptop.',
        targetType: 'Item',
        targetId: items[0]._id,
        ipAddress: '172.16.4.19',
        createdAt: new Date(Date.now() - 3600000 * 14)
      }
    ]);

    console.log('[Seed] Database successfully seeded with rich campus recovery data!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]', error);
    process.exit(1);
  }
};

seedDatabase();
