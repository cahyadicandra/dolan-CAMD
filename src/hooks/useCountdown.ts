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
    if (!active) return;

    let remaining = initialSeconds;
    let expired = false;

    if (remaining <= 0) {
      expired = true;
      onExpireRef.current?.();
      return;
    }

    const timer = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      setSecondsLeft(remaining);
      if (remaining <= 0 && !expired) {
        expired = true;
        clearInterval(timer);
        onExpireRef.current?.();
      }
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
