import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../service/api';

const ChackoutPage = () => {
    const [formData, setFormData] = useState({
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        phoneNumber: "0771234567",
        specialRequests: "Quiet room please",
        paymentMethod: "PAY_AT_HOTEL",
        dailyBreakfast: false,
        airportPickup: false,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleBooking = async (e) => {
        if (e) e.preventDefault();
        setIsSubmitting(true);
        setMessage(null);

        const selectedRoom = localStorage.getItem('selected-room') || "Family View Room";

        const payload = {
            guest: {
                first_name: formData.firstName,
                last_name: formData.lastName,
                email: formData.email,
                phone_number: formData.phoneNumber,
                special_requests: formData.specialRequests
            },
            booking: {
                room_name: selectedRoom,
                nights: 3,
                subtotal: 75000.00,
                taxes_fees: 7507.50,
                grand_total: 82582.50,
                payment_method: formData.paymentMethod
            },
            addons: [
                ...(formData.dailyBreakfast ? [{ name: 'Daily Breakfast', price: 45.00 }] : []),
                ...(formData.airportPickup ? [{ name: 'Airport Pickup', price: 30.00 }] : [])
            ],
            room_name: [selectedRoom]
        };

        try {
            const response = await axios.post(`${API_BASE_URL}/api/bookings/create/`, payload);

            if (response.status === 201) {
                setMessage({
                    type: 'success',
                    text: `Booking Successful! ID: ${response.data.booking_id}`
                });
                alert("Booking Successful! ID: " + response.data.booking_id);
            }
        } catch (error) {
            console.error("Booking Failed:", error);
            const errMsg = error.response?.data?.error || error.response?.data?.message || error.message || "Something went wrong!";
            setMessage({
                type: 'error',
                text: "Booking Failed: " + JSON.stringify(errMsg)
            });
            alert("Booking Failed: " + errMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Hotel Checkout</h2>
                <p style={styles.subtitle}>Enter your details to confirm your reservation</p>

                {message && (
                    <div style={{
                        ...styles.alert,
                        backgroundColor: message.type === 'success' ? '#dcfce7' : '#fee2e2',
                        color: message.type === 'success' ? '#166534' : '#991b1b',
                        borderColor: message.type === 'success' ? '#86efac' : '#fca5a5'
                    }}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleBooking} style={styles.form}>
                    <div style={styles.row}>
                        <div style={styles.col}>
                            <label style={styles.label}>First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                style={styles.input}
                            />
                        </div>
                        <div style={styles.col}>
                            <label style={styles.label}>Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                                style={styles.input}
                            />
                        </div>
                    </div>

                    <div style={styles.row}>
                        <div style={styles.col}>
                            <label style={styles.label}>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                style={styles.input}
                            />
                        </div>
                        <div style={styles.col}>
                            <label style={styles.label}>Phone Number</label>
                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                required
                                style={styles.input}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={styles.label}>Special Requests</label>
                        <textarea
                            name="specialRequests"
                            value={formData.specialRequests}
                            onChange={handleChange}
                            rows="2"
                            style={styles.textarea}
                        />
                    </div>

                    <div>
                        <label style={styles.label}>Payment Method</label>
                        <select
                            name="paymentMethod"
                            value={formData.paymentMethod}
                            onChange={handleChange}
                            style={styles.input}
                        >
                            <option value="PAY_AT_HOTEL">Pay at Hotel</option>
                            <option value="CARD">Credit/Debit Card</option>
                        </select>
                    </div>

                    <div style={styles.checkboxGroup}>
                        <label style={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="dailyBreakfast"
                                checked={formData.dailyBreakfast}
                                onChange={handleChange}
                                style={styles.checkbox}
                            />
                            Add Daily Breakfast ($45.00)
                        </label>

                        <label style={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="airportPickup"
                                checked={formData.airportPickup}
                                onChange={handleChange}
                                style={styles.checkbox}
                            />
                            Add Airport Pickup ($30.00)
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            ...styles.button,
                            backgroundColor: isSubmitting ? '#93c5fd' : '#0066cc',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {isSubmitting ? 'Processing...' : 'Confirm & Pay Now'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        backgroundColor: '#f8fafc',
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        padding: '32px',
        maxWidth: '560px',
        width: '100%',
        boxSizing: 'border-box',
    },
    title: {
        fontSize: '24px',
        fontWeight: '700',
        color: '#0f172a',
        margin: '0 0 6px 0',
    },
    subtitle: {
        fontSize: '14px',
        color: '#64748b',
        margin: '0 0 24px 0',
    },
    alert: {
        padding: '12px 16px',
        borderRadius: '8px',
        border: '1px solid',
        fontSize: '14px',
        fontWeight: '500',
        marginBottom: '20px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    },
    row: {
        display: 'flex',
        gap: '12px',
    },
    col: {
        flex: 1,
    },
    label: {
        display: 'block',
        fontSize: '13px',
        fontWeight: '600',
        color: '#334155',
        marginBottom: '6px',
    },
    input: {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        fontSize: '14px',
        boxSizing: 'border-box',
        outline: 'none',
    },
    textarea: {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        fontSize: '14px',
        boxSizing: 'border-box',
        outline: 'none',
        resize: 'none',
    },
    checkboxGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '8px 0',
    },
    checkboxLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        color: '#334155',
        cursor: 'pointer',
    },
    checkbox: {
        width: '16px',
        height: '16px',
        cursor: 'pointer',
    },
    button: {
        padding: '12px 20px',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: '600',
        transition: 'background-color 0.2s',
        marginTop: '8px',
    }
};

export default ChackoutPage;