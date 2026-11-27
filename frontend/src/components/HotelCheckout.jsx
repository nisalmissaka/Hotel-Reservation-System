import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import defaultRoomImg from '../assets/room.png';
import { API_BASE_URL } from '../service/api';
import {
  ArrowLeft,
  Calendar,
  Coffee,
  Car,
  CheckCircle2,
  ShieldCheck,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

export default function HotelBookingCheckout() {
  const navigate = useNavigate();
  const { cartItems, updateQuantity, removeFromCart, clearCart, getCartItemCount } = useCart();

  const [nights, setNights] = useState(3);
  const [dates, setDates] = useState('Oct 15, 2026 – Oct 18, 2026');

  const [guestInfo, setGuestInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: ''
  });

  const [addBreakfast, setAddBreakfast] = useState(true);
  const [addAirportPickup, setAddAirportPickup] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [newCheckIn, setNewCheckIn] = useState('');
  const [newCheckOut, setNewCheckOut] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvc: ''
  });

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const roomSubtotal = cartItems.reduce((total, item) => {
    return total + (Number(item.room.price) * item.quantity * nights);
  }, 0);

  const totalRooms = getCartItemCount();
  const breakfastTotal = addBreakfast ? 15 * nights * totalRooms : 0;
  const pickupTotal = addAirportPickup ? 30 : 0;
  const totalSubtotal = roomSubtotal + breakfastTotal + pickupTotal;

  const taxRate = 0.10;
  const taxAmount = totalSubtotal * taxRate;
  const grandTotal = totalSubtotal + taxAmount;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setGuestInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveDates = () => {
    if (newCheckIn && newCheckOut) {
      const start = new Date(newCheckIn);
      const end = new Date(newCheckOut);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        const formattedStart = start.toLocaleDateString('en-US', options);
        const formattedEnd = end.toLocaleDateString('en-US', options);

        setDates(`${formattedStart} – ${formattedEnd}`);
        setNights(diffDays);
        setShowCalendar(false);
      } else {
        alert("Check-out date must be after check-in date!");
      }
    } else {
      alert("Please select both dates!");
    }
  };

  const handleConfirmBooking = async () => {

    if (!guestInfo.firstName || !guestInfo.lastName || !guestInfo.email || !guestInfo.phone) {
      alert('Please fill in all guest details!');
      return;
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    if (paymentMethod === 'card' && (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvc)) {
      alert('Please fill in all card details!');
      return;
    }

    setIsSubmitting(true);

    try {
      const bookingData = {
        first_name: guestInfo.firstName.trim(),
        last_name: guestInfo.lastName.trim(),
        email: guestInfo.email.trim(),
        phone: guestInfo.phone.trim(),
        special_request: guestInfo.specialRequests || '',
        breakfist_included: Boolean(addBreakfast),
        airport_pickup: Boolean(addAirportPickup),
        payment_method: paymentMethod === 'card' ? 'card' : 'PAY_AT_HOTEL',
        nights: Number(nights) || 1,
        check_in_date: newCheckIn || null,
        check_out_date: newCheckOut || null,
        grand_total: Number(grandTotal || 0).toFixed(2),
        rooms: cartItems.map(item => ({
          room_id: Number(item.room?.id || item.room?._id || item.room?.pk),
          room_title: item.room?.title || item.room?.name || 'Selected Room',
          room_price: Number(item.room?.price || 0).toFixed(2),
          quantity: Number(item.quantity) || 1
        }))
      };

      const response = await fetch(`${API_BASE_URL}/api/bookings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (response.ok) {
        setBookingSuccess(true);
        clearCart();
      } else {
        const errorData = await response.json();
        alert('Booking failed: ' + JSON.stringify(errorData));
      }
    } catch (error) {
      alert('Error connecting to server: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-[#F7F2E7] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-600 text-sm mb-6">
            Thank you, {guestInfo.firstName}! Your booking has been confirmed.
            A confirmation email will be sent to {guestInfo.email}.
          </p>
          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total Rooms</span>
              <span className="font-semibold">{totalRooms}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Stay Duration</span>
              <span className="font-semibold">{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Payment</span>
              <span className="font-semibold">{paymentMethod === 'card' ? 'Online (Card)' : 'Pay at Hotel'}</span>
            </div>
            <div className="flex justify-between text-sm border-t pt-2 mt-2">
              <span className="text-gray-500 font-semibold">Grand Total</span>
              <span className="font-bold text-[#0066CC]">RS {grandTotal.toLocaleString()}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-[#0066CC] hover:bg-blue-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F7F2E7] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
          <div className="text-5xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
          <p className="text-gray-600 text-sm mb-6">
            Add some rooms to your cart before proceeding to checkout.
          </p>
          <button
            onClick={() => navigate('/rooms')}
            className="w-full py-3 bg-[#0066CC] hover:bg-blue-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Browse Rooms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F2E7] text-gray-800 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between pb-6">
        <button
          onClick={() => navigate('/cart')}
          className="flex items-center gap-2 text-sm text-gray-700 hover:text-black font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </button>
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 text-center flex-1 pr-24">
          Hotel Booking Checkout
        </h1>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-3">
            1. Order Summary (Your Selections)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 font-medium text-gray-900 text-base">
              Stay Summary Header
            </div>
            <div className="md:col-span-8 bg-[#FAF6EE] border border-[#E3D9C6] rounded-xl p-4 flex items-center justify-between shadow-sm relative">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-gray-200">
                  <Calendar className="w-5 h-5 text-gray-700" />
                </div>
                <span className="font-semibold text-gray-800 text-sm md:text-base">
                  {dates} ({nights} {nights === 1 ? 'Night' : 'Nights'})
                </span>
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowCalendar(!showCalendar)}
                  className="text-blue-700 hover:underline text-sm font-semibold cursor-pointer"
                >
                  Edit Dates
                </button>

                {showCalendar && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-50">
                    <div className="text-sm font-bold text-gray-800 mb-3">Select New Dates</div>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Check-In</label>
                        <input
                          type="date"
                          value={newCheckIn}
                          onChange={(e) => setNewCheckIn(e.target.value)}
                          className="w-full text-sm border border-gray-300 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Check-Out</label>
                        <input
                          type="date"
                          value={newCheckOut}
                          onChange={(e) => setNewCheckOut(e.target.value)}
                          className="w-full text-sm border border-gray-300 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 mt-4">
                      <button
                        onClick={() => setShowCalendar(false)}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveDates}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Selected Rooms from Cart */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 font-medium text-gray-900 text-base">
              Selected Rooms ({totalRooms})
            </div>
            <div className="md:col-span-8 space-y-3">
              {cartItems.map((item) => (
                <div key={item.room.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 shadow-sm">
                  <img
                    src={item.room.image || defaultRoomImg}
                    alt={item.room.title}
                    className="w-20 h-16 object-cover rounded-lg border border-gray-200"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold text-sm text-gray-900">{item.room.title}</h4>
                    <p className="text-xs text-gray-600 font-medium">RS {Number(item.room.price).toLocaleString()} / night</p>
                  </div>
                  <div className="flex items-center gap-1 border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.room.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-base cursor-pointer border-none"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-bold text-sm text-gray-900 border-l border-r border-gray-200 py-1">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.room.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-base cursor-pointer border-none"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <div className="font-bold text-sm text-gray-900">
                      RS {(Number(item.room.price) * item.quantity * nights).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {item.quantity} × {nights}N
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.room.id)}
                    className="text-red-400 hover:text-red-600 text-sm cursor-pointer bg-transparent border-none"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 font-medium text-gray-900 text-base">
              2. Stay & Guest Details
            </div>
            <div className="md:col-span-8 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={guestInfo.firstName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={guestInfo.lastName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={guestInfo.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={guestInfo.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Special Requests (Optional)
                </label>
                <textarea
                  name="specialRequests"
                  rows="3"
                  value={guestInfo.specialRequests}
                  onChange={handleInputChange}
                  placeholder="E.g. High floor, late check-in, dietary needs..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 font-medium text-gray-900 text-base">
              3. Enhance Your Stay
            </div>
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setAddBreakfast(!addBreakfast)}
                className={`cursor-pointer border rounded-2xl p-4 flex items-center gap-3 transition-all ${addBreakfast
                  ? 'bg-white border-blue-600 ring-2 ring-blue-600/20'
                  : 'bg-white/80 border-gray-200 hover:border-gray-300'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={addBreakfast}
                  readOnly
                  className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                />
                <div className="p-2 bg-[#EFE3D3] rounded-lg">
                  <Coffee className="w-5 h-5 text-gray-800" />
                </div>
                <div>
                  <div className="font-semibold text-sm text-gray-900">Daily Breakfast</div>
                  <div className="text-xs text-gray-600 font-medium">(+RS 15 / room / day)</div>
                </div>
              </div>

              <div
                onClick={() => setAddAirportPickup(!addAirportPickup)}
                className={`cursor-pointer border rounded-2xl p-4 flex items-center gap-3 transition-all ${addAirportPickup
                  ? 'bg-white border-blue-600 ring-2 ring-blue-600/20'
                  : 'bg-white/80 border-gray-200 hover:border-gray-300'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={addAirportPickup}
                  readOnly
                  className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                />
                <div className="p-2 bg-[#EFE3D3] rounded-lg">
                  <Car className="w-5 h-5 text-gray-800" />
                </div>
                <div>
                  <div className="font-semibold text-sm text-gray-900">Airport Pickup</div>
                  <div className="text-xs text-gray-600 font-medium">(+RS 30)</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 font-medium text-gray-900 text-base">
              4. Payment Method & Confirmation
            </div>
            <div className="md:col-span-8 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 text-sm font-semibold rounded-lg transition-all ${paymentMethod === 'card'
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    Pay Online Now (Card)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('hotel')}
                    className={`py-2 text-sm font-semibold rounded-lg transition-all ${paymentMethod === 'hotel'
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    Pay at Hotel
                  </button>
                </div>
              </div>

              {paymentMethod === 'card' ? (
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="Enter Card Number"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">MM/YY</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">CVC</label>
                      <input
                        type="text"
                        placeholder="CVC"
                        value={cardDetails.cvc}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvc: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800">
                  You can pay with credit card or cash upon arrival at the hotel front desk.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Order Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-6 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">Order Summary</h3>
              <button
                onClick={() => setIsSummaryCollapsed(!isSummaryCollapsed)}
                className="text-gray-500 hover:text-gray-700"
              >
                {isSummaryCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
              </button>
            </div>

            {!isSummaryCollapsed && (
              <>
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.room.id} className="flex gap-3 items-center">
                      <img
                        src={item.room.image || defaultRoomImg}
                        alt={item.room.title}
                        className="w-16 h-12 object-cover rounded-lg border border-gray-200"
                      />
                      <div className="flex-1">
                        <h4 className="font-bold text-sm text-gray-900">{item.room.title}</h4>
                        <p className="text-xs text-gray-600 font-medium">
                          {item.quantity} {item.quantity === 1 ? 'Room' : 'Rooms'} × {nights} {nights === 1 ? 'Night' : 'Nights'}
                        </p>
                      </div>
                      <span className="font-bold text-sm text-gray-900">
                        RS {(Number(item.room.price) * item.quantity * nights).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center text-sm pt-2">
                  <span className="font-semibold text-gray-800">Subtotal ({totalRooms} rooms)</span>
                  <span className="font-bold text-gray-900">RS {roomSubtotal.toLocaleString()}</span>
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Promo Code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    className="px-4 py-1.5 bg-[#EFE3D3] hover:bg-[#e4d5c2] text-gray-800 font-medium text-sm rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </div>

                <hr className="border-gray-200 my-2" />

                <div className="space-y-1.5 text-sm">
                  {cartItems.map((item) => (
                    <div key={item.room.id} className="flex justify-between text-gray-700">
                      <span>{item.room.title} (RS {Number(item.room.price).toLocaleString()} × {item.quantity} × {nights}N)</span>
                      <span className="font-medium">RS {(Number(item.room.price) * item.quantity * nights).toLocaleString()}</span>
                    </div>
                  ))}

                  {addBreakfast && (
                    <div className="flex justify-between text-gray-600 text-xs">
                      <span>Daily Breakfast (RS 15 × {totalRooms} rooms × {nights}N)</span>
                      <span>+RS {breakfastTotal.toLocaleString()}</span>
                    </div>
                  )}

                  {addAirportPickup && (
                    <div className="flex justify-between text-gray-600 text-xs">
                      <span>Airport Pickup</span>
                      <span>+RS {pickupTotal.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-700">
                    <span>Taxes & Fees (10%)</span>
                    <span className="font-medium">RS {taxAmount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                  <span className="text-base font-bold text-gray-900">Grand Total</span>
                  <span className="text-xl font-bold text-[#0066CC]">
                    RS {grandTotal.toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={handleConfirmBooking}
                  disabled={isSubmitting}
                  className={`w-full py-3 ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#0066CC] hover:bg-blue-700 cursor-pointer'} text-white font-bold rounded-xl shadow-sm transition-colors text-sm md:text-base`}
                >
                  {isSubmitting ? 'Processing...' : 'Confirm & Pay Now'}
                </button>

                <div className="space-y-1 pt-2">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-gray-700 font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>100% Secure Checkout</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-xs text-gray-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Free Cancellation before check-in</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}