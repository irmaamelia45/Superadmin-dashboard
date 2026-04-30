import React from 'react';

const Button = React.forwardRef(({
    type = 'button',
    variant = 'primary',
    isLoading = false,
    children,
    className = '',
    disabled = false,
    style = {},
    ...props
}, ref) => {
    const baseStyles = 'flex h-[50px] w-full items-center justify-center rounded-[12px] px-4 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#d9deea] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]';

    const variants = {
        primary: {
            backgroundColor: '#2f4f8d',
            color: 'white',
        },
        outline: {
            backgroundColor: '#ffffff',
            color: '#172653',
            border: '1px solid #cbd7ea',
        },
        secondary: {
            backgroundColor: '#d9deea',
            color: '#243a66',
        },
    };

    const variantStyle = variants[variant] || variants.primary;

    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || isLoading}
            className={`${baseStyles} ${className}`}
            style={{ ...variantStyle, ...style }}
            {...props}
        >
            {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                    <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Memproses...
                </span>
            ) : (
                children
            )}
        </button>
    );
});

Button.displayName = 'Button';

export default Button;
