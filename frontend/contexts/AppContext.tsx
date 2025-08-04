import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback, useMemo } from 'react';
import { jwtDecode } from 'jwt-decode';

type Theme = 'light' | 'dark';
type Language = 'en' | 'vi';

interface User {
    id: string;
    username: string;
}

interface DecodedToken extends User {
    exp: number;
}

interface AppContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    lang: Language;
    setLang: (lang: Language) => void;
    t: (key: string) => string;
    isTranslationsLoaded: boolean;
    user: User | null;
    token: string | null;
    login: (token: string, rememberMe: boolean) => void;
    logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');
    const [lang, setLang] = useState<Language>(() => (localStorage.getItem('lang') as Language) || 'en');
    const [translations, setTranslations] = useState<Record<Language, any>>({ en: {}, vi: {} });
    const [isTranslationsLoaded, setIsTranslationsLoaded] = useState(false);
    
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(() => localStorage.getItem('zenith-token') || sessionStorage.getItem('zenith-token'));

    const logout = useCallback(() => {
        localStorage.removeItem('zenith-token');
        sessionStorage.removeItem('zenith-token');
        setToken(null);
        setUser(null);
    }, []);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    useEffect(() => {
        localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        if (token) {
            try {
                const decodedToken: DecodedToken = jwtDecode(token);
                 // Check token expiration
                const currentTime = Date.now() / 1000;
                if (decodedToken.exp < currentTime) {
                    console.log("Token expired, logging out.");
                    logout();
                } else {
                    setUser({ id: decodedToken.id, username: decodedToken.username });
                }
            } catch (error) {
                console.error("Invalid token found.", error);
                logout();
            }
        } else {
            setUser(null);
        }
    }, [token, logout]);

    useEffect(() => {
        const fetchTranslations = async () => {
            try {
                // Correct path relative to the root index.html
                const [enRes, viRes] = await Promise.all([
                    fetch('/frontend/locales/en.json'),
                    fetch('/frontend/locales/vi.json')
                ]);
                
                if (!enRes.ok || !viRes.ok) {
                    throw new Error('Failed to fetch translation files');
                }

                const [enData, viData] = await Promise.all([enRes.json(), viRes.json()]);

                setTranslations({ en: enData, vi: viData });
                setIsTranslationsLoaded(true);
            } catch (error) {
                console.error("Could not load translations:", error);
            }
        };

        fetchTranslations();
    }, []);

    const t = useCallback((key: string): string => {
        return translations[lang]?.[key] || key;
    }, [lang, translations]);

    const login = useCallback((newToken: string, rememberMe: boolean) => {
        try {
            const decodedUser: DecodedToken = jwtDecode(newToken);
            if (rememberMe) {
                localStorage.setItem('zenith-token', newToken);
            } else {
                sessionStorage.setItem('zenith-token', newToken);
            }
            setToken(newToken);
            setUser({ id: decodedUser.id, username: decodedUser.username });
        } catch (error) {
            console.error("Failed to decode token:", error);
            logout();
        }
    }, [logout]);
    
    const contextValue = useMemo(() => ({
        theme,
        setTheme,
        lang,
        setLang,
        t,
        isTranslationsLoaded,
        user,
        token,
        login,
        logout
    }), [theme, lang, t, isTranslationsLoaded, user, token, login, logout]);

    return (
        <AppContext.Provider value={contextValue}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};