import { useEffect } from "react";

// Foran, phir har minute, aur tab par wapas aane par. Chhupe hue tab mein nahi chalta.
export function useEveryMinute(job: () => void) {
  useEffect(() => {
    const check = () => {
      if (!document.hidden) job();
    };
    check();
    const timer = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [job]);
}
