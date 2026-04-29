import React, { useState } from 'react';

const Input = React.forwardRef(({
    label,
    error,
    className = '',
    type = 'text',
    showPasswordToggle = false,
    ...props
}, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="flex flex-col gap-2">
            {label && (
                <label className="text-sm font-medium" style={{ color: '#405b97' }}>
                    {label}
                </label>
            )}
            <div className="relative">
                <input
                    ref={ref}
                    type={showPassword ? 'text' : type}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-colors placeholder:text-slate-400 ${className}`}
                    style={{
                        backgroundColor: '#f9fafb',
                        borderColor: '#d9deea',
                        '--tw-ring-color': '#405b97'
                    }}
                    {...props}
                />
                {showPasswordToggle && type === 'password' && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 transition"
                        style={{ color: '#667cac' }}
                    >
                        {showPassword ? '👁' : '👁‍🗨'}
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
