
import React from 'react';
import { HashRouter, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import QuickNotePage from './pages/QuickNotePage';
import TaskNotePage from './pages/TaskNotePage';
import DiagramNotePage from './pages/DiagramNotePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import { AppProvider } from './contexts/AppContext';

const MainLayout: React.FC = () => (
  <div className="flex flex-col min-h-screen bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-sans">
    <Navbar />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);


const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          {/* Routes with Navbar and Footer */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
          </Route>
          
          {/* Full-screen experience routes */}
          <Route path="/quicknote" element={<QuickNotePage />} />
          <Route path="/tasknote" element={<TaskNotePage />} />
          <Route path="/diagramnote" element={<DiagramNotePage />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};

export default App;