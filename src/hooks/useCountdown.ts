import { useEffect, useRef, useState } from 'react';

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
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!active) return;
    if (secondsLeft <= 0) {
      onExpireRef.current?.();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [active, initialSeconds]);

  const progress = initialSeconds > 0 ? secondsLeft / initialSeconds : 0;

  return {
    secondsLeft,
    elapsedSeconds: Math.max(1, initialSeconds - secondsLeft),
    progress,
  };
}
