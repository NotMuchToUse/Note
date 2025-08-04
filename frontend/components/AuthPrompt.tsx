import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

const AuthPrompt: React.FC = () => {
    const { t } = useAppContext();

    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-gray-50 dark:bg-gray-800/50">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-indigo-300 dark:text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <h2 className="mt-4 text-2xl font-semibold text-gray-800 dark:text-gray-100">{t('authPromptTitle')}</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400 max-w-sm">{t('authPromptMessage')}</p>
            <NavLink
                to="/login"
                className="mt-6 inline-block bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-105"
            >
                {t('authPromptLogin')}
            </NavLink>
        </div>
    );
};

export default AuthPrompt;