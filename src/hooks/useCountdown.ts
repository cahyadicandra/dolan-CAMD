import { useEffect, useState } from 'react';

interface UseCountdownOptions {
  initialSeconds: number;
  active?: boolean;
  onExpire?: () => void;
}

export function useCountdown({
  initialSeconds,
  active = true,
  onExpire,
}: UseCountdownOptions) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!active) return;
    if (secondsLeft <= 0) {
      onExpire?.();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [active, secondsLeft, onExpire]);

  const progress = initialSeconds > 0 ? secondsLeft / initialSeconds : 0;

  return {
    secondsLeft,
    elapsedSeconds: Math.max(1, initialSeconds - secondsLeft),
    progress,
  };
}
