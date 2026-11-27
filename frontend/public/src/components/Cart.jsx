import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import defaultRoomImg from '../assets/room.png';

const Cart = () => {
    const navigate = useNavigate();
    const { cartItems, updateQuantity, removeFromCart, clearCart, getCartTotal, getCartItemCount } = useCart();

    const totalRooms = getCartItemCount();
    const subtotal = getCartTotal();
    const taxRate = 0.10;
    const taxAmount = subtotal * taxRate;
    const grandTotal = subtotal + taxAmount;

    if (cartItems.length === 0) {
        return (
            <div style={styles.emptyContainer}>
                <div style={styles.emptyCard}>
                    <div style={styles.emptyIcon}>🛒</div>
                    <h2 style={styles.emptyTitle}>Your Cart is Empty</h2>
                    <p style={styles.emptyText}>
                        Browse our rooms and add them to your cart to start booking.
                    </p>
                    <Link to="/rooms" style={styles.browseBtn}>
                        Browse Rooms
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.heading}>Your Cart</h1>
                <p style={styles.subtitle}>
                    {totalRooms} {totalRooms === 1 ? 'room' : 'rooms'} selected
                </p>
            </div>

            <div style={styles.layout}>
                {/* Cart Items */}
                <div style={styles.itemsSection}>
                    {cartItems.map((item) => (
                        <div key={item.room.id} style={styles.cartItem}>
                            <img
                                src={item.room.image || defaultRoomImg}
                                alt={item.room.title}
                                style={styles.itemImage}
                            />
                            <div style={styles.itemDetails}>
                                <div style={styles.itemTop}>
                                    <div>
                                        <h3 style={styles.itemTitle}>{item.room.title}</h3>
                                        <p style={styles.itemPrice}>RS {Number(item.room.price).toLocaleString()} / night</p>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.room.id)}
                                        style={styles.removeBtn}
                                        title="Remove from cart"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <p style={styles.itemDesc}>{item.room.description}</p>

                                <div style={styles.itemBottom}>
                                    <div style={styles.quantityControls}>
                                        <span style={styles.qtyLabel}>Rooms:</span>
                                        <button
                                            onClick={() => updateQuantity(item.room.id, item.quantity - 1)}
                                            style={styles.qtyBtn}
                                        >
                                            −
                                        </button>
                                        <span style={styles.qtyDisplay}>{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.room.id, item.quantity + 1)}
                                            style={styles.qtyBtn}
                                        >
                                            +
                                        </button>
                                    </div>
                                    <div style={styles.itemTotal}>
                                        RS {(Number(item.room.price) * item.quantity).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    <button onClick={clearCart} style={styles.clearCartBtn}>
                        🗑️ Clear Cart
                    </button>
                </div>

                {/* Order Summary Sidebar */}
                <div style={styles.summarySection}>
                    <div style={styles.summaryCard}>
                        <h3 style={styles.summaryTitle}>Order Summary</h3>

                        <div style={styles.summaryItems}>
                            {cartItems.map((item) => (
                                <div key={item.room.id} style={styles.summaryRow}>
                                    <span style={styles.summaryLabel}>
                                        {item.room.title} × {item.quantity}
                                    </span>
                                    <span style={styles.summaryValue}>
                                        RS {(Number(item.room.price) * item.quantity).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div style={styles.divider}></div>

                        <div style={styles.summaryRow}>
                            <span style={styles.summaryLabel}>Subtotal</span>
                            <span style={styles.summaryValue}>RS {subtotal.toLocaleString()}</span>
                        </div>
                        <div style={styles.summaryRow}>
                            <span style={styles.summaryLabel}>Taxes & Fees (10%)</span>
                            <span style={styles.summaryValue}>RS {taxAmount.toLocaleString()}</span>
                        </div>

                        <div style={styles.divider}></div>

                        <div style={styles.totalRow}>
                            <span style={styles.totalLabel}>Grand Total</span>
                            <span style={styles.totalValue}>RS {grandTotal.toLocaleString()}</span>
                        </div>

                        <button
                            onClick={() => navigate('/checkout')}
                            style={styles.checkoutBtn}
                        >
                            Proceed to Checkout →
                        </button>

                        <Link to="/rooms" style={styles.continueShoppingLink}>
                            ← Continue browsing rooms
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        padding: '36px 20px',
        maxWidth: '1200px',
        margin: '0 auto',
        minHeight: '60vh'
    },
    header: {
        marginBottom: '28px'
    },
    heading: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#1f2937',
        margin: '0 0 4px 0'
    },
    subtitle: {
        fontSize: '15px',
        color: '#6b7280',
        margin: 0
    },
    layout: {
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '32px',
        alignItems: 'start'
    },
    itemsSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    cartItem: {
        display: 'flex',
        gap: '16px',
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '16px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        transition: 'box-shadow 0.15s ease'
    },
    itemImage: {
        width: '140px',
        height: '110px',
        objectFit: 'cover',
        borderRadius: '10px',
        flexShrink: 0
    },
    itemDetails: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    itemTop: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start'
    },
    itemTitle: {
        margin: '0 0 4px 0',
        fontSize: '17px',
        fontWeight: '600',
        color: '#1f2937'
    },
    itemPrice: {
        margin: 0,
        fontSize: '14px',
        color: '#2563eb',
        fontWeight: '600'
    },
    itemDesc: {
        fontSize: '13px',
        color: '#6b7280',
        lineHeight: '1.4',
        margin: '8px 0',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
    },
    itemBottom: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '4px'
    },
    quantityControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '0',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        overflow: 'hidden'
    },
    qtyLabel: {
        fontSize: '13px',
        color: '#6b7280',
        fontWeight: '500',
        padding: '0 10px'
    },
    qtyBtn: {
        width: '34px',
        height: '34px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f4f6',
        border: 'none',
        cursor: 'pointer',
        fontSize: '17px',
        fontWeight: '600',
        color: '#374151',
        transition: 'background-color 0.15s ease'
    },
    qtyDisplay: {
        width: '36px',
        textAlign: 'center',
        fontWeight: '700',
        fontSize: '15px',
        color: '#1f2937',
        borderLeft: '1px solid #e5e7eb',
        borderRight: '1px solid #e5e7eb',
        padding: '5px 0'
    },
    itemTotal: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#1f2937'
    },
    removeBtn: {
        width: '30px',
        height: '30px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fef2f2',
        color: '#dc2626',
        border: '1px solid #fecaca',
        borderRadius: '6px',
        fontSize: '14px',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'background-color 0.15s ease'
    },
    clearCartBtn: {
        alignSelf: 'flex-start',
        padding: '8px 16px',
        backgroundColor: '#fff',
        color: '#dc2626',
        border: '1px solid #fecaca',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.15s ease'
    },
    summarySection: {
        position: 'sticky',
        top: '24px'
    },
    summaryCard: {
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
    },
    summaryTitle: {
        margin: '0 0 16px 0',
        fontSize: '18px',
        fontWeight: '700',
        color: '#1f2937',
        borderBottom: '1px solid #f3f4f6',
        paddingBottom: '12px'
    },
    summaryItems: {
        marginBottom: '12px'
    },
    summaryRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '8px'
    },
    summaryLabel: {
        fontSize: '14px',
        color: '#6b7280'
    },
    summaryValue: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#1f2937'
    },
    divider: {
        height: '1px',
        backgroundColor: '#e5e7eb',
        margin: '12px 0'
    },
    totalRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
    },
    totalLabel: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#1f2937'
    },
    totalValue: {
        fontSize: '20px',
        fontWeight: '700',
        color: '#2563eb'
    },
    checkoutBtn: {
        display: 'block',
        width: '100%',
        padding: '13px',
        backgroundColor: '#2563eb',
        color: '#fff',
        border: 'none',
        borderRadius: '10px',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        textAlign: 'center',
        transition: 'background-color 0.2s ease',
        marginBottom: '12px'
    },
    continueShoppingLink: {
        display: 'block',
        textAlign: 'center',
        fontSize: '13px',
        color: '#6b7280',
        textDecoration: 'none',
        fontWeight: '500'
    },
    // Empty state
    emptyContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        padding: '40px 20px'
    },
    emptyCard: {
        textAlign: 'center',
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        padding: '48px 40px',
        maxWidth: '420px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
    },
    emptyIcon: {
        fontSize: '48px',
        marginBottom: '16px'
    },
    emptyTitle: {
        fontSize: '22px',
        fontWeight: '700',
        color: '#1f2937',
        marginBottom: '8px'
    },
    emptyText: {
        fontSize: '14px',
        color: '#6b7280',
        lineHeight: '1.5',
        marginBottom: '24px'
    },
    browseBtn: {
        display: 'inline-block',
        padding: '12px 28px',
        backgroundColor: '#2563eb',
        color: '#fff',
        borderRadius: '10px',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '15px'
    }
};

export default Cart;
