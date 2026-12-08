const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

function normalizeMidnightUTC(dateInput) {
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function generateAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // (a) 404 if doctor does not exist or is not available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found or currently unavailable.',
      });
    }

    // Store date at midnight UTC so bookings for the same day compare equal
    const normalizedDate = normalizeMidnightUTC(date);

    // (b) 409 if the same doctor already has a non-cancelled appointment on same date & timeSlot
    const existingSlot = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: 'This slot is already booked for the selected doctor. Please choose another slot.',
      });
    }

    // (c) Compute fee strictly on server, ignoring any client-sent fee
    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // (d) Generate unique appointmentNo
    const appointmentNo = generateAppointmentNo();

    // (e) Save and return 201
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    const populated = await appointment.populate('doctorId', 'name specialization');

    // Emit async reminder event without blocking the 201 HTTP response
    appointmentEvents.emit('appointment:booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: normalizedDate.toISOString().split('T')[0],
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

const getAllAppointments = async (req, res, next) => {
  try {
    const filter = {};

    // If a doctor is logged in, scope to that doctor's own appointments
    if (req.user?.role === 'doctor') {
      const doctorUser = await User.findById(req.user.id).select('name');
      if (doctorUser) {
        const matchedDoctor = await Doctor.findOne({ name: doctorUser.name });
        if (matchedDoctor) {
          filter.doctorId = matchedDoctor._id;
        }
      }
    }

    const appointments = await Appointment.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    next(err);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    next(err);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointment.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only appointments with status "booked" can be cancelled.',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const populated = await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(appointment.status);
    if (currentIndex === -1 || currentIndex >= STATUS_FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from status "${appointment.status}".`,
      });
    }

    const nextStatus = STATUS_FLOW[currentIndex + 1];

    // Forward-only status validation: reject backward or skipped moves
    if (req.body && req.body.status !== undefined && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${appointment.status}" to "${req.body.status}". Next allowed status is "${nextStatus}".`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();

    const populated = await appointment.populate([
      { path: 'doctorId', select: 'name specialization' },
      { path: 'patientId', select: 'name email phone' },
    ]);

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to ${nextStatus}.`,
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
