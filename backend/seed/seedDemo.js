require('dotenv').config({ path: __dirname + '/../.env' });
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { seedAdminIfMissing } = require('../config/seedAdmin');
const User = require('../models/User');
const Category = require('../models/Category');
const Location = require('../models/Location');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Match = require('../models/Match');
const calculateSimilarity = require('../utils/matching');

const DEMO_PASSWORD = 'Reclaim@123';

const DEMO_USERS = [
  {
    _id: 'USR1001',
    name: 'Rahul Sharma',
    username: 'rahul_student',
    email: 'user1@lostfind.in',
    studentId: 'STU1001',
    role: 'student',
    department: 'Computer Science & Engineering',
    phone: '+91 98765 43210',
    year: 3
  },
  {
    _id: 'USR1002',
    name: 'Priya Reddy',
    username: 'priya_student',
    email: 'user2@lostfind.in',
    studentId: 'STU1002',
    role: 'student',
    department: 'Electronics & Communication',
    phone: '+91 98765 43211',
    year: 2
  },
  {
    _id: 'USR1003',
    name: 'Arjun Kumar',
    username: 'arjun_student',
    email: 'user3@lostfind.in',
    studentId: 'STU1003',
    role: 'student',
    department: 'Mechanical Engineering',
    phone: '+91 98765 43212',
    year: 4
  },
  {
    _id: 'FAC1001',
    name: 'Dr. Ananya Rao',
    username: 'ananya_faculty',
    email: 'faculty@lostfind.in',
    studentId: 'FAC1001',
    role: 'faculty',
    department: 'Physics & Mathematics',
    phone: '+91 98765 43213'
  }
];

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: 'Laptop', description: 'Laptops, phones, chargers, earbuds, and calculators', priority: 1 },
  { name: 'Documents', slug: 'documents', icon: 'CreditCard', description: 'Student ID cards, library cards, and official papers', priority: 2 },
  { name: 'Accessories', slug: 'accessories', icon: 'Watch', description: 'Watches, glasses, keys, and personal accessories', priority: 3 },
  { name: 'Bags', slug: 'bags', icon: 'Briefcase', description: 'Backpacks, laptop sleeves, totes, and wallets', priority: 4 },
  { name: 'Clothing', slug: 'clothing', icon: 'Shirt', description: 'Jackets, raincoats, umbrellas, and apparel', priority: 5 },
  { name: 'Stationery', slug: 'stationery', icon: 'BookOpen', description: 'Notebooks, textbooks, pens, and study materials', priority: 6 },
  { name: 'Personal Belongings', slug: 'personal-belongings', icon: 'Tag', description: 'Water bottles, wallets, and everyday essentials', priority: 7 },
  { name: 'Sports Equipment', slug: 'sports-equipment', icon: 'Dumbbell', description: 'Sports shoes, fitness gear, and gym items', priority: 8 },
  { name: 'Other', slug: 'other', icon: 'Package', description: 'Miscellaneous campus items', priority: 9 }
];

