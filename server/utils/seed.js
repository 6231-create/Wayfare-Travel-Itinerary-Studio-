import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Package from '../models/Package.js';
import Trip from '../models/Trip.js';
import ItineraryItem from '../models/ItineraryItem.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';

dotenv.config();

const daysFromNow = (days) => new Date(Date.now() + days * 86400000);

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Destination.deleteMany({}),
      Package.deleteMany({}),
      Trip.deleteMany({}),
      ItineraryItem.deleteMany({}),
      Booking.deleteMany({}),
      Review.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    const adminHash = await User.hashPassword('Admin@123');
    const partnerHash = await User.hashPassword('Partner@123');
    const travellerHash = await User.hashPassword('Traveller@123');

    const [admin, partner1, partner2, traveller1, traveller2] = await User.create([
      {
        name: 'Wayfare Admin',
        email: 'admin@wayfare.dev',
        passwordHash: adminHash,
        role: 'admin',
        homeCity: 'Bengaluru',
      },
      {
        name: 'Kabir Malhotra',
        email: 'partner@horizonstays.dev',
        passwordHash: partnerHash,
        role: 'provider',
        agencyName: 'Horizon Boutique Escapes',
        agencyBio: 'Curating slow coastal stays, heritage palace retreats, and guided alpine trails.',
        homeCity: 'Udaipur',
      },
      {
        name: 'Elena Sato',
        email: 'host@kyototrails.dev',
        passwordHash: partnerHash,
        role: 'provider',
        agencyName: 'Atelier Kyoto & Alps',
        agencyBio: 'Design-led cultural immersions and mountain expeditions with local hosts.',
        homeCity: 'Kyoto',
      },
      {
        name: 'Ananya Rao',
        email: 'ananya@travel.dev',
        passwordHash: travellerHash,
        role: 'traveller',
        homeCity: 'Mumbai',
        phone: '+91 98201 44512',
        travelStyle: 'Luxury Boutique',
        savedTravellers: [
          { name: 'Riya Rao', ageGroup: 'Adult', relation: 'Sister' },
          { name: 'Vikram Rao', ageGroup: 'Senior', relation: 'Father' },
        ],
      },
      {
        name: 'Devansh Mehta',
        email: 'devansh@travel.dev',
        passwordHash: travellerHash,
        role: 'traveller',
        homeCity: 'Delhi',
        travelStyle: 'Adventure',
      },
    ]);

    const destinations = await Destination.create([
      {
        name: 'Santorini',
        country: 'Greece',
        region: 'Cyclades Islands',
        description:
          'Whitewashed cliffside villages overlooking the Aegean Sea, volcanic caldera sunsets, and slow Mediterranean dining in Oia and Fira.',
        images: [
          'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
        ],
        category: 'Coastal',
        bestSeason: 'April – October',
        highlights: ['Caldera Sunset Sail', 'Oia Cliff Walk', 'Volcanic Vineyards'],
        averageBudgetLabel: '₹65,000 - ₹1,15,000',
        featured: true,
        createdBy: admin._id,
      },
      {
        name: 'Kyoto',
        country: 'Japan',
        region: 'Kansai Region',
        description:
          'Ancient cedar shrines, tranquil bamboo groves, lantern-lit Gion alleyways, and seasonal tea ceremonies steeped in centuries of craft.',
        images: [
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
        ],
        category: 'Heritage',
        bestSeason: 'March – May & Oct – Nov',
        highlights: ['Fushimi Inari Dawn Walk', 'Arashiyama Bamboo Grove', 'Matcha Tea Ritual'],
        averageBudgetLabel: '₹72,000 - ₹1,25,000',
        featured: true,
        createdBy: admin._id,
      },
      {
        name: 'Leh–Ladakh',
        country: 'India',
        region: 'Himalayas',
        description:
          'High-altitude cobalt lakes, dramatic mountain passes, cliffside monasteries, and crystal-clear stargazing across Nubra and Pangong.',
        images: [
          'https://images.unsplash.com/photo-1658406991919-b5ec4b6adb3f?auto=format&fit=crop&w=1200&q=80',
        ],
        category: 'Mountains',
        bestSeason: 'May – September',
        highlights: ['Pangong Tso Shorelines', 'Khardung La Pass', 'Thiksey Monastery'],
        averageBudgetLabel: '₹24,000 - ₹48,000',
        featured: true,
        createdBy: admin._id,
      },
      {
        name: 'Udaipur',
        country: 'India',
        region: 'Rajasthan',
        description:
          'Marble lakeside palaces, sunset boat rides across Lake Pichola, rooftop courtyards, and vibrant Rajasthani miniature art studios.',
        images: [
          'https://images.unsplash.com/photo-1695956353120-54ce5e91632b?auto=format&fit=crop&w=1200&q=80',
        ],
        category: 'Heritage',
        bestSeason: 'October – March',
        highlights: ['Lake Pichola Boat Cruise', 'City Palace Courtyard', 'Aravalli Sunset Point'],
        averageBudgetLabel: '₹18,000 - ₹45,000',
        featured: true,
        createdBy: admin._id,
      },
      {
        name: 'Ubud, Bali',
        country: 'Indonesia',
        region: 'Central Bali',
        description:
          'Emerald terraced rice paddies, jungle infinity villas, holistic sound-healing retreats, and hidden waterfall trails.',
        images: [
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
        ],
        category: 'Wellness',
        bestSeason: 'April – September',
        highlights: ['Tegallalang Sunrise Terrace', 'Tirta Empul Spring', 'Jungle Spa Ritual'],
        averageBudgetLabel: '₹32,000 - ₹68,000',
        featured: false,
        createdBy: admin._id,
      },
      {
        name: 'Zermatt',
        country: 'Switzerland',
        region: 'Valais Alps',
        description:
          'Car-free alpine village framed by the iconic Matterhorn peak, scenic glacier railways, and wooden mountain chalets.',
        images: [
          'https://images.unsplash.com/photo-1531743579253-fa8d52993ba5?auto=format&fit=crop&w=1200&q=80',
        ],
        category: 'Adventure',
        bestSeason: 'June – Sept & Dec – March',
        highlights: ['Gornergrat Ridge Train', 'Five Lakes Alpine Trail', 'Matterhorn Glacier'],
        averageBudgetLabel: '₹88,000 - ₹1,45,000',
        featured: false,
        createdBy: admin._id,
      },
    ]);

    const packages = await Package.create([
      {
        providerId: partner1._id,
        destinationId: destinations[0]._id,
        title: 'Aegean Caldera Cliffside Escape',
        summary:
          '5 days in whitewashed boutique cave suites in Oia with private sunset catamaran sail and volcanic winery tasting.',
        category: 'Tour Package',
        inclusions: ['Cliffside Suite Stay', 'Daily Breakfast', 'Sunset Catamaran Cruise', 'Airport Transfers'],
        durationDays: 5,
        price: 78000,
        capacity: 10,
        images: [
          'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80',
        ],
        status: 'published',
        ratingAverage: 4.9,
        reviewsCount: 1,
      },
      {
        providerId: partner2._id,
        destinationId: destinations[1]._id,
        title: 'Kyoto Zen Gardens & Ryokan Retreat',
        summary:
          'Immerse in traditional tatami hospitality, private bamboo grove sunrise walks, and authentic kaiseki dining.',
        category: 'Boutique Stay',
        inclusions: ['4-Night Ryokan Stay', 'Tea Ceremony', 'Guided Heritage Walk', 'JR Pass Assistance'],
        durationDays: 5,
        price: 84000,
        capacity: 8,
        images: [
          'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
        ],
        status: 'published',
        ratingAverage: 0,
        reviewsCount: 0,
      },
      {
        providerId: partner1._id,
        destinationId: destinations[2]._id,
        title: 'Ladakh High-Pass & Pangong Expedition',
        summary:
          'Curated 6-day Himalayan overland circuit through Leh monasteries, Nubra Valley dunes, and Pangong lakeside camps.',
        category: 'Tour Package',
        inclusions: ['SUV Expedition Support', 'Boutique Eco-Camps', 'All Permits', 'Breakfast & Dinner'],
        durationDays: 6,
        price: 34500,
        capacity: 12,
        images: [
          'https://images.unsplash.com/photo-1685555845405-1503f76a5462?auto=format&fit=crop&w=1200&q=80',
        ],
        status: 'published',
        ratingAverage: 5,
        reviewsCount: 1,
      },
      {
        providerId: partner1._id,
        destinationId: destinations[3]._id,
        title: 'Udaipur Lakeside Haveli Weekend',
        summary:
          '3 nights at a restored 19th-century lakeside haveli with private Pichola sunset boat charter and courtyard dining.',
        category: 'Boutique Stay',
        inclusions: ['Heritage Lake-View Room', 'Sunset Boat Charter', 'Rooftop Dinner', 'City Walk'],
        durationDays: 4,
        price: 26000,
        capacity: 14,
        images: [
          'https://images.unsplash.com/photo-1633702738734-443da2c18f3c?auto=format&fit=crop&w=1200&q=80',
        ],
        status: 'published',
        ratingAverage: 0,
        reviewsCount: 0,
      },
      {
        providerId: partner2._id,
        destinationId: destinations[4]._id,
        title: 'Ubud Canopy Yoga & Waterfall Sanctuary',
        summary:
          'Restorative 4-day Bali retreat combining sunrise ridge walks, Balinese spa therapy, and organic farm-to-table dining.',
        category: 'Guided Activity',
        inclusions: ['Jungle Pool Villa', 'Daily Yoga & Breathwork', 'Waterfall Excursion', '90-Min Spa'],
        durationDays: 4,
        price: 42000,
        capacity: 10,
        images: [
          'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80',
        ],
        status: 'published',
        ratingAverage: 0,
        reviewsCount: 0,
      },
      {
        providerId: partner2._id,
        destinationId: destinations[5]._id,
        title: 'Matterhorn Ridge & Glacier Express Trail',
        summary:
          'Guided alpine hiking circuit in Zermatt with panoramic mountain rail passes and fireside chalet stays.',
        category: 'Tour Package',
        inclusions: ['Alpine Chalet Stay', 'Gornergrat Rail Pass', 'Mountain Guide', 'Swiss Breakfast'],
        durationDays: 5,
        price: 96000,
        capacity: 8,
        images: [
          'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
        ],
        status: 'published',
        ratingAverage: 0,
        reviewsCount: 0,
      },
    ]);

    // Pre-save 2 destinations for Ananya so Wishlist shows immediately
    traveller1.savedDestinations = [destinations[0]._id, destinations[1]._id];
    traveller1.savedPackages = [packages[0]._id];
    await traveller1.save();

    // Sample pre-planned trip with day-wise itinerary items
    const trip1 = await Trip.create({
      userId: traveller1._id,
      destinationId: destinations[1]._id,
      title: 'Autumn Week in Kyoto',
      startDate: daysFromNow(22),
      endDate: daysFromNow(26),
      travellers: 2,
      notes: 'Focus on early-morning shrines, pottery shops in Higashiyama, and tea tastings.',
      status: 'planning',
    });

    await ItineraryItem.create([
      {
        tripId: trip1._id,
        dayNumber: 1,
        order: 0,
        title: 'Check in at Machiya Townhouse & Nishiki Market',
        location: 'Nakagyo Ward, Kyoto',
        time: '02:00 PM',
        notes: 'Sample yuba, roasted green tea, and local street skewers.',
      },
      {
        tripId: trip1._id,
        dayNumber: 1,
        order: 1,
        title: 'Lantern Walk along Shirakawa Canal',
        location: 'Gion District',
        time: '06:30 PM',
        notes: 'Evening stroll and dinner reservation.',
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        order: 0,
        title: 'Sunrise Torii Gate Hike at Fushimi Inari',
        location: 'Fushimi Ward',
        time: '06:45 AM',
        notes: 'Arrive before 7 AM to beat crowds on the cedar summit trail.',
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        order: 1,
        title: 'Arashiyama Bamboo Grove & River Boat',
        location: 'Arashiyama',
        time: '01:30 PM',
        notes: 'Rent wooden rowboat near Katsura River.',
      },
    ]);

    const bookings = await Booking.create([
      {
        userId: traveller1._id,
        packageId: packages[2]._id,
        providerId: partner1._id,
        dates: { startDate: daysFromNow(-18), endDate: daysFromNow(-12) },
        travellers: 2,
        total: 69000,
        status: 'completed',
        paymentStatus: 'paid_test',
        paymentMethod: 'sandbox_card',
        bookingRef: 'WF-84A2C1',
        specialRequests: 'Vegetarian dinner meals at Pangong camp.',
        partnerNote: 'Completed smoothly! Thank you for travelling with Horizon Escapes.',
      },
      {
        userId: traveller1._id,
        packageId: packages[0]._id,
        providerId: partner1._id,
        dates: { startDate: daysFromNow(35), endDate: daysFromNow(40) },
        travellers: 2,
        total: 156000,
        status: 'confirmed',
        paymentStatus: 'paid_test',
        paymentMethod: 'sandbox_upi',
        bookingRef: 'WF-92F7D4',
        specialRequests: 'Upper caldera terrace room preferred.',
        partnerNote: 'Confirmed! Sunset catamaran slot reserved for Day 3.',
      },
      {
        userId: traveller2._id,
        packageId: packages[1]._id,
        providerId: partner2._id,
        dates: { startDate: daysFromNow(28), endDate: daysFromNow(33) },
        travellers: 1,
        total: 84000,
        status: 'pending',
        paymentStatus: 'paid_test',
        paymentMethod: 'sandbox_card',
        bookingRef: 'WF-31E8B9',
        specialRequests: 'Interested in private calligraphy session.',
      },
    ]);

    await Review.create([
      {
        userId: traveller1._id,
        packageId: packages[2]._id,
        bookingId: bookings[0]._id,
        rating: 5,
        comment:
          'Unforgettable mountain passes and seamless permits. Our driver and eco-camp hosts made Ladakh effortless.',
      },
      {
        userId: traveller1._id,
        packageId: packages[0]._id,
        bookingId: bookings[1]._id,
        rating: 5,
        comment:
          'Quick confirmation and thoughtful recommendations for sunset spots away from the crowds.',
      },
    ]);

    await Notification.create([
      {
        userId: traveller1._id,
        title: 'Booking Confirmed (WF-92F7D4)',
        message: 'Your booking for "Aegean Caldera Cliffside Escape" is now confirmed.',
        type: 'booking_update',
        relatedUrl: `/bookings/${bookings[1]._id}`,
      },
      {
        userId: partner2._id,
        title: 'New Booking Request (WF-31E8B9)',
        message: 'Devansh Mehta booked "Kyoto Zen Gardens & Ryokan Retreat" for 1 traveller(s).',
        type: 'new_booking',
        relatedUrl: '/provider/bookings',
      },
    ]);

    console.log('Wayfare seed completed successfully!');
    console.log('Demo Accounts:');
    console.log('  Admin:          admin@wayfare.dev          / Admin@123');
    console.log('  Travel Partner: partner@horizonstays.dev   / Partner@123');
    console.log('  Travel Partner: host@kyototrails.dev       / Partner@123');
    console.log('  Traveller:      ananya@travel.dev          / Traveller@123');
    console.log('  Traveller:      devansh@travel.dev         / Traveller@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
