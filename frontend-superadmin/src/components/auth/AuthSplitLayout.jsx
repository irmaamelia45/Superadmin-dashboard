import React from 'react';

export default function AuthSplitLayout({ title, description, panelDescription, children }) {
    return (
        <div className="flex items-center justify-center min-h-screen p-4" style={{ backgroundColor: '#fdfbf6' }}>
            {/* Main Container */}
            <div className="flex w-full max-w-6xl h-auto rounded-3xl overflow-hidden shadow-2xl">
                {/* Left Panel */}
                <div 
                    className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center text-white p-12"
                    style={{ background: 'linear-gradient(to bottom right, #243a66, #192a4d)' }}
                >
                    <div className="max-w-md w-full">
                        {/* Logo */}
                        <div className="flex items-center gap-4 mb-12">
                            <img src="/logo_pt.png" alt="Zavira Mecca Property" className="w-16 h-16 flex-shrink-0 object-contain" />
                            <div>
                                <div className="text-sm font-bold tracking-wider">ZAVIRA MECCA PROPERTY</div>
                                <div className="text-xs" style={{ color: '#b3bdd6' }}>Portal Sistem SuperAdmin</div>
                            </div>
                        </div>

                        <p className="text-base leading-relaxed mb-12" style={{ color: '#d9deea' }}>
                            {panelDescription}
                        </p>

                        {/* Login Options */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div 
                                className="rounded-2xl p-6 backdrop-blur-sm border"
                                style={{ 
                                    backgroundColor: 'rgba(64, 91, 151, 0.2)',
                                    borderColor: '#667cac'
                                }}
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#405b97' }}>🔒</div>
                                    <span className="text-xs uppercase tracking-wider font-medium" style={{ color: '#8c9dc1' }}>Segera Hadir</span>
                                </div>
                                <h3 className="text-base font-semibold mb-2" style={{ color: 'white' }}>Login Internal</h3>
                                <p className="text-sm mb-4" style={{ color: '#b3bdd6' }}>Sistem internal</p>
                                <a href="#" className="text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-1" style={{ color: '#f4b85d' }}>
                                    PLACEHOLDER <span>↗</span>
                                </a>
                            </div>

                            <div 
                                className="rounded-2xl p-6 backdrop-blur-sm border"
                                style={{ 
                                    backgroundColor: 'rgba(64, 91, 151, 0.2)',
                                    borderColor: '#667cac'
                                }}
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#405b97' }}>🛡️</div>
                                    <span className="text-xs uppercase tracking-wider font-medium" style={{ color: '#8c9dc1' }}>Segera Hadir</span>
                                </div>
                                <h3 className="text-base font-semibold mb-2" style={{ color: 'white' }}>Login Pemasaran</h3>
                                <p className="text-sm mb-4" style={{ color: '#b3bdd6' }}>Sistem Pemasaran </p>
                                <a href="#" className="text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-1" style={{ color: '#f4b85d' }}>
                                    PLACEHOLDER <span>↗</span>
                                </a>
                            </div>
                        </div>

                        <p className="text-xs" style={{ color: '#8c9dc1' }}>
                            Tombol akses internal dan pemasaran perumahan akan diaktifkan ke sistem terpisah pada tahap berikutnya.
                        </p>
                    </div>
                </div>

                {/* Right Panel - Form */}
                <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-12 bg-white">
                    <div className="w-full max-w-md">
                        <div className="text-xs uppercase tracking-widest font-semibold mb-2" style={{ color: '#667cac' }}>ZAVIRA MECCA PROPERTY</div>
                        <h1 className="text-4xl font-bold mb-4" style={{ color: '#243a66' }}>{title}</h1>
                        <p className="mb-8" style={{ color: '#667cac' }}>{description}</p>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
