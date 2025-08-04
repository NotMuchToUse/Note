

import React from 'react';
import { useAppContext } from '../contexts/AppContext';

const HomePage: React.FC = () => {
  const { t } = useAppContext();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative bg-white dark:bg-gray-800 py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-indigo-900/10 dark:via-gray-900/10 dark:to-blue-900/10 opacity-60"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 mb-10 md:mb-0 text-center md:text-left">
              <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
                {t('homeTitle1')}
                <br />
                <span className="text-indigo-600 dark:text-indigo-400">{t('homeTitle2')}</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-lg mx-auto md:mx-0">
                {t('homeSubtitle')}
              </p>
              <a 
                href="/#/quicknote"
                className="inline-block bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-105"
              >
                {t('homeCTA')}
              </a>
            </div>
            <div className="md:w-1/2">
              <img 
                src="https://picsum.photos/seed/productivity/800/600" 
                alt="Productivity illustration" 
                className="rounded-lg shadow-2xl w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">{t('homeFeatureTitle')}</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{t('homeFeatureSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 dark:bg-gray-700 p-8 rounded-lg shadow-sm hover:shadow-xl transition-shadow duration-300">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{t('homeFeature1Title')}</h3>
              <p className="text-gray-600 dark:text-gray-300">{t('homeFeature1Desc')}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-8 rounded-lg shadow-sm hover:shadow-xl transition-shadow duration-300">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{t('homeFeature2Title')}</h3>
              <p className="text-gray-600 dark:text-gray-300">{t('homeFeature2Desc')}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-8 rounded-lg shadow-sm hover:shadow-xl transition-shadow duration-300">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{t('homeFeature3Title')}</h3>
              <p className="text-gray-600 dark:text-gray-300">{t('homeFeature3Desc')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;