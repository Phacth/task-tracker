import { useCallback, useRef, useState } from "react";

// Lightweight toast/notification manager. Each toast auto-dismisses
// after `duration` ms unless the user dismisses it first.
export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message, tone = "info", duration = 3200) => {
      const id = ++counter.current;
      setToasts((current) => [...current, { id, message, tone }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  return { toasts, notify, dismiss };
}
