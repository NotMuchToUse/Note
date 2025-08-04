import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { XIcon } from '../tasknote/Icons';

interface AuthModalProps {
    mode: 'login' | 'signup';
    onClose: () => void;
    onSwitchMode: (mode: 'login' | 'signup') => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ mode, onClose, onSwitchMode }) => {
    const { t, login } = useAppContext();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const API_URL = 'http://localhost:3001/api/auth';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const endpoint = mode === 'login' ? '/login' : '/register';
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'An error occurred.');
            }

            if (mode === 'signup') {
                setSuccess(t('signupSuccess'));
                onSwitchMode('login');
                setUsername('');
                setPassword('');
            } else {
                login(data.token, rememberMe);
                onClose();
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
            <div 
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 md:p-8 relative transition-all transform scale-100"
              onClick={(e) => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    <XIcon />
                </button>

                <div className="text-center mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
                        {mode === 'login' ? t('authModalLoginTitle') : t('authModalSignupTitle')}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">
                        {mode === 'login' ? t('authModalLoginSubtitle') : t('authModalSignupSubtitle')}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="username-modal">{t('username')}</label>
                        <input
                            type="text"
                            id="username-modal"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder={t('usernamePlaceholder')}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="password-modal">{t('password')}</label>
                        <input
                            type="password"
                            id="password-modal"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder={t('passwordPlaceholder')}
                            required
                        />
                    </div>
                    
                    {mode === 'login' && (
                        <div className="flex items-center">
                            <input
                                id="remember-me-modal"
                                name="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 bg-gray-100 dark:bg-gray-700 focus:ring-indigo-500"
                            />
                            <label htmlFor="remember-me-modal" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                                {t('rememberMe')}
                            </label>
                        </div>
                    )}

                    {error && <p className="text-sm text-red-500 bg-red-100 dark:bg-red-900/30 p-2 rounded-md">{error}</p>}
                    {success && <p className="text-sm text-green-600 bg-green-100 dark:bg-green-900/30 p-2 rounded-md">{success}</p>}

                    <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors">
                        {isLoading ? '...' : (mode === 'login' ? t('login') : t('signup'))}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <button 
                        onClick={() => {
                            onSwitchMode(mode === 'login' ? 'signup' : 'login');
                            setError('');
                            setSuccess('');
                        }}
                        className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                        {mode === 'login' ? t('switchToSignup') : t('switchToLogin')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;