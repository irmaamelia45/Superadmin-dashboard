const AUTH_KEY = 'auth';

export function saveAuth(auth) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export function getAuth() {
    const auth = localStorage.getItem(AUTH_KEY);
    return auth ? JSON.parse(auth) : null;
}

export function clearAuth() {
    localStorage.removeItem(AUTH_KEY);
}

export function isAuthenticated() {
    return !!getAuth()?.token;
}
