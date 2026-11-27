import React, { createContext, useState, useEffect, useContext } from 'react';

export const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        try {
            const saved = localStorage.getItem('hms_cart_items');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('hms_cart_items', JSON.stringify(cartItems));
        } catch (e) {
            console.error("Failed to save cart to localStorage", e);
        }
    }, [cartItems]);

    const getRoomId = (room) => room?.id ?? room?._id ?? room?.pk;

    const addToCart = (room, quantity = 1) => {
        const rId = getRoomId(room);
        setCartItems(prev => {
            const existing = prev.find(item => getRoomId(item.room) === rId);
            if (existing) {
                return prev.map(item =>
                    getRoomId(item.room) === rId
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            return [...prev, { room, quantity }];
        });
    };

    const removeFromCart = (roomId) => {
        setCartItems(prev => prev.filter(item => getRoomId(item.room) !== roomId));
    };

    const updateQuantity = (roomId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(roomId);
            return;
        }
        setCartItems(prev =>
            prev.map(item =>
                getRoomId(item.room) === roomId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const updateCartRoom = (updatedRoom) => {
        const rId = getRoomId(updatedRoom);
        setCartItems(prev =>
            prev.map(item =>
                getRoomId(item.room) === rId
                    ? { ...item, room: { ...item.room, ...updatedRoom } }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => {
            return total + (Number(item.room.price || 0) * item.quantity);
        }, 0);
    };

    const getCartItemCount = () => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    };

    const isInCart = (roomId) => {
        return cartItems.some(item => getRoomId(item.room) === roomId);
    };

    const getItemQuantity = (roomId) => {
        const item = cartItems.find(item => getRoomId(item.room) === roomId);
        return item ? item.quantity : 0;
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            updateCartRoom,
            clearCart,
            getCartTotal,
            getCartItemCount,
            isInCart,
            getItemQuantity
        }}>
            {children}
        </CartContext.Provider>
    );
};
