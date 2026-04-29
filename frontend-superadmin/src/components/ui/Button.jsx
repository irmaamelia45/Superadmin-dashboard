import React from 'react';

const Button = React.forwardRef(({
    type = 'button',
    variant = 'primary',
    isLoading = false,
    children,
    className = '',
    disabled = false,
    ...props
}, ref) => {
    const baseStyles = 'w-full px-4 py-3 rounded-lg font-semibold transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variants = {
        primary: {
            backgroundColor: '#243a66',
            color: 'white'
        },
        outline: {
            backgroundColor: 'white',
            color: '#243a66',
            border: '1px solid #d9deea'
        },
        secondary: {
            backgroundColor: '#d9deea',
            color: '#243a66'
        },
    };

    const variantStyle = variants[variant] || variants.primary;

    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || isLoading}
            className={`${baseStyles} ${className}`}
            style={variantStyle}
            {...props}
        >
            {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading...
                </span>
            ) : (
                children
            )}
        </button>
    );
});

Button.displayName = 'Button';

export default Button;
