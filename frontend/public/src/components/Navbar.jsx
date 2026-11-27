import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const Navbar = () => {
    const { getCartItemCount } = useCart();
    const cartCount = getCartItemCount();

    return (
        <div>
            <nav className='flex justify-between items-center p-[2rem] bg-black text-white'>
                <Link to="/">
                    <div>
                        <h2 className='font-bold text-2xl'>Niwahana <span className='text-lime-400'>Hotels</span></h2>
                    </div>
                </Link>
                <div>
                    <ul className='flex justify-between items-center gap-8'>
                        <Link to="/"><li className='font-bold text-lg cursor-pointer hover:text-lime-400 transition ease-in-out duration-300'>Home</li></Link>
                        <Link to="/rooms"><li className='font-bold text-lg cursor-pointer hover:text-lime-400 transition ease-in-out duration-300'>Rooms</li></Link>
                        <Link to='/contact'><li className='font-bold text-lg cursor-pointer hover:text-lime-400 transition ease-in-out duration-300'>Contact</li></Link>
                        <Link to="/cart" className='relative'>
                            <li className='font-bold text-lg cursor-pointer hover:text-lime-400 transition ease-in-out duration-300 flex items-center gap-1'>
                                🛒 Cart
                                {cartCount > 0 && (
                                    <span
                                        style={{
                                            position: 'absolute',
                                            top: '-8px',
                                            right: '-12px',
                                            backgroundColor: '#84cc16',
                                            color: '#000',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            width: '22px',
                                            height: '22px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 6px rgba(132,204,22,0.4)'
                                        }}
                                    >
                                        {cartCount}
                                    </span>
                                )}
                            </li>
                        </Link>
                    </ul>
                </div>
            </nav>
        </div>
    )
}

export default Navbar