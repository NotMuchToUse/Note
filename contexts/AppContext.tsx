import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback, useMemo } from 'react';
import { jwtDecode } from 'jwt-decode';

type Theme = 'light' | 'dark';
type Language = 'en' | 'vi';

interface User {
    id: string;
    username: string;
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
    login: (token: string) => void;
    logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');
    const [lang, setLang] = useState<Language>(() => (localStorage.getItem('lang') as Language) || 'en');
    const [translations, setTranslations] = useState<Record<Language, any>>({ en: {}, vi: {} });
    const [isTranslationsLoaded, setIsTranslationsLoaded] = useState(false);
    
    // Auth state
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(() => localStorage.getItem('zenith-token'));

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    useEffect(() => {
        localStorage.setItem('lang', lang);
    }, [lang]);

    // Initialize auth state from token
    useEffect(() => {
        if (token) {
            try {
                const decodedUser: User = jwtDecode(token);
                setUser(decodedUser);
            } catch (error) {
                console.error("Invalid token found in storage.", error);
                setUser(null);
                setToken(null);
                localStorage.removeItem('zenith-token');
            }
        }
    }, [token]);

    useEffect(() => {
        const fetchTranslations = async () => {
            try {
                // Paths are relative to the root index.html
                const [enRes, viRes] = await Promise.all([
                    fetch('./locales/en.json'),
                    fetch('./locales/vi.json')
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

    const login = useCallback((newToken: string) => {
        try {
            const decodedUser: User = jwtDecode(newToken);
            localStorage.setItem('zenith-token', newToken);
            setToken(newToken);
            setUser(decodedUser);
        } catch (error) {
            console.error("Failed to decode token:", error);
            logout();
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('zenith-token');
        setToken(null);
        setUser(null);
    }, []);
    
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