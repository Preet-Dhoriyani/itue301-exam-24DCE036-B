import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard.jsx';

const SAMPLE_APPOINTMENTS = [
  {
    _id: 'appt-1',
    appointmentNo: 'MS-1001',
    doctorName: 'Dr. Ananya Mehta',
    date: '2026-12-10T00:00:00.000Z',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    _id: 'appt-2',
    appointmentNo: 'MS-1002',
    doctorName: 'Dr. Rohan Shah',
    date: '2026-12-09T00:00:00.000Z',
    timeSlot: '10:30',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 450,
  },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(SAMPLE_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo ? { ...item, status: 'cancelled' } : item
      )
    );
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">Track upcoming visits, fees, and appointment statuses.</p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="empty-state">No appointments found.</div>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
