const crypto = require('crypto');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// Helper to generate unique eventCode like EVT-8X72K
const generateEventCode = async () => {
  let isUnique = false;
  let code = '';

  while (!isUnique) {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Removed confusing chars (0,1,O,I)
    let randomStr = '';
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      randomStr += chars[bytes[i] % chars.length];
    }
    code = `EVT-${randomStr}`;
    const existing = await Event.findOne({ eventCode: code });
    if (!existing) {
      isUnique = true;
    }
  }

  return code;
};

// @desc    Create a new private event
// @route   POST /api/events
// @access  Private (Organiser only)
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      address,
      totalSeats,
      ticketPrice,
      faqs,
      rules,
    } = req.body;

    if (
      !title ||
      !description ||
      !date ||
      !time ||
      !venue ||
      !address ||
      totalSeats === undefined ||
      ticketPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required event details',
      });
    }

    const numericTotalSeats = parseInt(totalSeats, 10);
    const numericPrice = parseFloat(ticketPrice);

    if (isNaN(numericTotalSeats) || numericTotalSeats < 1) {
      return res.status(400).json({
        success: false,
        message: 'Total seats must be a positive number',
      });
    }

    if (isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Ticket price must be 0 or greater',
      });
    }

    const eventCode = await generateEventCode();

    const newEvent = await Event.create({
      title,
      description,
      category: category || 'General',
      date,
      time,
      venue,
      address,
      totalSeats: numericTotalSeats,
      availableSeats: numericTotalSeats,
      ticketPrice: numericPrice,
      organiser: req.user.id,
      eventCode,
      faqs: Array.isArray(faqs) ? faqs : [],
      rules: Array.isArray(rules) ? rules : [],
      status: 'active',
    });

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event: newEvent,
    });
  } catch (error) {
    console.error('Create Event Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating event',
    });
  }
};

// @desc    Get event details by private eventCode
// @route   GET /api/events/:eventCode
// @access  Public (Attendee with private link or Organiser)
const getEventByCode = async (req, res) => {
  try {
    const { eventCode } = req.params;

    const event = await Event.findOne({
      eventCode: eventCode.toUpperCase().trim(),
    }).populate('organiser', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found. Please verify the event link or code.',
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error('Get Event By Code Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching event details',
    });
  }
};

// @desc    Get all events created by logged-in organiser with sales aggregates
// @route   GET /api/events/my-events
// @access  Private (Organiser only)
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organiser: req.user.id }).sort({
      createdAt: -1,
    });

    // Gather metrics for each event
    const eventsWithMetrics = await Promise.all(
      events.map(async (event) => {
        const bookings = await Booking.find({
          event: event._id,
          status: 'confirmed',
        });

        const ticketsSold = bookings.reduce(
          (sum, b) => sum + (b.numberOfTickets || 0),
          0
        );
        const totalRevenue = bookings.reduce(
          (sum, b) => sum + (b.totalAmount || 0),
          0
        );
        const bookingCount = bookings.length;

        return {
          ...event.toObject(),
          ticketsSold,
          totalRevenue,
          bookingCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: eventsWithMetrics.length,
      events: eventsWithMetrics,
    });
  } catch (error) {
    console.error('Get My Events Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching your events',
    });
  }
};

// @desc    Get detailed sales analytics and attendee list for a specific event
// @route   GET /api/events/:id/sales
// @access  Private (Organiser only)
const getEventSalesAnalytics = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findOne({ _id: id, organiser: req.user.id });
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or unauthorized access.',
      });
    }

    const bookings = await Booking.find({ event: id })
      .populate('user', 'name email')
      .sort({ bookingDate: -1 });

    const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
    const totalTicketsSold = confirmedBookings.reduce(
      (sum, b) => sum + (b.numberOfTickets || 0),
      0
    );
    const totalRevenue = confirmedBookings.reduce(
      (sum, b) => sum + (b.totalAmount || 0),
      0
    );

    // Group bookings by date for trend chart
    const salesByDateMap = {};
    confirmedBookings.forEach((b) => {
      const dateKey = new Date(b.bookingDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (!salesByDateMap[dateKey]) {
        salesByDateMap[dateKey] = { date: dateKey, tickets: 0, revenue: 0 };
      }
      salesByDateMap[dateKey].tickets += b.numberOfTickets;
      salesByDateMap[dateKey].revenue += b.totalAmount;
    });

    const salesTimeline = Object.values(salesByDateMap);

    return res.status(200).json({
      success: true,
      event,
      analytics: {
        totalSeats: event.totalSeats,
        availableSeats: event.availableSeats,
        ticketsSold: totalTicketsSold,
        remainingSeats: event.availableSeats,
        occupancyRate: Math.round(
          (totalTicketsSold / (event.totalSeats || 1)) * 100
        ),
        totalRevenue,
        bookingCount: confirmedBookings.length,
        salesTimeline,
        attendees: bookings.map((b) => ({
          bookingId: b._id,
          bookingCode: b.bookingCode,
          name: b.attendeeName || b.user?.name,
          email: b.attendeeEmail || b.user?.email,
          tickets: b.numberOfTickets,
          amount: b.totalAmount,
          status: b.status,
          bookingDate: b.bookingDate,
        })),
      },
    });
  } catch (error) {
    console.error('Sales Analytics Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching sales analytics',
    });
  }
};

// @desc    Update event details
// @route   PUT /api/events/:id
// @access  Private (Organiser only)
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      address,
      totalSeats,
      ticketPrice,
      faqs,
      rules,
    } = req.body;

    const event = await Event.findOne({ _id: id, organiser: req.user.id });
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or unauthorized to edit.',
      });
    }

    if (totalSeats !== undefined) {
      const newTotal = parseInt(totalSeats, 10);
      const ticketsSold = event.totalSeats - event.availableSeats;
      if (newTotal < ticketsSold) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce total seats below already sold tickets (${ticketsSold} sold).`,
        });
      }
      event.totalSeats = newTotal;
      event.availableSeats = newTotal - ticketsSold;
    }

    if (title) event.title = title;
    if (description) event.description = description;
    if (category) event.category = category;
    if (date) event.date = date;
    if (time) event.time = time;
    if (venue) event.venue = venue;
    if (address) event.address = address;
    if (ticketPrice !== undefined) event.ticketPrice = parseFloat(ticketPrice);
    if (Array.isArray(faqs)) event.faqs = faqs;
    if (Array.isArray(rules)) event.rules = rules;

    const updated = await event.save();

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      event: updated,
    });
  } catch (error) {
    console.error('Update Event Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating event',
    });
  }
};

// @desc    Cancel an event
// @route   DELETE /api/events/:id
// @access  Private (Organiser only)
const cancelEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findOne({ _id: id, organiser: req.user.id });
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or unauthorized to cancel.',
      });
    }

    event.status = 'cancelled';
    await event.save();

    return res.status(200).json({
      success: true,
      message: 'Event cancelled successfully',
      event,
    });
  } catch (error) {
    console.error('Cancel Event Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error cancelling event',
    });
  }
};

module.exports = {
  createEvent,
  getEventByCode,
  getMyEvents,
  getEventSalesAnalytics,
  updateEvent,
  cancelEvent,
};
