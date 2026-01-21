const API_URL = 'http://localhost:4000';

export const api = async (endpoint: string, options: RequestInit = {}) => {
    let token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    let response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

    if (response.status === 403 || response.status === 401) {
        // Attempt refresh
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });

            if (refreshRes.ok) {
                const data = await refreshRes.json();
                localStorage.setItem('accessToken', data.accessToken);
                localStorage.setItem('refreshToken', data.refreshToken);

                // Retry original request
                const newHeaders = {
                    ...headers,
                    Authorization: `Bearer ${data.accessToken}`,
                };
                response = await fetch(`${API_URL}${endpoint}`, { ...options, headers: newHeaders });
            } else {
                // Logout if refresh fails
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
            }
        } else {
            // No refresh token, redirect to login if we are not already there
            if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
                window.location.href = '/login';
            }
        }
    }

    return response;
};
