'use client';

import { useEffect, useState } from 'react';

export function useTime(timeZone = 'Asia/Jakarta', language: 'en' | 'id' = 'en') {
  const [time, setTime] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const locale = language === 'id' ? 'id-ID' : 'en-US';
    const hour12 = language !== 'id';

    const updateTime = () => {
      const now = new Date();
      try {
        setTime(
          now.toLocaleString(locale, {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12,
            timeZone,
          })
        );
      } catch {
        setTime(
          now.toLocaleString(locale, {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12,
          })
        );
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [timeZone, language]);

  if (!mounted) {
    return '';
  }

  return time;
}
