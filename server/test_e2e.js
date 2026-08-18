const API_BASE = 'http://localhost:5001/api';

async function runE2ETests() {
  console.log('🧪 Starting Full-Stack End-to-End API and Logic Verification...\n');

  // 1. Health check
  console.log('1️⃣ Checking API Health Endpoint...');
  const healthRes = await fetch(`${API_BASE}/health`);
  const healthData = await healthRes.json();
  if (healthData.status !== 'online') throw new Error('Health check failed');
  console.log('   ✅ API Health: ONLINE');

  // 2. Organiser Login
  console.log('\n2️⃣ Testing Organiser Authentication...');
  const orgLoginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'organiser@demo.com', password: 'demo123456' }),
  });
  const orgLoginData = await orgLoginRes.json();
  if (!orgLoginData.success || !orgLoginData.token) {
    throw new Error('Organiser login failed: ' + JSON.stringify(orgLoginData));
  }
  const organiserToken = orgLoginData.token;
  console.log(`   ✅ Organiser Logged In: ${orgLoginData.user.name} (${orgLoginData.user.role})`);

  // 3. AI Event Description Generator
  console.log('\n3️⃣ Testing AI Event Description Generation...');
  const aiDescRes = await fetch(`${API_BASE}/ai/generate-description`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${organiserToken}`,
    },
    body: JSON.stringify({
      title: 'Global AI Summit 2026',
      category: 'Conference',
      keywords: 'Generative AI, LLMs, robotics, VC networking',
      tone: 'exclusive and prestigious',
    }),
  });
  const aiDescData = await aiDescRes.json();
  if (!aiDescData.success || !aiDescData.description) {
    throw new Error('AI Description failed: ' + JSON.stringify(aiDescData));
  }
  console.log('   ✅ AI Description Generated:');
  console.log(`   "${aiDescData.description.substring(0, 100)}..."`);

  // 4. AI Event FAQ Generator
  console.log('\n4️⃣ Testing AI Event FAQ Generation...');
  const aiFaqRes = await fetch(`${API_BASE}/ai/generate-faq`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${organiserToken}`,
    },
    body: JSON.stringify({
      title: 'Global AI Summit 2026',
      date: '15 November 2026',
      time: '9:00 AM',
      venue: 'Metropolitan Convention Centre',
      address: 'Bengaluru, Karnataka',
      ticketPrice: 2500,
      rules: ['Laptops recommended', 'Formal attire'],
    }),
  });
  const aiFaqData = await aiFaqRes.json();
  if (!aiFaqData.success || !Array.isArray(aiFaqData.faqs) || aiFaqData.faqs.length === 0) {
    throw new Error('AI FAQ generation failed: ' + JSON.stringify(aiFaqData));
  }
  console.log(`   ✅ AI Generated ${aiFaqData.faqs.length} FAQs successfully:`);
  console.log(`   Q1: ${aiFaqData.faqs[0].question}`);
  console.log(`   A1: ${aiFaqData.faqs[0].answer}`);

  // 5. Create New Private Event
  console.log('\n5️⃣ Testing Private Event Creation with Unique Code...');
  const createEventRes = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${organiserToken}`,
    },
    body: JSON.stringify({
      title: 'Global AI Summit 2026',
      category: 'Conference',
      description: aiDescData.description,
      date: '15 November 2026',
      time: '9:00 AM - 5:00 PM',
      venue: 'Metropolitan Convention Centre',
      address: 'Bengaluru, Karnataka',
      totalSeats: 150,
      ticketPrice: 2500,
      faqs: aiFaqData.faqs,
      rules: ['Valid ID mandatory', 'Laptops recommended'],
    }),
  });
  const createEventData = await createEventRes.json();
  if (!createEventData.success || !createEventData.event?.eventCode) {
    throw new Error('Event creation failed: ' + JSON.stringify(createEventData));
  }
  const createdEvent = createEventData.event;
  console.log(`   ✅ Event Created: "${createdEvent.title}"`);
  console.log(`   ✅ Private Event Code: ${createdEvent.eventCode}`);
  console.log(`   ✅ Initial Seats: Total = ${createdEvent.totalSeats}, Available = ${createdEvent.availableSeats}`);

  // 6. Public Lookup via Private Event Code
  console.log('\n6️⃣ Testing Public Lookup via Private Event Code...');
  const lookupRes = await fetch(`${API_BASE}/events/${createdEvent.eventCode}`);
  const lookupData = await lookupRes.json();
  if (!lookupData.success || lookupData.event.title !== 'Global AI Summit 2026') {
    throw new Error('Event lookup failed');
  }
  console.log(`   ✅ Private Link Lookup Succeeded: Found "${lookupData.event.title}" hosted by ${lookupData.event.organiser.name}`);

  // 7. Grounded AI Event Assistant Query
  console.log('\n7️⃣ Testing Grounded AI Event Assistant...');
  const aiAssistantRes = await fetch(`${API_BASE}/ai/ask-event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question: 'What is the ticket price and what time does it start?',
      event: lookupData.event,
    }),
  });
  const aiAssistantData = await aiAssistantRes.json();
  if (!aiAssistantData.success || !aiAssistantData.answer) {
    throw new Error('AI Assistant failed: ' + JSON.stringify(aiAssistantData));
  }
  console.log('   ✅ Grounded AI Assistant Response:');
  console.log(`   "${aiAssistantData.answer}"`);

  // 8. Attendee Login & Ticket Booking
  console.log('\n8️⃣ Testing Attendee Login & Ticket Booking...');
  const attLoginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'attendee@demo.com', password: 'demo123456' }),
  });
  const attLoginData = await attLoginRes.json();
  const attendeeToken = attLoginData.token;

  const bookRes = await fetch(`${API_BASE}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${attendeeToken}`,
    },
    body: JSON.stringify({
      eventId: createdEvent._id,
      numberOfTickets: 3,
      attendeeName: 'Rohan Sharma',
      attendeeEmail: 'attendee@demo.com',
    }),
  });
  const bookData = await bookRes.json();
  if (!bookData.success || !bookData.booking?.bookingCode) {
    throw new Error('Booking failed: ' + JSON.stringify(bookData));
  }
  const booking = bookData.booking;
  console.log(`   ✅ Booked 3 Tickets! Booking ID: ${booking.bookingCode}, Total: ₹${booking.totalAmount}`);

  // 9. Verify Atomic Seat Decrement
  console.log('\n9️⃣ Verifying Atomic Seat Count Decrement...');
  const verifySeatsRes = await fetch(`${API_BASE}/events/${createdEvent.eventCode}`);
  const verifySeatsData = await verifySeatsRes.json();
  const expectedSeats = 150 - 3;
  if (verifySeatsData.event.availableSeats !== expectedSeats) {
    throw new Error(
      `Seat deduction mismatch: expected ${expectedSeats}, got ${verifySeatsData.event.availableSeats}`
    );
  }
  console.log(`   ✅ Seat Tracking Verified: Available seats accurately updated to ${verifySeatsData.event.availableSeats} / 150`);

  // 10. Verify Organiser Sales Analytics
  console.log('\n🔟 Verifying Organiser Sales & Attendee Roster API...');
  const salesRes = await fetch(`${API_BASE}/events/${createdEvent._id}/sales`, {
    headers: { Authorization: `Bearer ${organiserToken}` },
  });
  const salesData = await salesRes.json();
  if (!salesData.success || salesData.analytics.ticketsSold !== 3 || salesData.analytics.totalRevenue !== 7500) {
    throw new Error('Sales analytics mismatch: ' + JSON.stringify(salesData));
  }
  console.log(`   ✅ Organiser Analytics Verified: Tickets Sold = ${salesData.analytics.ticketsSold}, Total Revenue = ₹${salesData.analytics.totalRevenue}`);
  console.log(`   ✅ Attendee Verified on Roster: ${salesData.analytics.attendees[0].name} (${salesData.analytics.attendees[0].bookingCode})`);

  // 11. Verify Attendee Bookings List
  console.log('\n1️⃣1️⃣ Verifying Attendee My Bookings List...');
  const myBookingsRes = await fetch(`${API_BASE}/bookings/my`, {
    headers: { Authorization: `Bearer ${attendeeToken}` },
  });
  const myBookingsData = await myBookingsRes.json();
  if (!myBookingsData.success || myBookingsData.bookings.length === 0) {
    throw new Error('My Bookings query failed');
  }
  console.log(`   ✅ Attendee My Bookings Verified: Retrieved ${myBookingsData.count} confirmed passes.`);

  console.log('\n🎉 ALL 11 END-TO-END TESTS PASSED WITH 100% SUCCESS!');
}

runE2ETests().catch((err) => {
  console.error('\n❌ E2E Test Failure:', err.message);
  process.exit(1);
});
