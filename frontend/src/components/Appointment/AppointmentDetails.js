// src/components/appointments/AppointmentDetail.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentAPI } from '../../services/api';
import { useAuthContext } from '../../hooks/useAuthContext';
import Loader from '../Shared/Loader';
import './Appointment.css';

const AppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      const data = await appointmentAPI.getById(id);
      setAppointment(data);
    } catch (err) {
      console.error('Error fetching appointment:', err);
      setError('Failed to load appointment details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleApprove = async () => {
    if (window.confirm('Approve this appointment?')) {
      try {
        await appointmentAPI.approve(id);
        alert('Appointment approved!');
        fetchAppointment();
      } catch (err) {
        console.error('Error approving appointment:', err);
        alert('Failed to approve appointment.');
      }
    }
  };

  const handleReject = async () => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    try {
      await appointmentAPI.reject(id, { rejectionReason: reason });
      alert('Appointment rejected.');
      fetchAppointment();
    } catch (err) {
      console.error('Error rejecting appointment:', err);
      alert('Failed to reject appointment.');
    }
  };

  const handleCancel = async () => {
    if (window.confirm('Cancel this appointment?')) {
      try {
        await appointmentAPI.cancel(id);
        alert('Appointment cancelled.');
        fetchAppointment();
      } catch (err) {
        console.error('Error cancelling appointment:', err);
        alert('Failed to cancel appointment.');
      }
    }
  };

  if (loading) return <Loader />;
  if (error) {
    return (
      <div className="appointment-detail-container">
        <p className="error">{error}</p>
        <button className="btn-primary" onClick={() => navigate('/appointments')}>
          ← Back to Appointments
        </button>
      </div>
    );
  }
  if (!appointment) return null;

  const { visitor, host, purpose, location, status, appointmentDate, appointmentTime, notes } =
    appointment;

  const formattedDate = appointmentDate
    ? new Date(appointmentDate).toLocaleDateString()
    : 'N/A';
  const formattedTime = appointmentTime || (appointmentDate ? new Date(appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A');

  return (
    <div className="appointment-detail-container">
      <div className="detail-card">
        <h2>Appointment Details</h2>
        <div className="detail-row">
          <strong>Visitor:</strong> {visitor?.name || 'N/A'} ({visitor?.email || '—'})
        </div>
        <div className="detail-row">
          <strong>Host:</strong> {host?.name || 'N/A'} ({host?.department || '—'})
        </div>
        <div className="detail-row">
          <strong>Date & Time:</strong> {formattedDate} at {formattedTime}
        </div>
        <div className="detail-row">
          <strong>Purpose:</strong> {purpose || '—'}
        </div>
        <div className="detail-row">
          <strong>Location:</strong> {location || '—'}
        </div>
        <div className="detail-row">
          <strong>Status:</strong>{' '}
          <span className={`badge badge-${status}`}>{status?.toUpperCase()}</span>
        </div>
        {notes && (
          <div className="detail-row">
            <strong>Notes:</strong> {notes}
          </div>
        )}

        <div className="actions">
          <button className="btn-secondary" onClick={() => navigate('/appointments')}>
            ← Back
          </button>

          {(user?.role === 'admin' || user?.role === 'employee') && (
            <>
              {status === 'pending' && (
                <>
                  <button className="btn-green" onClick={handleApprove}>
                    ✅ Approve
                  </button>
                  <button className="btn-red" onClick={handleReject}>
                    ❌ Reject
                  </button>
                </>
              )}
              {status !== 'cancelled' && status !== 'rejected' && (
                <button className="btn-orange" onClick={handleCancel}>
                  🚫 Cancel
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetail;
