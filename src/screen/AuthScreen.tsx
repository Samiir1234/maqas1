'use client';

import React, { useState } from 'react';
import styles from './AuthScreen.module.css';
import { User, Eye, EyeOff, Scissors, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AuthScreen = ({ onLogin }: { onLogin: () => void }) => {
  const [view, setView] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hasError, setHasError] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isFormValid = view === 'login'
    ? email.length > 0 && password.length > 0
    : fullName.length > 0 && email.length > 0 && password.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || isLoading) return;

    setIsLoading(true);
    setHasError(false);
    setErrorMsg('');

    try {
      if (view === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        onLogin();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });
        if (error) throw error;
        
        alert('Registration Successful! Haddii nidaamku kuu baahan yahay hubinta iimaylka, fadlan hubi inbox-kaaga. Haddii kale, hadda login dheh.');
        setView('login');
      }
    } catch (err: any) {
      setHasError(true);
      setErrorMsg(err.message || 'Cillad ayaa dhacday xilliga gudubka.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.topHeader}>
        <div className={styles.miniLogo}>
          <Scissors size={18} />
        </div>
        <h1 className={styles.brandName}>Maqas</h1>
      </header>

      <main className={styles.mainContent}>
        <div className={styles.card}>
          <div className={styles.profileIcon}>
            <User size={30} fill="currentColor" />
          </div>

          <h2 className={styles.title}>
            {view === 'login' ? 'Welcome Back' : 'Create New Account'}
          </h2>
          <p className={styles.subtitle}>
            {view === 'login'
              ? 'Glad to see you again. Log in to your account.'
              : 'Enter your details to sign up'}
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            {view === 'register' && (
              <div className={styles.inputGroup}>
                <label className={styles.label}>Full Name <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    className={styles.input}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.label}>Email Address <span>*</span></label>
              <div className={styles.inputWrapper}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className={`${styles.input} ${hasError ? styles.inputError : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (hasError) setHasError(false);
                  }}
                />
              </div>
              {hasError && (
                <div className={styles.errorMessage}>
                  <AlertCircle size={14} />
                  <span>{errorMsg || 'The email address or password you entered is wrong!'}</span>
                </div>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Password <span>*</span></label>
              <div className={styles.inputWrapper}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div
                  className={styles.eyeIcon}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </div>
              </div>
            </div>

            {view === 'login' && (
              <div className={styles.formExtras}>
                <label className={styles.checkbox}>
                  <input type="checkbox" />
                  Keep me login
                </label>
                <a href="#" className={styles.forgotLink}></a>
              </div>
            )}

            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className={`${styles.loginBtn} ${isFormValid && !isLoading ? styles.loginBtnActive : ''}`}
            >
              {isLoading ? 'Processing...' : (view === 'login' ? 'Login' : 'Register')}
            </button>

            <p className={styles.registerLink}>
              {view === 'login' ? "Don't have an account? " : "Already have an account? "}
              <span onClick={() => setView(view === 'login' ? 'register' : 'login')}>
                {view === 'login' ? 'Register' : 'Login'}
              </span>
            </p>
          </form>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>© 2025 Maqas. All right reserved.</p>
        <div className={styles.footerLinks}>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Get help</a>
        </div>
      </footer>
    </div>
  );
};

export default AuthScreen;
