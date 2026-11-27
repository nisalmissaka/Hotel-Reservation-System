import React, { useState } from 'react';
import axios from 'axios';
import { User, Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../service/api';

const LoginPage = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: ''
    });
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatusMessage({ type: '', text: '' });

        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/login/`, formData);

            if (response.data.success) {
                setStatusMessage({
                    type: 'success',
                    text: response.data.message
                });

                localStorage.setItem('user', JSON.stringify(response.data.user));

                setTimeout(() => {
                    window.location.href = '/';
                }, 1500);
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Server connection failed!';
            setStatusMessage({
                type: 'error',
                text: errorMsg
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center font-sans relative"
            style={{
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.70), rgba(0, 0, 0, 0.80)), url('https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1920&q=80')`
            }}
        >
            {/* Login Glassmorphism Card */}
            <div className="w-full max-w-md bg-black/80 backdrop-blur-md border border-zinc-800 p-8 rounded-xl shadow-2xl z-10">

                {/* Branding & Title */}
                <div className="text-center mb-6">
                    <div className="text-2xl font-extrabold tracking-wide mb-1">
                        <span className="text-lime-500">Niwahana</span> <span className="text-lime-500">Hotels</span>
                    </div>
                    <span className="text-[10px] font-bold tracking-widest text-lime-400 uppercase">Authentication Portal</span>
                    <p className="text-xs text-zinc-400 mt-2">Enter your username and email to continue</p>
                </div>

                {/* Dynamic Alert Message */}
                {statusMessage.text && (
                    <div className={`mb-5 p-3 rounded-md text-xs font-medium text-center flex items-center justify-center gap-2 border ${statusMessage.type === 'error'
                        ? 'bg-red-900/80 text-red-200 border-red-700'
                        : 'bg-lime-900/80 text-lime-200 border-lime-700'
                        }`}>
                        {statusMessage.type === 'error' ? (
                            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        ) : (
                            <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0" />
                        )}
                        <span>{statusMessage.text}</span>
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Username Input */}
                    <div>
                        <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider mb-2">
                            Username
                        </label>
                        <div className="relative">
                            <User className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-500" />
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                className="w-full bg-zinc-900/90 border border-zinc-700 text-white text-sm rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-lime-500 transition-colors placeholder:text-zinc-600"
                                placeholder="e.g. nisal or admin"
                            />
                        </div>
                    </div>

                    {/* Email Input */}
                    <div>
                        <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider mb-2">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-500" />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full bg-zinc-900/90 border border-zinc-700 text-white text-sm rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-lime-500 transition-colors placeholder:text-zinc-600"
                                placeholder="e.g. nisal@gmail.com"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-lime-500 hover:bg-lime-600 text-black font-extrabold uppercase py-3 rounded-lg text-sm tracking-wider shadow-lg transition-all duration-200 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="windows-spinner" />
                                <span>Authenticating...</span>
                            </>
                        ) : (
                            <span>Login In </span>
                        )}
                    </button>
                </form>

                {/* Card Footer */}
                <div className="mt-6 pt-4 border-t border-zinc-800 text-center text-xs text-zinc-500">
                    Need assistance? <a href="#" className="text-lime-400 hover:underline">Contact Support</a>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;