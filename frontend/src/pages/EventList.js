import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    imageURL: ''
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/events', formData);
      setEvents([response.data.event, ...events]);
      setShowCreateModal(false);
      setFormData({ title: '', description: '', date: '', imageURL: '' });
      alert('Event created with linked chatroom!');
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  const handleJoinEvent = async (eventId) => {
    try {
      await axios.post(`http://localhost:5000/api/events/${eventId}/join`);
      fetchEvents();
      alert('Joined event successfully!');
    } catch (error) {
      console.error('Error joining event:', error);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Events & Campaigns 📅</h2>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          + Create Event
        </button>
      </div>

      <div className="grid">
        {events.map(event => (
          <div key={event._id} className="card">
            {event.imageURL && (
              <img 
                src={event.imageURL} 
                alt={event.title}
                style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px' }}
              />
            )}
            <h3>{event.title}</h3>
            <p style={{ color: '#666', fontSize: '14px', marginTop: '10px' }}>
              {event.description}
            </p>
            <p style={{ marginTop: '10px', fontWeight: 'bold', color: '#2e7d32' }}>
              📅 {new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString()}
            </p>
            <p style={{ fontSize: '12px', color: '#666' }}>
              By: {event.creatorId?.name}
              {event.creatorId?.role === 'ngo' && (
                <span style={{ 
                  marginLeft: '5px',
                  background: '#4CAF50', 
                  color: 'white', 
                  padding: '2px 6px',
                  borderRadius: '3px',
                  fontSize: '10px'
                }}>
                  NGO VERIFIED
                </span>
              )}
            </p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
              {event.participants?.length || 0} participants
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => handleJoinEvent(event._id)}
              style={{ marginTop: '10px' }}
            >
              Join Event
            </button>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Event</h2>
              <button className="close-button" onClick={() => setShowCreateModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateEvent}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Image URL (optional)</label>
                <input
                  type="text"
                  value={formData.imageURL}
                  onChange={(e) => setFormData({ ...formData, imageURL: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary">Create Event</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventList;
