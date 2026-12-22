import { useEffect, useRef, useState } from 'react';

const HOLD_MS = 900;

// A short tap (or keyboard activation) exposes a second, untimed confirmation.
// A long press commits only on release inside the button, never from a timer.
export const DeleteButton = ({ busy, label, onConfirm }) => {
  const start = useRef(null);
  const [armed, setArmed] = useState(false);
  const cancel = () => { start.current = null; };

  useEffect(() => {
    if (busy) {
      cancel();
      setArmed(false);
    }
  }, [busy]);

  return (
    <button
      type="button"
      className="btn-danger delete-button"
      disabled={busy}
      aria-live="polite"
      onKeyDown={(event) => {
        if (event.repeat && event.key === 'Enter') event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (!busy && event.isPrimary && event.button === 0) start.current = performance.now();
      }}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onBlur={() => {
        cancel();
        setArmed(false);
      }}
      onClick={(event) => {
        if (busy) return;
        const held = event.detail > 0 && start.current !== null && performance.now() - start.current >= HOLD_MS;
        cancel();
        if (armed || held) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
      style={{ '--hold-time': HOLD_MS + 'ms' }}
    >
      {busy ? 'Deleting…' : armed ? 'Confirm deletion' : label}
    </button>
  );
};
