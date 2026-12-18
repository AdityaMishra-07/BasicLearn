
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react';

import { API } from '../api/axios';

// ==========================================
// 1. CREATE AUTH CONTEXT
// ==========================================

const AuthContext = createContext(null);

// ==========================================
// 2. AUTH PROVIDER
// ==========================================

export function AuthProvider({ children }) {

    // Authentication states
    const [token, setToken] = useState(
        () => localStorage.getItem('token')
    );

    const [admin, setAdmin] = useState(null);

    // True while checking an existing session
    const [loading, setLoading] = useState(
        () => Boolean(localStorage.getItem('token'))
    );

    // ==========================================
    // 3. CLEAR SESSION
    // ==========================================

    const clearSession = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('admin');

        setToken(null);
        setAdmin(null);
        setLoading(false);
    };

    // ==========================================
    // 4. SAVE SESSION
    // ==========================================

    const saveSession = (newToken, newAdmin) => {

        if (!newToken || !newAdmin) {
            throw new Error('Invalid authentication response');
        }

        localStorage.setItem('token', newToken);
        localStorage.setItem('admin', JSON.stringify(newAdmin));

        setToken(newToken);
        setAdmin(newAdmin);
        setLoading(false);
    };

    // ==========================================
    // 5. VERIFY EXISTING SESSION
    // ==========================================

    useEffect(() => {

        let ignore = false;

        const verifySession = async () => {

            // No token means user is logged out
            if (!token) {
                setAdmin(null);
                setLoading(false);
                return;
            }

            // Already authenticated in current context
            if (admin) {
                setLoading(false);
                return;
            }

            setLoading(true);

            try {

                // Verify JWT with backend
                const response = await API.auth.me();

                if (!ignore) {

                    const authenticatedAdmin = response.data.admin;

                    if (!authenticatedAdmin) {
                        throw new Error('Invalid admin session');
                    }

                    setAdmin(authenticatedAdmin);

                    localStorage.setItem(
                        'admin',
                        JSON.stringify(authenticatedAdmin)
                    );
                }

            } catch (error) {

                if (!ignore) {
                    clearSession();
                }

            } finally {

                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        verifySession();

        return () => {
            ignore = true;
        };

    }, [token, admin]);

    // ==========================================
    // 6. LOGIN
    // ==========================================

    const login = async (email, password) => {

        try {

            const response = await API.auth.login({
                email: email.trim().toLowerCase(),
                password,
            });

            const { token: newToken, admin: newAdmin } = response.data;

            saveSession(newToken, newAdmin);

            return response.data;

        } catch (error) {

            throw new Error(
                error.response?.data?.message || 'Login failed'
            );
        }
    };

    // ==========================================
    // 7. REGISTER
    // ==========================================

    const register = async (name, email, password) => {

        try {

            const response = await API.auth.register({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
            });

            const { token: newToken, admin: newAdmin } = response.data;

            saveSession(newToken, newAdmin);

            return response.data;

        } catch (error) {

            throw new Error(
                error.response?.data?.message || 'Registration failed'
            );
        }
    };

    // ==========================================
    // 8. LOGOUT
    // ==========================================

    const logout = () => {
        clearSession();
    };

    // ==========================================
    // 9. CONTEXT VALUES
    // ==========================================

    const isAuthenticated = Boolean(token && admin);

    const contextValue = {
        token,
        admin,
        loading,
        isAuthenticated,

        login,
        register,
        logout,
    };

    // ==========================================
    // 10. PROVIDER
    // ==========================================

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

// ==========================================
// 11. CUSTOM AUTH HOOK
// ==========================================

export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }

    return context;
}
