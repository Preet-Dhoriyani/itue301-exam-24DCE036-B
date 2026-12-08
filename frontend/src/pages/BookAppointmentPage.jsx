import { useState } from 'react';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const INITIAL_DOCTORS = [
  {
    _id: 'doc-1',
    name: 'Dr. Ananya Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: 'doc-2',
    name: 'Dr. Rohan Shah',
    specialization: 'Dermatology',
    consultationFee: 450,
    isAvailable: true,
  },
  {
    _id: 'doc-3',
    name: 'Dr. Kavita Desai',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
];

export default function BookAppointmentPage() {
  const [doctors] = useState(INITIAL_DOCTORS);
  const [doctorId, setDoctorId] = useState(INITIAL_DOCTORS[0]._id);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');

  // Derived during render from selected doctor and visitType (not stored in state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    setMessage(
      `Ready to book ${selectedDoctor.name} on ${date} at ${timeSlot} (${visitType}) — Payable fee: ₹${payableFee}`
    );
  };

  return (
    <section className="panel">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, preferred time slot, and visit mode (video visits get 20% off).
          </p>
        </div>
      </div>

      {message && <div className="alert alert-info">{message}</div>}

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="book-doctor">Doctor</label>
          <select
            id="book-doctor"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            required
          >
            {doctors.map((doc) => (
              <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                {!doc.isAvailable ? ' [Unavailable]' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row-2">
          <div className="form-field">
            <label htmlFor="book-date">Appointment Date</label>
            <input
              id="book-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="book-slot">Time Slot</label>
            <select
              id="book-slot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {ALLOWED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="book-visit-type">Visit Type</label>
          <select
            id="book-visit-type"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            required
          >
            <option value="in-person">In-Person</option>
            <option value="video">Video (80% of consultation fee)</option>
          </select>
        </div>

        <div className="fee-banner" data-testid="payable-fee">
          <span>Payable fee: ₹{payableFee}</span>
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>
            {visitType === 'video' ? '20% Video Discount Applied' : 'Standard Clinic Fee'}
          </span>
        </div>

        <button type="submit" className="btn btn-primary">
          Confirm Appointment
        </button>
      </form>
    </section>
  );
}
