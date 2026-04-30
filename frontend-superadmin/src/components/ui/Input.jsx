import React, { useState } from 'react';

function EyeIcon() {
    return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M2.75 12s3.35-6 9.25-6 9.25 6 9.25 6-3.35 6-9.25 6-9.25-6-9.25-6Z" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.9" />
        </svg>
    );
}

function EyeOffIcon() {
    return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M9.9 5.35A10.3 10.3 0 0 1 12 5c5.9 0 9.25 6 9.25 6a15.1 15.1 0 0 1-3.05 3.65" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6.28 6.82C4.06 8.32 2.75 11 2.75 11s3.35 6 9.25 6c1.1 0 2.12-.21 3.05-.57" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

const Input = React.forwardRef(({
    label,
    error,
    className = '',
    type = 'text',
    showPasswordToggle = false,
    style = {},
    ...props
}, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputType = showPassword ? 'text' : type;

    return (
        <div className="flex flex-col gap-2">
            {label && (
                <label className="text-sm font-medium leading-5 text-[#37445a]">
                    {label}
                </label>
            )}
            <div className="relative">
                <input
                    ref={ref}
                    type={inputType}
                    className={`h-[50px] w-full rounded-[12px] border px-4 py-3 text-sm font-medium text-[#172653] transition placeholder:text-[#98a3b7] focus:border-transparent focus:outline-none focus:ring-2 sm:text-[15px] ${showPasswordToggle ? 'pr-11' : ''} ${className}`}
                    style={{
                        backgroundColor: '#ffffff',
                        borderColor: '#dce4f0',
                        '--tw-ring-color': '#2f497f',
                        ...style,
                    }}
                    {...props}
                />
                {showPasswordToggle && type === 'password' && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#7a879d] transition hover:bg-slate-50 hover:text-[#2f497f] focus:outline-none focus:ring-2 focus:ring-[#d9deea]"
                        aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                )}
            </div>
            {error && (
                <span className="text-sm text-red-600">{error}</span>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
