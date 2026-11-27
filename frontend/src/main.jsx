import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { RoomProvider } from './context/RoomContext'
import { CartProvider } from './context/CartContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <RoomProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </RoomProvider>
    </BrowserRouter>
  </StrictMode>,
)
