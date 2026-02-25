import { useEffect, useState } from 'react';

interface UseCountdownReturn {
  timeLeft: number;
  formattedTimeLeft: string;
  reset: (time?: number) => void;
}

export const useCountdown = (initialTime: number): UseCountdownReturn => {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours >= 1) {
      return `${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}s`;
    } else {
      return `${minutes < 10 ? '0' : ''}${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}s`;
    }
  };

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timerId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const reset = (v = initialTime) => setTimeLeft(v);

  return {
    timeLeft,
    formattedTimeLeft: formatTime(timeLeft),
    reset
  };
};
