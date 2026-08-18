const crypto = require('crypto');
const Booking = require('../models/Booking');
const Event = require('../models/Event');

// Helper to generate booking code like BK-82931
const generateBookingCode = () => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let randomStr = '';
  const bytes = crypto.randomBytes(5);
  for (let i = 0; i < 5; i++) {
    randomStr += chars[bytes[i] % chars.length];
  }
  return `BK-${randomStr}`;
};

// @desc    Book tickets for an event
// @route   POST /api/bookings
// @access  Private (Authenticated User or Organiser)
const createBooking = async (req, res) => {
  try {
    const { eventId, numberOfTickets, attendeeName, attendeeEmail } = req.body;

    if (!eventId || !numberOfTickets) {
      return res.status(400).json({
        success: false,
        message: 'Please provide event ID and number of tickets',
      });
    }

    const ticketCount = parseInt(numberOfTickets, 10);
    if (isNaN(ticketCount) || ticketCount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Number of tickets must be at least 1',
      });
    }

    // Atomic seat check & decrement using findOneAndUpdate
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: 'active',
        availableSeats: { $gte: ticketCount },
      },
      {
        $inc: { availableSeats: -ticketCount },
      },
      { new: true }
    );

    if (!event) {
      // Check if event exists or is sold out
      const rawEvent = await Event.findById(eventId);
      if (!rawEvent) {
        return res.status(404).json({
          success: false,
          message: 'Event not found.',
        });
      }
      if (rawEvent.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'This event has been cancelled by the organiser.',
        });
      }
      return res.status(400).json({
        success: false,
        message: `Not enough available seats. Only ${rawEvent.availableSeats} seats remaining.`,
      });
    }

    const totalAmount = ticketCount * (event.ticketPrice || 0);
    const bookingCode = generateBookingCode();

    const booking = await Booking.create({
      user: req.user.id,
      event: event._id,
      numberOfTickets: ticketCount,
      totalAmount,
      bookingCode,
      attendeeName: attendeeName || req.user.name,
      attendeeEmail: attendeeEmail || req.user.email,
      bookingDate: new Date(),
      status: 'confirmed',
    });

    const populatedBooking = await Booking.findById(booking._id).populate({
      path: 'event',
      select:
        'title description category date time venue address ticketPrice eventCode organiser rules',
      populate: {
        path: 'organiser',
        select: 'name email',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Tickets booked successfully!',
      booking: populatedBooking,
    });
  } catch (error) {
    console.error('Create Booking Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating booking',
    });
  }
};

// @desc    Get all bookings for logged-in user
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate({
        path: 'event',
        select:
          'title description category date time venue address ticketPrice eventCode organiser status rules',
        populate: {
          path: 'organiser',
          select: 'name email',
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error('Get My Bookings Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching your bookings',
    });
  }
};

// @desc    Get a single booking by ID (for ticket view)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id).populate({
      path: 'event',
      select:
        'title description category date time venue address ticketPrice eventCode organiser rules status',
      populate: {
        path: 'organiser',
        select: 'name email',
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Verify ownership or organiser of the event
    const isOwner = booking.user.toString() === req.user.id.toString();
    const isEventOrganiser =
      booking.event?.organiser?._id?.toString() === req.user.id.toString();

    if (!isOwner && !isEventOrganiser) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this booking ticket.',
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error('Get Booking By ID Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching booking details',
    });
  }
};

// @desc    Cancel a booking (and restore seats)
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findOne({ _id: id, user: req.user.id });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or unauthorized',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This booking is already cancelled.',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Increment seats back to the event
    await Event.findByIdAndUpdate(booking.event, {
      $inc: { availableSeats: booking.numberOfTickets },
    });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled and seats released successfully.',
      booking,
    });
  } catch (error) {
    console.error('Cancel Booking Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error cancelling booking',
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
