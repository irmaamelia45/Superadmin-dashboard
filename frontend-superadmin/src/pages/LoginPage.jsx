import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import AuthSplitLayout from '../components/auth/AuthSplitLayout';
import { apiJson } from '../lib/api';
import { clearAuth, saveAuth } from '../lib/auth';

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const successMessage = location.state?.message || (searchParams.get('reset') === 'success'
        ? 'Password berhasil diperbarui. Silakan login menggunakan password baru Anda.'
        : '');
    const emailInputRef = useRef(null);
    const passwordInputRef = useRef(null);

    useEffect(() => {
        clearAuth();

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

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const data = await apiJson('/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                    device_name: 'web',
                }),
                defaultErrorMessage: 'Login gagal.',
            });

            saveAuth({
                token: data.token,
                user: data.user,
            });

            if (data?.user?.role === 'admin' || data?.user?.role === 'superadmin') {
                navigate('/admin');
            } else {
                const redirectTo = location.state?.from?.pathname || '/akun';
                navigate(redirectTo);
            }
        } catch (err) {
            clearAuth();
            setError(err.message || 'Login gagal.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthSplitLayout
            title="Masuk ke akun Anda"
            description="Kelola semua aspek portal superadmin dengan akses penuh. Masukkan email dan password Anda untuk mengakses dashboard superadmin."
            panelDescription="Kontrol penuh sistem Zavira Mecca Property. Kelola data master, monitor aktivitas, analisis laporan dan penjualan dengan mudah."
        >
            <form onSubmit={handleLogin} className="space-y-5" autoComplete="off">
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
                    <div className="rounded-xl border px-4 py-3 text-sm mb-4" style={{ backgroundColor: '#f0fdf4', borderColor: '#22c55e', color: '#15803d' }}>
                        {successMessage}
                    </div>
                )}
                {error && (
                    <div className="rounded-xl border px-4 py-3 text-sm mb-4" style={{ backgroundColor: '#fef2f2', borderColor: '#ef4444', color: '#991b1b' }}>
                        {error}
                    </div>
                )}

                <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex items-center gap-3" style={{ color: '#667cac' }}>
                        <input
                            type="checkbox"
                            className="h-5 w-5 rounded"
                            style={{ borderColor: '#d9deea', accentColor: '#243a66' }}
                        />
                        <span>Ingat saya</span>
                    </label>
                    <a href="/auth/forgot-password" className="font-medium transition" style={{ color: '#667cac' }}>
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