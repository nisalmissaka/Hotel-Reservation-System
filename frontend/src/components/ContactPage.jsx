import axios from 'axios'
import React, { useState } from 'react'
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock } from 'react-icons/fa'
import { API_BASE_URL } from '../service/api'

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    guests: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatusMessage({ text: '', type: '' })

    try {
      const payload = {
        full_name: formData.name,
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone,
        number_of_guests: formData.guests || '1',
        guests: formData.guests || '1',
        subject: formData.guests ? `Inquiry for ${formData.guests} guests` : 'General Inquiry',
        message: formData.message,
      }

      await axios.post(`${API_BASE_URL}/api/contact/`, payload)

      setStatusMessage({
        text: 'Your message was sent successfully! We will get back to you soon.',
        type: 'success',
      })
      setFormData({ name: '', email: '', phone: '', guests: '', message: '' })
      setTimeout(() => setStatusMessage({ text: '', type: '' }), 5000)
    } catch (error) {
      console.error('Contact form submission error:', error)
      const errorMsg =
        error.response?.data?.message ||
        (error.response?.data && typeof error.response.data === 'object'
          ? Object.values(error.response.data).flat().join(' ')
          : null) ||
        'Failed to send message. Please try again.'

      setStatusMessage({
        text: errorMsg,
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const contactInfo = [
    {
      icon: <FaPhone className='text-2xl text-lime-400' />,
      title: 'Phone',
      details: ['+94 11 234 5678', '+94 76 445 6476'],
    },
    {
      icon: <FaEnvelope className='text-2xl text-lime-400' />,
      title: 'Email',
      details: ['info@niwahana.com', 'reservations@niwahana.com'],
    },
    {
      icon: <FaMapMarkerAlt className='text-2xl text-lime-400' />,
      title: 'Address',
      details: ['123 Galle Road, Colombo 03,', 'Sri Lanka'],
    },
    {
      icon: <FaClock className='text-2xl text-lime-400' />,
      title: 'Working Hours',
      details: ['Mon - Fri: 8:00 AM - 10:00 PM', 'Sat - Sun: 9:00 AM - 8:00 PM'],
    },
  ]

  return (
    <section className='bg-black text-white py-20 px-6 md:px-16'>
      <div className='text-center mb-14'>
        <p className='text-lime-400 font-semibold uppercase tracking-widest text-sm mb-2'>
          Get In Touch
        </p>
        <h2 className='text-4xl md:text-5xl font-bold'>
          Contact <span className='text-lime-400'>Us</span>
        </h2>
        <p className='text-gray-400 mt-4 max-w-xl mx-auto text-sm'>
          Have a question or need a reservation? Our team at Niwahana Hotels is here to help you around the clock.
        </p>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16'>
        {contactInfo.map((item, idx) => (
          <div
            key={idx}
            className='border border-gray-800 rounded-2xl p-6 flex flex-col items-center text-center gap-3 hover:border-lime-400 transition-all duration-300'
          >
            <div className='bg-gray-900 p-4 rounded-full'>{item.icon}</div>
            <h3 className='font-bold text-lg'>{item.title}</h3>
            {item.details.map((line, i) => (
              <p key={i} className='text-gray-400 text-sm leading-relaxed'>{line}</p>
            ))}
          </div>
        ))}
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-10'>
        <div className='bg-gray-900 rounded-2xl p-8 border border-gray-800'>
          <h3 className='text-2xl font-bold mb-6'>
            Send Us a <span className='text-lime-400'>Message</span>
          </h3>

          {statusMessage.text && (
            <div
              className={`mb-5 font-semibold rounded-xl px-4 py-3 text-sm text-center transition-all ${statusMessage.type === 'success'
                  ? 'bg-lime-400 text-black'
                  : 'bg-red-500/20 border border-red-500 text-red-300'
                }`}
            >
              {statusMessage.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div className='flex flex-col gap-1'>
                <label className='text-xs text-gray-400 font-medium'>Full Name</label>
                <input
                  type='text'
                  name='name'
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder='John Doe'
                  className='bg-black border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-lime-400 transition-colors duration-200 placeholder-gray-600'
                />
              </div>
              <div className='flex flex-col gap-1'>
                <label className='text-xs text-gray-400 font-medium'>Email Address</label>
                <input
                  type='email'
                  name='email'
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder='john@example.com'
                  className='bg-black border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-lime-400 transition-colors duration-200 placeholder-gray-600'
                />
              </div>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div className='flex flex-col gap-1'>
                <label className='text-xs text-gray-400 font-medium'>Phone Number</label>
                <input
                  type='tel'
                  name='phone'
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder='+94 77 000 0000'
                  className='bg-black border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-lime-400 transition-colors duration-200 placeholder-gray-600'
                />
              </div>
              <div className='flex flex-col gap-1'>
                <label className='text-xs text-gray-400 font-medium'>Number of Guests</label>
                <input
                  type='number'
                  name='guests'
                  value={formData.guests}
                  onChange={handleChange}
                  placeholder='1'
                  min='1'
                  className='bg-black border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-lime-400 transition-colors duration-200 placeholder-gray-600'
                />
              </div>
            </div>
            <div className='flex flex-col gap-1'>
              <label className='text-xs text-gray-400 font-medium'>Message</label>
              <textarea
                name='message'
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder='Write your message here...'
                className='bg-black border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-lime-400 transition-colors duration-200 placeholder-gray-600 resize-none'
              />
            </div>
            <button
              type='submit'
              disabled={loading}
              className={`bg-lime-400 text-black font-bold py-3 rounded-xl transition-colors duration-300 mt-2 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-lime-300'
                }`}
            >
              {loading ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className='rounded-2xl overflow-hidden border border-gray-800 min-h-96'>
          <iframe
            title='Niwahana Hotels Location'
            src='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.7985784736673!2d79.84907841477247!3d6.921837920200836!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae259273c5e6e5f%3A0x4a9d22e1f5ccee1d!2sGalle%20Rd%2C%20Colombo!5e0!3m2!1sen!2slk!4v1680000000000!5m2!1sen!2slk'
            width='100%'
            height='100%'
            style={{ border: 0, minHeight: '400px' }}
            allowFullScreen=''
            loading='lazy'
            referrerPolicy='no-referrer-when-downgrade'
          />
        </div>
      </div>
    </section>
  )
}

export default ContactPage
