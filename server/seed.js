const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Event = require('./models/Event');
const Booking = require('./models/Booking');

dotenv.config();

const seedData = async () => {
  const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/private_events';
  
  try {
    await mongoose.connect(primaryUri);
    console.log('🌱 Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    // 1. Create Demo Organiser
    const demoOrganiser = await User.create({
      name: 'Harsh Pandey (Organiser)',
      email: 'organiser@demo.com',
      password: 'demo123456',
      role: 'organiser',
    });

    // 2. Create Demo Attendee
    const demoAttendee = await User.create({
      name: 'Rohan Sharma (Attendee)',
      email: 'attendee@demo.com',
      password: 'demo123456',
      role: 'user',
    });

    // 3. Create Demo Events
    const event1 = await Event.create({
      title: 'College Tech Fest 2026',
      category: 'Technology',
      description: `College Tech Fest 2026 is an exciting technology festival bringing together students and technology enthusiasts for coding competitions, robotics challenges, hackathons, and interactive tech workshops.

What you'll experience:
• 24-hour competitive hackathon with industry judges
• Robotics arena battles and drone obstacle challenges
• Interactive masterclasses on Generative AI and Quantum Computing
• Networking mixer with tech recruiters and startup founders

Seats are strictly limited to ensure an optimal hands-on experience for all participants. Secure your private pass today!`,
      date: '25 September 2026',
      time: '10:00 AM - 6:00 PM',
      venue: 'College Auditorium',
      address: 'Aligarh, Uttar Pradesh',
      totalSeats: 200,
      availableSeats: 120, // 80 sold
      ticketPrice: 500,
      organiser: demoOrganiser._id,
      eventCode: 'EVT-8X72K',
      faqs: [
        {
          question: 'When and where is the event?',
          answer: 'The event will be held on 25 September 2026 at College Auditorium, Aligarh, Uttar Pradesh.',
        },
        {
          question: 'How much is the ticket price?',
          answer: 'Admission is ₹500 per attendee, which includes full festival access and competition entry.',
        },
        {
          question: 'What time does the event start?',
          answer: 'The event starts promptly at 10:00 AM and concludes around 6:00 PM.',
        },
        {
          question: 'Is this event open to the public?',
          answer: 'No, this is an exclusive private event accessible only via official invitation links.',
        },
      ],
      rules: [
        'Please bring a valid student or government photo ID for gate verification.',
        'Laptops and chargers are required for coding and hackathon participation.',
        'Outside food is not permitted; refreshments and lunch are provided.',
      ],
      status: 'active',
    });

    const event2 = await Event.create({
      title: 'Full-Stack & AI Architecture Workshop',
      category: 'Workshop',
      description: `An intensive, hands-on masterclass deep-diving into high-performance MERN architecture, AI tool integration, and distributed system design.

Designed for engineers and computer science students looking to master production-grade software development patterns.`,
      date: '5 October 2026',
      time: '2:00 PM - 7:00 PM',
      venue: 'Innovation Tech Hub, Seminar Hall B',
      address: 'Sector 62, Noida, NCR',
      totalSeats: 50,
      availableSeats: 20, // 30 sold
      ticketPrice: 1500,
      organiser: demoOrganiser._id,
      eventCode: 'EVT-3M9WP',
      faqs: [
        {
          question: 'What prerequisites are required?',
          answer: 'Basic familiarity with JavaScript and web concepts is helpful.',
        },
        {
          question: 'Will certificates be provided?',
          answer: 'Yes, digital verified certificates of completion will be issued to all attendees.',
        },
      ],
      rules: [
        'Please arrive 15 minutes before the session starts.',
        'Have Node.js and VS Code installed on your laptop.',
      ],
      status: 'active',
    });

    // 4. Create Demo Bookings
    await Booking.create({
      user: demoAttendee._id,
      event: event1._id,
      numberOfTickets: 2,
      totalAmount: 1000,
      bookingCode: 'BK-82931',
      attendeeName: demoAttendee.name,
      attendeeEmail: demoAttendee.email,
      bookingDate: new Date(Date.now() - 86400000 * 2), // 2 days ago
      status: 'confirmed',
    });

    await Booking.create({
      user: demoAttendee._id,
      event: event2._id,
      numberOfTickets: 1,
      totalAmount: 1500,
      bookingCode: 'BK-41902',
      attendeeName: demoAttendee.name,
      attendeeEmail: demoAttendee.email,
      bookingDate: new Date(Date.now() - 86400000 * 1), // 1 day ago
      status: 'confirmed',
    });

    console.log('✅ Seed completed successfully!');
    console.log('Demo Organiser: organiser@demo.com / demo123456');
    console.log('Demo Attendee:  attendee@demo.com  / demo123456');
    console.log('Private Events: /event/EVT-8X72K and /event/EVT-3M9WP');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
