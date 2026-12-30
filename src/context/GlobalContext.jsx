import React, { createContext, useState, useContext, useEffect } from 'react';

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
    const [isAr, setIsAr] = useState(() => localStorage.getItem('synced_web_lang') === 'ar');
    const [isDark, setIsDark] = useState(() => localStorage.getItem('synced_web_theme') !== 'light');

    const toggleLang = () => setIsAr(prev => !prev);
    const toggleTheme = () => setIsDark(prev => !prev);

    useEffect(() => {
        document.documentElement.dir = isAr ? 'rtl' : 'ltr';
        document.documentElement.lang = isAr ? 'ar' : 'en';
        localStorage.setItem('synced_web_lang', isAr ? 'ar' : 'en');
    }, [isAr]);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        localStorage.setItem('synced_web_theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    return (
        <GlobalContext.Provider value={{ isAr, toggleLang, isDark, toggleTheme }}>
            {children}
        </GlobalContext.Provider>
    );
};

export const useGlobal = () => useContext(GlobalContext);