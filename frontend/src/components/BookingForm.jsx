
import React, { useState } from 'react';
import axios from 'axios';

const BookingForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '', 
    stayDuration: '3 Nights',
    grandTotal: 33
  });
  const[loading, setLoading] = useState(false);
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('')
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/confirm-booking/', {
        customer_name: formData.name,
        customer_email: formData.email, 
        stay_duration: formData.stayDuration,
        grand_total: formData.grandTotal
      });

      if (response.status === 201) {
        alert("Booking Confirmed! Email Sent Successfully.");
        setFormData({name: '', email: '', stayDuration: '', grandTotal: ''});
      }
    } catch (error) {
      console.error("Error sending booking data:", error);
      setMessage("Failed to confirm booking. Please try again.");
    } finally{
      setLoading(false);
    }  
  };

 return (
    <div style={{ maxWidth: '400px', margin: '20px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>Room Booking Form</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        <input 
          type="text" 
          placeholder="Your Name" 
          value={formData.name} 
          onChange={(e) => setFormData({...formData, name: e.target.value})} 
          required 
          style={{ padding: '8px' }}
        />

        <input 
          type="email" 
          placeholder="Your Email" 
          value={formData.email} 
          onChange={(e) => setFormData({...formData, email: e.target.value})} 
          required 
          style={{ padding: '8px' }}
        />

        <input 
          type="text" 
          placeholder="Stay Duration (e.g. 3 Nights)" 
          value={formData.stayDuration} 
          onChange={(e) => setFormData({...formData, stayDuration: e.target.value})} 
          required 
          style={{ padding: '8px' }}
        />

        <input 
          type="number" 
          placeholder="Grand Total ($)" 
          value={formData.grandTotal} 
          onChange={(e) => setFormData({...formData, grandTotal: e.target.value})} 
          required 
          style={{ padding: '8px' }}
        />

        <button type="submit" disabled={loading} style={{ padding: '10px', background: '#007BFF', color: 'white', border: 'none', cursor: 'pointer' }}>
          {loading ? 'Processing...' : 'Confirm Booking'}
        </button>

      </form>
      {message && <p style={{ marginTop: '10px', color: message.includes('Success') ? 'green' : 'red' }}>{message}</p>}
    </div>
  );
};

export default BookingForm;