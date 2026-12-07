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

  // Hitung offset server terhadap waktu perangkat lokal
  // offset positif jika jam server lebih maju dari jam HP
  const offsetRef = useRef(serverNow - Date.now());

  useEffect(() => {
    offsetRef.current = serverNow - Date.now();
    expiredTriggeredRef.current = false;
  }, [startedAt, serverNow]);

  const computeRemaining = () => {
    const currentServerTime = Date.now() + offsetRef.current;
    const endServerTime = startedAt + durationSeconds * 1000;
    const remainingMs = Math.max(0, endServerTime - currentServerTime);
    const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
    const totalMs = durationSeconds * 1000;
    const prog = totalMs > 0 ? Math.min(1, Math.max(0, remainingMs / totalMs)) : 0;
    const elapsed = Math.max(0, Math.min(durationSeconds, durationSeconds - seconds));

    return {
      remainingMs,
      seconds,
      prog,
      elapsed,
    };
  };

  const initialValues = computeRemaining();
  const [secondsLeft, setSecondsLeft] = useState(initialValues.seconds);
  const [progress, setProgress] = useState(initialValues.prog);
  const [elapsedSeconds, setElapsedSeconds] = useState(initialValues.elapsed);

  useEffect(() => {
    if (!active) return;

    const tick = () => {
      const { remainingMs, seconds, prog, elapsed } = computeRemaining();
      setSecondsLeft(seconds);
      setProgress(prog);
      setElapsedSeconds(elapsed);

      if (remainingMs <= 0 && !expiredTriggeredRef.current) {
        expiredTriggeredRef.current = true;
        onExpireRef.current?.();
      }
    };

    // Evaluasi pertama saat active / params berubah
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
