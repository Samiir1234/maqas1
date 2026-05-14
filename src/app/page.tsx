'use client';

import { useState, useEffect } from 'react';
import SplashScreen from '@/screen/SplashScreen';
import AuthScreen from '@/screen/AuthScreen';
import HomeScreen from '@/screen/HomeScreen';

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState('splash');

  useEffect(() => {
    // Guaranteed Splash timer (2 seconds)
    const timer = setTimeout(() => {
      setCurrentScreen('login');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <main onClick={() => currentScreen === 'splash' && setCurrentScreen('login')}>
      {currentScreen === 'splash' ? (
        <SplashScreen />
      ) : currentScreen === 'login' ? (
        <AuthScreen onLogin={() => setCurrentScreen('home')} />
      ) : (
        <HomeScreen />
      )}
    </main>
  );
}
