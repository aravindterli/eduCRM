'use client';

import React from 'react';

export const PwaRegistration: React.FC = () => {
  React.useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      // Delay SW registration to prioritize main thread loading
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('CentraCRM Service Worker registered successfully:', registration.scope);
          })
          .catch((error) => {
            console.error('CentraCRM Service Worker registration failed:', error);
          });
      });
    }
  }, []);

  return null;
};
