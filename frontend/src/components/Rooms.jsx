import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import defaultRoomImg from '../assets/room.png'

const Rooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addedRoomId, setAddedRoomId] = useState(null);
    const { addToCart, isInCart, getItemQuantity, updateQuantity, removeFromCart } = useCart();
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://hrs-project-production.up.railway.app';

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/rooms/`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }
                return response.json();
            })
            .then((data) => {
                setRooms(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            })
    }, [])

    const handleAddToCart = (room) => {
        addToCart(room, 1);
        setAddedRoomId(room.id);
        setTimeout(() => setAddedRoomId(null), 1500);
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '50px' }}>Loading rooms from Django...</div>;
    }

    if (error) {
        return <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>Error: {error}</div>;
    }

    return (
        <div style={styles.container}>
            <h1 style={styles.heading}>Our Rooms</h1>

            {rooms.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#777', fontSize: '18px', padding: '40px 0' }}>
                    No rooms available.
                </p>
            ) : (
                <div style={styles.cardGrid}>
                    {rooms.map((room) => {
                        const inCart = isInCart(room.id);
                        const qty = getItemQuantity(room.id);
                        const justAdded = addedRoomId === room.id;

                        return (
                            <div key={room.id} style={styles.card}>
                                <div style={{ position: 'relative' }}>
                                    <img src={room.image || defaultRoomImg} alt={room.title} style={styles.image} />
                                    {inCart && (
                                        <div style={styles.cartBadge}>
                                            {qty} in cart
                                        </div>
                                    )}
                                </div>
                                <div style={styles.cardBody}>
                                    <h3 style={styles.title}>{room.title}</h3>
                                    <p style={styles.price}>RS {room.price} / night</p>
                                    <p style={styles.description}>{room.description}</p>

                                    {inCart ? (
                                        <div style={styles.quantitySection}>
                                            <div style={styles.quantityControls}>
                                                <button
                                                    onClick={() => updateQuantity(room.id, qty - 1)}
                                                    style={styles.qtyBtn}
                                                >
                                                    −
                                                </button>
                                                <span style={styles.qtyDisplay}>{qty}</span>
                                                <button
                                                    onClick={() => updateQuantity(room.id, qty + 1)}
                                                    style={styles.qtyBtn}
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(room.id)}
                                                style={styles.removeBtn}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleAddToCart(room)}
                                            style={{
                                                ...styles.addToCartBtn,
                                                ...(justAdded ? styles.addedBtn : {})
                                            }}
                                        >
                                            {justAdded ? '✓ Added to Cart' : '🛒 Add to Cart'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '36px 20px', maxWidth: '1200px', margin: '0 auto' },
    heading: { textAlign: 'center', marginBottom: '28px', fontSize: '28px' },
    cardGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 300px))',
        gap: '24px',
        justifyContent: 'center'
    },
    card: {
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 4px 10px rgba(0,0,0,0.07)',
        backgroundColor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    image: { width: '100%', height: '180px', objectFit: 'cover' },
    cardBody: { padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between' },
    title: { margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600', color: '#1f2937' },
    price: { fontWeight: '700', color: '#2563eb', marginBottom: '8px', fontSize: '16px' },
    description: {
        color: '#6b7280',
        fontSize: '13px',
        marginBottom: '16px',
        lineHeight: '1.5',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
    },
    cartBadge: {
        position: 'absolute',
        top: '8px',
        right: '8px',
        backgroundColor: '#2563eb',
        color: '#fff',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        boxShadow: '0 2px 6px rgba(37,99,235,0.3)'
    },
    addToCartBtn: {
        display: 'block',
        width: '100%',
        textAlign: 'center',
        backgroundColor: '#2563eb',
        color: '#fff',
        padding: '10px 16px',
        borderRadius: '8px',
        border: 'none',
        fontWeight: '600',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        marginTop: 'auto'
    },
    addedBtn: {
        backgroundColor: '#16a34a',
    },
    quantitySection: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        marginTop: 'auto'
    },
    quantityControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '0',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        overflow: 'hidden'
    },
    qtyBtn: {
        width: '36px',
        height: '36px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f4f6',
        border: 'none',
        cursor: 'pointer',
        fontSize: '18px',
        fontWeight: '600',
        color: '#374151',
        transition: 'background-color 0.15s ease'
    },
    qtyDisplay: {
        width: '40px',
        textAlign: 'center',
        fontWeight: '700',
        fontSize: '15px',
        color: '#1f2937',
        borderLeft: '1px solid #e5e7eb',
        borderRight: '1px solid #e5e7eb',
        padding: '6px 0'
    },
    removeBtn: {
        padding: '8px 14px',
        backgroundColor: '#fef2f2',
        color: '#dc2626',
        border: '1px solid #fecaca',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.15s ease'
    }
};

export default Rooms;