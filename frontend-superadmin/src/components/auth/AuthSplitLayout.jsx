import React from 'react';

function LockIcon() {
    return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
    );
}

function ShieldIcon() {
    return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3.5 19 6v5.5c0 4.4-2.85 7.45-7 9-4.15-1.55-7-4.6-7-9V6l7-2.5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
    );
}

function ArrowUpRightIcon() {
    return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 17 17 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M9 7h8v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

const accessCards = [
    {
        title: 'Login Internal',
        subtitle: 'Sistem internal',
        icon: <LockIcon />,
    },
    {
        title: 'Sistem Pemasaran',
        subtitle: 'Portal pemasaran',
        icon: <ShieldIcon />,
    },
];

export default function AuthSplitLayout({ title, description, panelDescription, children }) {
    return (
        <div className="flex min-h-screen items-center justify-center p-3 sm:p-4" style={{ backgroundColor: '#f4efe6' }}>
            <main className="grid w-full max-w-[1100px] overflow-hidden rounded-[26px] bg-white shadow-[0_20px_64px_-46px_rgba(25,42,77,0.72)] lg:min-h-[600px] lg:grid-cols-2">
                <aside className="overflow-hidden px-5 py-7 text-white sm:px-7 sm:py-8 lg:px-11 lg:py-10" style={{ backgroundColor: '#203766' }}>
                    <div className="flex min-h-full flex-col">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[17px] border border-white/15 bg-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                                <img src="/logo_pt.png" alt="Zavira Mecca Property" className="h-10 w-10 object-contain" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs font-semibold uppercase leading-4 tracking-[0.26em] text-[#f2d995] sm:text-[13px]">Zavira Mecca Property</div>
                                <div className="mt-1.5 text-sm font-medium text-[#c2ccdf] sm:text-[15px]">Portal pemasaran perumahan</div>
                            </div>
                        </div>

                        <p className="mt-8 max-w-lg text-base font-semibold leading-7 text-[#cbd5e8] lg:mt-14 lg:text-[17px] lg:leading-8">
                            {panelDescription}
                        </p>

                        <div className="mt-7 grid gap-3.5 sm:grid-cols-2 lg:mt-9">
                            {accessCards.map((card) => (
                                <div
                                    key={card.title}
                                    className="rounded-[16px] border-[0.5px] border-white/10 bg-white/[0.14] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:p-[18px]"
                                >
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="flex h-[42px] w-[42px] items-center justify-center rounded-[13px] border-[0.5px] border-white/12 bg-white/[0.13] text-[#f1d38c]">
                                            {card.icon}
                                        </div>
                                        <span className="rounded-full border-[0.5px] border-white/12 bg-white/[0.12] px-3 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.2em] text-[#cfd8ea]">
                                            Segera Hadir
                                        </span>
                                    </div>
                                    <h2 className="mt-5 text-base font-bold text-white">{card.title}</h2>
                                    <p className="mt-1.5 text-sm font-medium text-[#bdc7dc]">{card.subtitle}</p>
                                    <a
                                        href="#"
                                        onClick={(event) => event.preventDefault()}
                                        className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase leading-none tracking-[0.18em] text-[#f2d995] transition hover:text-white"
                                    >
                                        Placeholder
                                        <ArrowUpRightIcon />
                                    </a>
                                </div>
                            ))}
                        </div>

                        <p className="mt-7 max-w-lg text-xs font-medium leading-6 text-[#aeb9d1] lg:mt-auto lg:pt-9">
                            Tombol akses internal dan pemasaran akan diarahkan ke sistem.
                        </p>
                    </div>
                </aside>

                <section className="flex items-center justify-center bg-white px-5 py-8 sm:px-8 sm:py-9 lg:px-12 lg:py-11">
                    <div className="w-full max-w-[485px]">
                        <div className="text-xs font-semibold uppercase leading-none tracking-[0.3em] text-[#2f497f]">Zavira Mecca Property</div>
                        <h1 className="mt-5 text-[28px] font-bold leading-[1.16] text-[#172653] sm:text-[34px] lg:text-[39px]">{title}</h1>
                        <p className="mt-4 mb-7 max-w-[485px] text-sm font-normal leading-7 text-[#667897] sm:text-[15px] sm:leading-7">{description}</p>
                        {children}
                    </div>
                </section>
            </main>
        </div>
    );
}
