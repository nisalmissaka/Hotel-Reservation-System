import React from 'react'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation, Navigate } from 'react-router-dom'
import HotelDetails from './pages/HotelDetails'
import Homepage from './pages/Homepage'
import Footer from './components/Footer'
import ContactPage from './components/ContactPage'
import Rooms from './components/Rooms'
import Cart from './components/Cart'
import HotelBookingCheckout from './components/HotelCheckout'
import ChackoutPage from './components/ChackoutPage'
import LoginPage from './components/LoginPage'


const App = () => {

  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path='/rooms' element={<Rooms />} />
        <Route path='/room/:id' element={<HotelDetails />} />
        <Route path='/contact' element={<ContactPage />} />
        <Route path='/cart' element={<Cart />} />
        <Route path="/checkout" element={<HotelBookingCheckout />} />
        <Route path="/chackout" element={<ChackoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App

