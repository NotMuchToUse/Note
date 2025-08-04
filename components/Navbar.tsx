

import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import ThemeSwitcher from './ThemeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { MenuIcon, XIcon, UserCircleIcon, LogoutIcon } from './tasknote/Icons';
import AuthModal from './auth/AuthModal';

const Logo: React.FC = () => (
  <NavLink to="/" className="flex items-center space-x-2 flex-shrink-0">
    <svg 
      className="w-8 h-8 text-indigo-600" 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
    <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">Zenith Notes</span>
  </NavLink>
);

const NavLinks: React.FC<{onLinkClick?: () => void}> = ({ onLinkClick }) => {
    const { t } = useAppContext();
    const navLinkClasses = 'px-4 py-2 rounded-md text-base md:text-sm font-medium transition-colors duration-300 block md:inline-block w-full md:w-auto text-center md:text-left';
    const activeLinkClasses = 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300';
    const inactiveLinkClasses = 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white';
    
    const links = [
        { to: "/", label: t('navHome') },
        { to: "/quicknote", label: t('navQuickNote') },
        { to: "/tasknote", label: t('navTaskNote') },
        { to: "/diagramnote", label: t('navDiagramNote') },
    ];

    return (
        <>
            {links.map(link => (
                 <NavLink 
                    key={link.to}
                    to={link.to} 
                    onClick={onLinkClick}
                    className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}
                >
                    {link.label}
                </NavLink>
            ))}
        </>
    );
};


const Navbar: React.FC = () => {
  const { user, logout, t } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const handleOpenAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false);
  };
  
  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
  };
  
  const AuthButtons = ({ isMobile = false}: {isMobile?: boolean}) => (
     <div className={`flex ${isMobile ? 'flex-col space-y-2' : 'flex-row items-center space-x-2'} `}>
        <button onClick={() => handleOpenAuthModal('login')} className="px-4 py-2 text-sm font-semibold rounded-md bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 transition-colors w-full">
            {t('login')}
        </button>
        <button onClick={() => handleOpenAuthModal('signup')} className="px-4 py-2 text-sm font-semibold rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition-colors w-full">
            {t('signup')}
        </button>
    </div>
  );
  
  const UserProfile = ({ isMobile = false }: { isMobile?: boolean }) => (
     <div className={`flex items-center ${isMobile ? 'flex-col space-y-4' : 'space-x-4'}`}>
        <div className="flex items-center space-x-2">
            <UserCircleIcon/>
            <span className="font-semibold text-gray-700 dark:text-gray-200">{t('greeting')}, {user?.username}</span>
        </div>
        <button onClick={handleLogout} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold rounded-md text-red-600 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors">
            <LogoutIcon />
            <span>{t('logout')}</span>
        </button>
    </div>
  );

  return (
    <>
        <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md sticky top-0 z-40 shadow-sm">
            <nav className="container mx-auto px-4 md:px-6 py-3">
                <div className="flex items-center justify-between">
                    <Logo />

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-4">
                       <div className="flex items-center space-x-2">
                           <NavLinks />
                       </div>
                        <div className="flex items-center border-l border-gray-200 dark:border-gray-600 ml-2 pl-4 space-x-2">
                           {user ? <UserProfile /> : <AuthButtons />}
                           <LanguageSwitcher />
                           <ThemeSwitcher />
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                         <LanguageSwitcher />
                         <ThemeSwitcher />
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ml-2"
                        >
                            {isMobileMenuOpen ? <XIcon /> : <MenuIcon />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Menu */}
            <div className={`md:hidden absolute top-full left-0 w-full bg-white dark:bg-gray-800 shadow-lg z-50 transition-all duration-300 ease-in-out transform ${isMobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
                <div className="container mx-auto px-6 py-4 flex flex-col space-y-4">
                    <NavLinks onLinkClick={() => setIsMobileMenuOpen(false)} />
                     <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex flex-col items-center space-y-4">
                        {user ? <UserProfile isMobile /> : <AuthButtons isMobile />}
                    </div>
                </div>
            </div>
        </header>
        
        {isAuthModalOpen && (
            <AuthModal 
                mode={authMode} 
                onClose={() => setIsAuthModalOpen(false)} 
                onSwitchMode={(newMode) => setAuthMode(newMode)}
            />
        )}
    </>
  );
};

export default Navbar;