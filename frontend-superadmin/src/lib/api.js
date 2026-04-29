import { getAuth } from './auth';

export async function apiJson(endpoint, options = {}) {
    const {
        defaultErrorMessage = 'An error occurred',
        ...fetchOptions
    } = options;

    const auth = getAuth();
    const headers = {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
    };

    if (auth?.token) {
        headers['Authorization'] = `Bearer ${auth.token}`;
    }

    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${endpoint}`, {
            ...fetchOptions,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || defaultErrorMessage);
        }

        return data;
    } catch (error) {
        throw error;
    }
}
