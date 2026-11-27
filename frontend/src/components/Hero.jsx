import React from 'react'
import bgImage from "../assets/hotel.png"
const Hero = () => {
  return (
    <div className='relative h-[100vh] w-full bg-cover bg-center bg-no-repeat' style={{ backgroundImage: `url(${bgImage})` }}>
      <div className='absolute inset-0 bg-gray-900 opacity-50 z-10'></div>
      <div className='relative z-20 flex flex-col items-center justify-center h-full text-center text-white px-4 py-8'>
        <h2 className='text-lg mb-4 tracking-widest uppercase'>Where Luxury Meets Diner</h2>
        <h1 className='text-4xl font-bold mb-6'>NIWAHANA HOTEL</h1>
        {/* <button className='bg-lime-500 text-black font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition'>BOOK YOUR ROOM</button> */}
      </div>
    </div>
  )
}

export default Hero