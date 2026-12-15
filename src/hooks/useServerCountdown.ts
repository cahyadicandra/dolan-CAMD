import { useEffect, useRef, useState } from 'react';

interface UseServerCountdownOptions {
  startedAt: number;
  durationSeconds: number;
  serverNow: number;
  active?: boolean;
  onExpire?: () => void;
}

export function useServerCountdown({
  startedAt,
  durationSeconds,
  serverNow,
  active = true,
  onExpire,
}: UseServerCountdownOptions) {
  const onExpireRef = useRef(onExpire);
  const expiredTriggeredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [progress, setProgress] = useState(1);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!active) return;

    const offsetMs = serverNow - Date.now();
    expiredTriggeredRef.current = false;

    const tick = () => {
      const currentServerTime = Date.now() + offsetMs;
      const endServerTime = startedAt + durationSeconds * 1000;
      const remainingMs = Math.max(0, endServerTime - currentServerTime);
      const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
      const totalMs = durationSeconds * 1000;
      const prog = totalMs > 0 ? Math.min(1, Math.max(0, remainingMs / totalMs)) : 0;
      const elapsed = Math.max(0, Math.min(durationSeconds, durationSeconds - seconds));

      setSecondsLeft(seconds);
      setProgress(prog);
      setElapsedSeconds(elapsed);

      if (remainingMs <= 0 && !expiredTriggeredRef.current) {
        expiredTriggeredRef.current = true;
        onExpireRef.current?.();
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [active, startedAt, durationSeconds, serverNow]);

  return {
    secondsLeft,
    elapsedSeconds,
    progress,
    isExpired: secondsLeft <= 0,
  };
}
