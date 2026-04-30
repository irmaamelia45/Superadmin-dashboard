<<<<<<< HEAD
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatDualBackendError, getLoginErrorMessage, getTimeoutErrorMessage } from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'
=======
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import AuthSplitLayout from '../components/auth/AuthSplitLayout';
import {
    formatDualBackendError,
    getLoginErrorMessage,
    getTimeoutErrorMessage,
} from '../api/client.js';
import { useAuth } from '../hooks/useAuth.js';
>>>>>>> e296fc71bdfd1fd29d6d0f8fa987d875e0b84915

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { clearSession, login } = useAuth();
    const successMessage = location.state?.message || (searchParams.get('reset') === 'success'
        ? 'Password berhasil diperbarui. Silakan login menggunakan password baru Anda.'
        : '');
    const emailInputRef = useRef(null);
    const passwordInputRef = useRef(null);

    useEffect(() => {
        // Pastikan form login selalu mulai dari kondisi kosong dan tidak memakai nilai default apa pun.
        const clearCredentials = () => {
            setEmail('');
            setPassword('');
            if (emailInputRef.current) emailInputRef.current.value = '';
            if (passwordInputRef.current) passwordInputRef.current.value = '';
        };

        clearCredentials();
        const timer = window.setTimeout(clearCredentials, 120);

        return () => window.clearTimeout(timer);
    }, []);

<<<<<<< HEAD
    try {
      await login(form)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      if (!requestError.response && requestError.code === 'ECONNABORTED') {
        setError(getTimeoutErrorMessage())
      } else {
        setError(formatDualBackendError(requestError, getLoginErrorMessage()))
      }
    } finally {
      setLoading(false)
    }
  }
=======
    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
>>>>>>> e296fc71bdfd1fd29d6d0f8fa987d875e0b84915

        try {
            await login({
                email,
                password,
                device_name: 'web',
            });

            navigate('/dashboard', { replace: true });
        } catch (err) {
            clearSession();
            if (!err.response && err.code === 'ECONNABORTED') {
                setError(getTimeoutErrorMessage());
            } else {
                setError(formatDualBackendError(err, getLoginErrorMessage()));
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthSplitLayout
            title="Masuk ke akun Anda"
            description="Kelola semua aspek dengan akses penuh. Masukkan email dan password Anda untuk mengakses dashboard superadmin."
            panelDescription="Kontrol penuh sistem Zavira Mecca Property dengan mudah."
        >
            <form onSubmit={handleLogin} className="space-y-[18px]" autoComplete="off">
                <input type="text" name="fake_username" autoComplete="username" className="hidden" tabIndex={-1} aria-hidden="true" />
                <input type="password" name="fake_password" autoComplete="new-password" className="hidden" tabIndex={-1} aria-hidden="true" />

                <Input
                    label="Email"
                    type="email"
                    placeholder="nama@email.com"
                    name="login_email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    ref={emailInputRef}
                    required
                />
                <Input
                    label="Password"
                    type="password"
                    placeholder="Masukkan password"
                    name="login_password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    ref={passwordInputRef}
                    required
                    showPasswordToggle={true}
                />

                {successMessage && (
                    <div className="rounded-[14px] border px-4 py-3 text-sm font-medium" style={{ backgroundColor: '#f0fdf4', borderColor: '#22c55e', color: '#15803d' }}>
                        {successMessage}
                    </div>
                )}
                {error && (
                    <div className="rounded-[14px] border px-4 py-3 text-sm font-medium" style={{ backgroundColor: '#fef2f2', borderColor: '#ef4444', color: '#991b1b' }}>
                        {error}
                    </div>
                )}

                <div className="flex items-center justify-between gap-4 text-[13px] sm:text-sm">
                    <label className="flex items-center gap-3 font-normal text-[#52617a]">
                        <input
                            type="checkbox"
                            className="h-5 w-5 rounded-[4px]"
                            style={{ borderColor: '#8a93a3', accentColor: '#2f497f' }}
                        />
                        <span>Ingat saya</span>
                    </label>
                    <a href="/auth/forgot-password" className="shrink-0 font-semibold text-[#2f497f] transition hover:text-[#172653]">
                        Lupa Password?
                    </a>
                </div>

                <Button
                    type="submit"
                    isLoading={isLoading}
                >
                    Masuk
                </Button>

            </form>
        </AuthSplitLayout>
    );
}
