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

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '—';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAdminData() {
      setLoading(true);
      setError('');
      try {
        const [docRes, apptRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/doctors`),
          fetch(`${API_BASE_URL}/api/v1/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const docData = await docRes.json();
        const apptData = await apptRes.json();

        if (!docRes.ok || !apptRes.ok) {
          throw new Error(apptData.message || docData.message || 'Unable to load admin data.');
        }

        if (active) {
          setDoctors(docData.doctors || []);
          setAppointments(apptData.appointments || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load admin panel.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAdminData();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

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
      setError(err.message || 'Failed to update doctor availability.');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">
            Manage all clinic doctors, availability schedules, and view all patient appointments.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading clinic overview...</div>
      ) : (
        <div className="form-grid" style={{ gap: '24px' }}>
          <div className="panel">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>
              All Doctors & Availability ({doctors.length})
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

          <div className="panel">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>
              All Clinic Appointments ({appointments.length})
            </h2>
            {appointments.length === 0 ? (
              <div className="empty-state">No appointments found.</div>
            ) : (
              <div className="appointments-grid">
                {appointments.map((appt) => {
                  const badgeColour = STATUS_COLOUR_MAP[appt.status] || 'grey';
                  return (
                    <article key={appt._id} className="appointment-card">
                      <div className="card-header">
                        <div>
                          <span className="appt-no">{appt.appointmentNo}</span>
                          <h3 className="doctor-name">
                            {appt.patientId?.name || 'Patient'} →{' '}
                            {appt.doctorId?.name || 'Doctor'}
                          </h3>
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
                          <span className="detail-label">Date</span>
                          <span className="detail-value">
                            {formatDateDDMMYYYY(appt.date)}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Time Slot</span>
                          <span className="detail-value">{appt.timeSlot}</span>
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
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