const LOCATIONS = [
  { name: 'Central Library', building: 'Knowledge Resource Center', floor: '2nd Floor Reading Hall', description: 'Main library study desks and circulation counter' },
  { name: 'Main Cafeteria', building: 'Student Dining Pavilion', floor: 'Ground Floor', description: 'Food court tables and coffee counter' },
  { name: 'Computer Lab', building: 'CS & IT Block', floor: '3rd Floor Lab 302', description: 'Programming and systems lab workstations' },
  { name: 'Block A', building: 'Academic Block A', floor: '1st Floor Corridor', description: 'Lecture halls A101-A110' },
  { name: 'Block B', building: 'Academic Block B', floor: '2nd Floor', description: 'Engineering classrooms and faculty cabins' },
  { name: 'Auditorium', building: 'Main Campus Auditorium', floor: 'Main Hall', description: 'Events, seminars, and cultural auditorium' },
  { name: 'Seminar Hall', building: 'Academic Block C', floor: '1st Floor', description: 'Departmental seminar and presentation hall' },
  { name: 'Sports Ground', building: 'Athletic Complex', floor: 'Outdoor Track & Pavilion', description: 'Main sports field and locker area' },
  { name: 'Mathematics Block', building: 'Science & Humanities Wing', floor: '2nd Floor', description: 'Mathematics lecture rooms and study lounge' },
  { name: 'Main Entrance', building: 'Security Gate 1', floor: 'Ground Level', description: 'Campus main security checkpoint and visitor desk' },
  { name: 'Student Activity Center', building: 'SAC Building', floor: 'Ground & 1st Floor', description: 'Club rooms, indoor games, and student lounge' },
  { name: 'Classroom 204', building: 'Academic Block A', floor: '2nd Floor Room 204', description: 'Second-year lecture classroom' }
];

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const seedDemo = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.MONGODB_URL;
    if (!mongoUri) {
      throw new Error('Missing MongoDB connection string in MONGODB_URI');
    }
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
    console.log('[Seed Demo] Connected; starting idempotent item seeding...');
    const adminCreated = await seedAdminIfMissing(
      mongoose.connection.useDb('lost_found_admin_db', { useCache: true })
    );

    const summary = {
      usersCreated: 0,
      adminsCreated: adminCreated ? 1 : 0,
      categoriesCreated: 0,
      locationsCreated: 0,
      lostItemsCreated: 0,
      foundItemsCreated: 0,
      claimsCreated: 0,
      matchesCreated: 0
    };

    // 1. Upsert Demo Users (never overwrite existing passwordHash)
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const userMap = {};
    for (const u of DEMO_USERS) {
      let existing = await User.findOne({ $or: [{ email: u.email }, { username: u.username }, { studentId: u.studentId }] });
      if (!existing) {
        existing = await User.create({
          ...u,
          passwordHash,
          isVerified: true,
          status: 'active',
          isActive: true
        });
        summary.usersCreated++;
      }
      userMap[u.email] = existing._id;
    }

    // 2. Upsert Categories
    const catMap = {};
    for (const c of CATEGORIES) {
      let existing = await Category.findOne({ $or: [{ slug: c.slug }, { name: c.name }] });
      if (!existing) {
        existing = await Category.create(c);
        summary.categoriesCreated++;
      }
      catMap[c.name] = existing._id;
    }

    // 3. Upsert Campus Locations
    const locMap = {};
    for (const l of LOCATIONS) {
      let existing = await Location.findOne({ name: l.name });
      if (!existing) {
        existing = await Location.create(l);
        summary.locationsCreated++;
      }
      locMap[l.name] = existing._id;
    }

    // 4. 15 Realistic Lost Items + 15 Realistic Found Items (verified HTTP 200 Unsplash URLs)
    const lostItemsData = [
      {
        title: 'Dell Inspiron Laptop',
        description: 'Silver 15.6-inch Dell Inspiron 5520 with a small Linux penguin sticker near the trackpad. Left inside the computer lab after evening coding session.',
        category: 'Electronics',
        location: 'Computer Lab',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Silver',
        brand: 'Dell',
        dateReported: daysAgo(1),
        tags: ['laptop', 'dell', 'inspiron', 'computer lab'],
        imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800',
        estimatedValue: 680
      },
      {
        title: 'Black Leather Wallet',
        description: 'Bifold black leather wallet containing metro card and two debit cards. Misplaced near the Main Cafeteria billing counter.',
        category: 'Personal Belongings',
        location: 'Main Cafeteria',
        reportedBy: userMap['user3@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Fossil',
        dateReported: daysAgo(2),
        tags: ['wallet', 'leather', 'black', 'cards'],
        imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800',
        estimatedValue: 45
      },
      {
        title: 'Student Identity Card',
        description: 'B.Tech CSE Student ID card (STU1001) on a dark green campus lanyard. Dropped near Block A main staircase.',
        category: 'Documents',
        location: 'Block A',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Blue',
        brand: 'Campus ID',
        dateReported: daysAgo(1),
        tags: ['id card', 'student id', 'lanyard', 'documents'],
        imageUrl: 'https://images.unsplash.com/photo-1575908539614-ff89490f4a78?w=800',
        estimatedValue: 15
      },
      {
        title: 'Blue Water Bottle',
        description: 'Insulated 750ml cobalt blue stainless steel water bottle with a matte finish and slight dent near the base.',
        category: 'Personal Belongings',
        location: 'Sports Ground',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Blue',
        brand: 'Milton',
        dateReported: daysAgo(2),
        tags: ['bottle', 'water bottle', 'blue', 'steel'],
        imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800',
        estimatedValue: 20
      },
      {
        title: 'Wireless Earbuds',
        description: 'White wireless earbuds inside a compact charging case with a faint scratch on the hinge. Left on a 2nd-floor Central Library desk.',
        category: 'Electronics',
        location: 'Central Library',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'White',
        brand: 'Apple',
        dateReported: daysAgo(3),
        tags: ['earbuds', 'airpods', 'wireless', 'audio'],
        imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800',
        estimatedValue: 140
      },
      {
        title: 'Casio Scientific Calculator',
        description: 'Casio fx-991EX ClassWiz scientific calculator with black slide-on cover and initials "R.S." written on the back.',
        category: 'Electronics',
        location: 'Mathematics Block',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Casio',
        dateReported: daysAgo(2),
        tags: ['calculator', 'casio', 'scientific', 'exam'],
        imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800',
        estimatedValue: 30
      },
      {
        title: 'Black College Backpack',
        description: 'Black Wildcraft 32L backpack with a laptop sleeve, green keychain on the front zipper, and Data Structures notes inside.',
        category: 'Bags',
        location: 'Classroom 204',
        reportedBy: userMap['user3@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Wildcraft',
        dateReported: daysAgo(4),
        tags: ['backpack', 'bag', 'black', 'wildcraft'],
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
        estimatedValue: 55
      },
      {
        title: 'Silver Wrist Watch',
        description: 'Classic silver analog wristwatch with a stainless steel mesh strap and white dial. Left near the Seminar Hall podium.',
        category: 'Accessories',
        location: 'Seminar Hall',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'Silver',
        brand: 'Titan',
        dateReported: daysAgo(3),
        tags: ['watch', 'silver', 'analog', 'titan'],
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
        estimatedValue: 95
      },
      {
        title: 'Mathematics Notebook',
        description: 'Hardcover A4 spiral notebook for Linear Algebra & Probability with handwritten lecture notes and blue sticky tabs.',
        category: 'Stationery',
        location: 'Mathematics Block',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Brown',
        brand: 'Classmate',
        dateReported: daysAgo(5),
        tags: ['notebook', 'mathematics', 'notes', 'stationery'],
        imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800',
        estimatedValue: 10
      },
      {
        title: 'Android Smartphone',
        description: 'Black OnePlus Nord smartphone in a clear bumper case. Lock screen has a mountain wallpaper.',
        category: 'Electronics',
        location: 'Student Activity Center',
        reportedBy: userMap['user3@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'OnePlus',
        dateReported: daysAgo(1),
        tags: ['phone', 'smartphone', 'android', 'oneplus'],
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
        estimatedValue: 320
      },
      {
        title: 'Laptop Charger',
        description: '65W USB-C HP laptop power adapter with velcro cable tie. Left plugged into a wall outlet in Block B.',
        category: 'Electronics',
        location: 'Block B',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'HP',
        dateReported: daysAgo(2),
        tags: ['charger', 'usb-c', 'hp', 'adapter'],
        imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800',
        estimatedValue: 40
      },
      {
        title: 'Blue Raincoat',
        description: 'Lightweight navy blue hooded raincoat folded inside a small pouch. Left on the back row seat of the Auditorium.',
        category: 'Clothing',
        location: 'Auditorium',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Blue',
        brand: 'Decathlon',
        dateReported: daysAgo(6),
        tags: ['raincoat', 'jacket', 'blue', 'clothing'],
        imageUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800',
        estimatedValue: 35
      },
      {
        title: 'Library Book',
        description: 'Issued library copy of "Introduction to Algorithms (CLRS)" with a yellow bookmark on Chapter 15.',
        category: 'Stationery',
        location: 'Central Library',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'White',
        brand: 'MIT Press',
        dateReported: daysAgo(4),
        tags: ['book', 'library', 'algorithms', 'textbook'],
        imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800',
        estimatedValue: 65
      },
      {
        title: 'Sports Shoes',
        description: 'Pair of red and white Nike running shoes (UK Size 9) left in a drawstring bag near the Sports Ground bench.',
        category: 'Sports Equipment',
        location: 'Sports Ground',
        reportedBy: userMap['user3@lostfind.in'],
        status: 'active',
        color: 'Red',
        brand: 'Nike',
        dateReported: daysAgo(5),
        tags: ['shoes', 'sports', 'nike', 'running'],
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
        estimatedValue: 85
      },
      {
        title: 'USB Flash Drive',
        description: '64GB SanDisk Ultra Dual USB 3.0 flash drive on a silver keyring containing project presentation slides.',
        category: 'Electronics',
        location: 'Computer Lab',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Silver',
        brand: 'SanDisk',
        dateReported: daysAgo(3),
        tags: ['usb', 'pendrive', 'sandisk', 'storage'],
        imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800',
        estimatedValue: 18
      }
    ];

    const foundItemsData = [
      {
        title: 'HP Laptop Charger',
        description: '65W black HP USB-C power adapter found plugged in near seat 14 in Block B lecture room and handed to floor desk.',
        category: 'Electronics',
        location: 'Block B',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'HP',
        dateReported: daysAgo(1),
        tags: ['charger', 'hp', 'usb-c', 'laptop'],
        imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800',
        estimatedValue: 40
      },
      {
        title: 'Red College Backpack',
        description: 'Red and black padded college backpack found unattended at the Student Activity Center lounge.',
        category: 'Bags',
        location: 'Student Activity Center',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Red',
        brand: 'Wildcraft',
        dateReported: daysAgo(2),
        tags: ['backpack', 'red', 'bag'],
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
        estimatedValue: 50
      },
      {
        title: 'Apple Earbuds Case',
        description: 'White Apple AirPods charging case with both earbuds inside, turned in at the Central Library 2nd-floor desk.',
        category: 'Electronics',
        location: 'Central Library',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'White',
        brand: 'Apple',
        dateReported: daysAgo(2),
        tags: ['earbuds', 'apple', 'airpods', 'case'],
        imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800',
        estimatedValue: 140
      },
      {
        title: 'Brown Leather Wallet',
        description: 'Brown leather wallet found under a table in the Main Cafeteria. Turned in to Main Entrance security.',
        category: 'Personal Belongings',
        location: 'Main Cafeteria',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Brown',
        brand: 'Fossil',
        dateReported: daysAgo(1),
        tags: ['wallet', 'leather', 'brown', 'cafeteria'],
        imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800',
        estimatedValue: 45
      },
      {
        title: 'Blue Student ID Card',
        description: 'Campus student ID card with blue lanyard found near the Block A ground floor notice board.',
        category: 'Documents',
        location: 'Block A',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Blue',
        brand: 'Campus ID',
        dateReported: daysAgo(1),
        tags: ['id card', 'student id', 'blue', 'documents'],
        imageUrl: 'https://images.unsplash.com/photo-1575908539614-ff89490f4a78?w=800',
        estimatedValue: 15
      },
      {
        title: 'Black Umbrella',
        description: 'Compact folding black windproof umbrella found beside the Main Entrance umbrella stand.',
        category: 'Clothing',
        location: 'Main Entrance',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Wildcraft',
        dateReported: daysAgo(3),
        tags: ['umbrella', 'black', 'rain'],
        imageUrl: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=800',
        estimatedValue: 18
      },
      {
        title: 'Scientific Calculator',
        description: 'Casio fx-991EX scientific calculator found on a bench in the Mathematics Block.',
        category: 'Electronics',
        location: 'Mathematics Block',
        reportedBy: userMap['user3@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Casio',
        dateReported: daysAgo(1),
        tags: ['calculator', 'casio', 'scientific'],
        imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800',
        estimatedValue: 30
      },
      {
        title: 'Silver Wrist Watch',
        description: 'Silver stainless steel wristwatch found on the washroom counter near the Seminar Hall.',
        category: 'Accessories',
        location: 'Seminar Hall',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Silver',
        brand: 'Titan',
        dateReported: daysAgo(2),
        tags: ['watch', 'silver', 'titan'],
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
        estimatedValue: 95
      },
      {
        title: 'Stainless Steel Water Bottle',
        description: 'Blue insulated stainless steel water bottle left near the Sports Ground bleachers.',
        category: 'Personal Belongings',
        location: 'Sports Ground',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'Blue',
        brand: 'Milton',
        dateReported: daysAgo(1),
        tags: ['water bottle', 'steel', 'blue'],
        imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800',
        estimatedValue: 20
      },
      {
        title: 'Spiral Notebook',
        description: 'Spiral-bound engineering mathematics notebook found in Classroom 204 after the morning lecture.',
        category: 'Stationery',
        location: 'Classroom 204',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'Brown',
        brand: 'Classmate',
        dateReported: daysAgo(2),
        tags: ['notebook', 'spiral', 'notes'],
        imageUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800',
        estimatedValue: 10
      },
      {
        title: 'Wireless Mouse',
        description: 'Matte black Logitech M331 silent wireless mouse left beside workstation #12 in Computer Lab.',
        category: 'Electronics',
        location: 'Computer Lab',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Logitech',
        dateReported: daysAgo(3),
        tags: ['mouse', 'wireless', 'logitech', 'computer lab'],
        imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800',
        estimatedValue: 25
      },
      {
        title: 'Grey Laptop Sleeve',
        description: '15-inch grey padded laptop sleeve found in the Auditorium front aisle.',
        category: 'Bags',
        location: 'Auditorium',
        reportedBy: userMap['user3@lostfind.in'],
        status: 'active',
        color: 'Grey',
        brand: 'Dell',
        dateReported: daysAgo(2),
        tags: ['sleeve', 'laptop', 'grey', 'bag'],
        imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800',
        estimatedValue: 28
      },
      {
        title: 'College Textbook',
        description: 'Computer Science hardcover textbook found on a study carrel at Central Library.',
        category: 'Stationery',
        location: 'Central Library',
        reportedBy: userMap['user1@lostfind.in'],
        status: 'active',
        color: 'White',
        brand: 'MIT Press',
        dateReported: daysAgo(3),
        tags: ['textbook', 'book', 'library'],
        imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800',
        estimatedValue: 65
      },
      {
        title: 'Fitness Band',
        description: 'Black smart fitness watch band found near the Sports Ground jogging track.',
        category: 'Accessories',
        location: 'Sports Ground',
        reportedBy: userMap['user2@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Mi',
        dateReported: daysAgo(4),
        tags: ['fitness band', 'smartwatch', 'sports'],
        imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800',
        estimatedValue: 40
      },
      {
        title: 'Bluetooth Headphones',
        description: 'Matte black over-ear Bluetooth headphones found on a sofa in the Student Activity Center.',
        category: 'Electronics',
        location: 'Student Activity Center',
        reportedBy: userMap['faculty@lostfind.in'],
        status: 'active',
        color: 'Black',
        brand: 'Sony',
        dateReported: daysAgo(2),
        tags: ['headphones', 'bluetooth', 'sony', 'audio'],
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
        estimatedValue: 120
      }
    ];

    const upsertItems = async (list, type) => {
      const saved = [];
      for (const entry of list) {
        let existing = await Item.findOne({ type, title: entry.title });
        if (!existing) {
          existing = await Item.create({
            type,
            title: entry.title,
            description: entry.description,
            categoryId: catMap[entry.category],
            locationId: locMap[entry.location],
            reportedBy: entry.reportedBy,
            status: entry.status,
            color: entry.color,
            brand: entry.brand,
            dateReported: entry.dateReported,
            tags: entry.tags,
            imageUrl: entry.imageUrl,
            estimatedValue: entry.estimatedValue
          });
          if (type === 'lost') summary.lostItemsCreated++;
          else summary.foundItemsCreated++;
        }
        saved.push(existing);
      }
      return saved;
    };

    const lostItems = await upsertItems(lostItemsData, 'lost');
    const foundItems = await upsertItems(foundItemsData, 'found');

    // Index found items by title for claims
    const foundByTitle = {};
    foundItems.forEach((f) => { foundByTitle[f.title] = f; });

    // 5. Create 8 Realistic Claims (pending, under_review, approved, rejected)
    const claimsSeed = [
      {
        itemTitle: 'HP Laptop Charger',
        claimantId: userMap['user1@lostfind.in'],
        status: 'pending',
        evidence: '65W HP USB-C adapter with a black velcro strap tied around the DC cable.',
        reason: 'Left in Block B during afternoon lab.'
      },
      {
        itemTitle: 'Brown Leather Wallet',
        claimantId: userMap['user3@lostfind.in'],
        status: 'under_review',
        evidence: 'Contains my student metro pass and a torn receipt from the campus bookstore.',
        reason: 'Dropped near Main Cafeteria seating.'
      },
      {
        itemTitle: 'Blue Student ID Card',
        claimantId: userMap['user1@lostfind.in'],
        status: 'approved',
        evidence: 'ID number STU1001, photo matches my university portal profile.',
        reason: 'Lost my campus ID card on Block A stairs.',
        reviewNotes: 'Identity verified against university student registry.'
      },
      {
        itemTitle: 'Red College Backpack',
        claimantId: userMap['user3@lostfind.in'],
        status: 'rejected',
        evidence: 'Looks like my backpack from last semester.',
        reason: 'Claimed red backpack.',
        reviewNotes: 'Claimant described a green keychain, which was not present on this bag.'
      },
      {
        itemTitle: 'Scientific Calculator',
        claimantId: userMap['user1@lostfind.in'],
        status: 'approved',
        evidence: 'Casio fx-991EX with initials "R.S." etched on the back cover.',
        reason: 'Left in Mathematics Block after quiz.',
        reviewNotes: 'Initials confirmed on physical inspection.'
      },
      {
        itemTitle: 'Silver Wrist Watch',
        claimantId: userMap['faculty@lostfind.in'],
        status: 'pending',
        evidence: 'Titan analog watch with silver mesh strap and a small scratch on the clasp.',
        reason: 'Removed watch while washing hands near Seminar Hall.'
      },
      {
        itemTitle: 'Apple Earbuds Case',
        claimantId: userMap['user2@lostfind.in'],
        status: 'pending',
        evidence: 'Pair automatically with my iPhone ("Priya AirPods") and have a small hinge scratch.',
        reason: 'Left on 2nd floor Central Library desk.'
      },
      {
        itemTitle: 'Stainless Steel Water Bottle',
        claimantId: userMap['user2@lostfind.in'],
        status: 'rejected',
        evidence: 'Blue bottle from Sports Ground.',
        reason: 'Lost my bottle yesterday.',
        reviewNotes: 'Brand and cap style did not match claimant description.'
      }
    ];

    for (const c of claimsSeed) {
      const targetItem = foundByTitle[c.itemTitle];
      if (!targetItem || !c.claimantId) continue;

      const existing = await Claim.findOne({ itemId: targetItem._id, claimantId: c.claimantId });
      if (!existing) {
        await Claim.create({
          itemId: targetItem._id,
          claimantId: c.claimantId,
          evidence: c.evidence,
          reason: c.reason,
          status: c.status,
          reviewNotes: c.reviewNotes,
          dateClaimed: daysAgo(1),
          submittedAt: daysAgo(1)
        });
        summary.claimsCreated++;
      }
    }

    // 6. Generate Matches using the actual matching algorithm (score >= 45)
    for (const lost of lostItems) {
      for (const found of foundItems) {
        const { score, reasons } = calculateSimilarity(lost, found);
        if (score >= 45) {
          const existing = await Match.findOne({
            lostItemId: lost._id,
            foundItemId: found._id
          });
          if (!existing) {
            await Match.create({
              lostItemId: lost._id,
              foundItemId: found._id,
              matchScore: score,
              score,
              reasons,
              categoryMatch: lost.categoryId?.toString() === found.categoryId?.toString(),
              locationMatch: lost.locationId?.toString() === found.locationId?.toString(),
              colorMatch: Boolean(lost.color && found.color && lost.color.toLowerCase() === found.color.toLowerCase()),
              status: score >= 75 ? 'verified' : 'potential'
            });
            summary.matchesCreated++;
          }
        }
      }
    }

    console.log('\n[Seed Demo Summary]');
    console.log(`- Users created:       ${summary.usersCreated}`);
    console.log(`- Admins created:      ${summary.adminsCreated}`);
    console.log(`- Categories created:  ${summary.categoriesCreated}`);
    console.log(`- Locations created:   ${summary.locationsCreated}`);
    console.log(`- Lost items created:  ${summary.lostItemsCreated}`);
    console.log(`- Found items created: ${summary.foundItemsCreated}`);
    console.log(`- Claims created:      ${summary.claimsCreated}`);
    console.log(`- Matches created:     ${summary.matchesCreated}`);
    console.log(`- Database:            lost_found_items_db`);
    console.log(`- Collection:          items`);
    console.log(`- Item documents added: ${summary.lostItemsCreated + summary.foundItemsCreated}`);
    console.log(`- Image field:         imageUrl`);

    const seededItemCount = lostItems.length + foundItems.length;
    const itemsWithImageUrl = [...lostItems, ...foundItems]
      .filter((item) => typeof item.imageUrl === 'string' && item.imageUrl.trim()).length;
    if (itemsWithImageUrl !== seededItemCount) {
      throw new Error(`Seed verification failed: ${itemsWithImageUrl}/${seededItemCount} items have imageUrl`);
    }
    console.log(`- Seed items verified: ${seededItemCount} (${itemsWithImageUrl} with imageUrl)`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Demo Error]', err);
    process.exit(1);
  }
};

seedDemo();
