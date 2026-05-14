'use client';

import React from 'react';
import Image from 'next/image';
import styles from './SplashScreen.module.css';

const SplashScreen = () => {
  return (
    <div className={styles.container}>
      <div className={styles.patternOverlay}></div>

      <div className={styles.content}>
        <div className={styles.logoWrapper}>
          <Image
            src="/logo.png"
            alt="Maqas Barbershop Logo"
            width={400}
            height={400}
            className={styles.logo}
            priority
          />
        </div>
      </div>

      <div className={styles.footer}>
        <p className={styles.designBy}>
          Design by <span className={styles.brandName}>mohamed</span>
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
