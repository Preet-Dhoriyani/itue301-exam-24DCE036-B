import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { API_BASE_URL } from '../api/config.js';

const STATUS_COLOUR_MAP = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

const NEXT_STATUS_LABEL = {
  booked: 'Check In Patient',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Mark Completed',
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '—';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctorData() {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/api/v1/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const apptData = await apptRes.json();
        const docData = await docRes.json();

        if (!apptRes.ok) {
          throw new Error(apptData.message || 'Unable to load clinic appointments.');
        }

        if (active) {
          setAppointments(apptData.appointments || []);
          const allDoctors = docData.doctors || [];
          const ownDoctor = allDoctors.filter((d) => d.name === user?.name);
          setDoctors(ownDoctor.length > 0 ? ownDoctor : allDoctors);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctor panel data.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDoctorData();
    return () => {
      active = false;
    };
  }, [token, user?.name, logout, navigate]);

  const handleAdvanceStatus = async (appointmentId) => {
    setError('');
    setUpdatingId(appointmentId);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/appointments/${appointmentId}/status`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update status.');
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === data.appointment._id ? data.appointment : item
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update availability.');
      }

      setDoctors((prev) =>
        prev.map((doc) => (doc._id === data.doctor._id ? data.doctor : doc))
      );
    } catch (err) {
      setError(err.message || 'Failed to update availability.');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            View incoming patient appointments, advance visit statuses (booked → checked-in → in-consultation → completed), and toggle doctor availability.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading clinic appointments...</div>
      ) : (
        <div className="form-grid" style={{ gap: '24px' }}>
          <div className="panel">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>
              Incoming Patient Appointments ({appointments.length})
            </h2>

            {appointments.length === 0 ? (
              <div className="empty-state">No patient appointments booked yet.</div>
            ) : (
              <div className="appointments-grid">
                {appointments.map((appt) => {
                  const nextLabel = NEXT_STATUS_LABEL[appt.status];
                  const badgeColour = STATUS_COLOUR_MAP[appt.status] || 'grey';

                  return (
                    <article key={appt._id} className="appointment-card">
                      <div className="card-header">
                        <div>
                          <span className="appt-no">{appt.appointmentNo}</span>
                          <h3 className="doctor-name">
                            {appt.patientId?.name || 'Patient'}
                          </h3>
                          <span style={{ fontSize: '0.82rem', color: '#5b6b82' }}>
                            {appt.patientId?.phone || appt.patientId?.email || ''}
                          </span>
                        </div>

                        <div className="badge-group">
                          {appt.visitType === 'video' && (
                            <span className="video-tag">VIDEO</span>
                          )}
                          <span className={`status-pill status-${badgeColour}`}>
                            {appt.status}
                          </span>
                        </div>
                      </div>

                      <div className="card-details">
                        <div className="detail-item">
                          <span className="detail-label">Doctor</span>
                          <span className="detail-value">
                            {appt.doctorId?.name || 'Doctor'}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Date & Slot</span>
                          <span className="detail-value">
                            {formatDateDDMMYYYY(appt.date)} • {appt.timeSlot}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Visit Type</span>
                          <span className="detail-value">{appt.visitType}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Fee</span>
                          <span className="detail-value">₹{appt.fee}</span>
                        </div>
                      </div>

                      {nextLabel && (
                        <div className="card-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={updatingId === appt._id}
                            onClick={() => handleAdvanceStatus(appt._id)}
                          >
                            {updatingId === appt._id ? 'Updating...' : nextLabel}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="panel">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>
              My Clinic Availability (Invalidates Cache)
            </h2>
            <div className="appointments-grid">
              {doctors.map((doc) => (
                <div key={doc._id} className="appointment-card">
                  <div className="card-header">
                    <div>
                      <h3 className="doctor-name">{doc.name}</h3>
                      <span style={{ fontSize: '0.85rem', color: '#5b6b82' }}>
                        {doc.specialization} • ₹{doc.consultationFee}
                      </span>
                    </div>
                    <span
                      className={`status-pill ${
                        doc.isAvailable ? 'status-green' : 'status-grey'
                      }`}
                    >
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleToggleAvailability(doc._id)}
                    >
                      {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
