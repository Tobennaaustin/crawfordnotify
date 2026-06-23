import { useEffect, useRef } from "react";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/auth.store";
import {
  requestPushToken,
  listenForForegroundPush,
  pushIsConfigured,
} from "../../lib/firebase";

/**
 * Once the user is signed in, request a push token (prompting for browser
 * permission) and register it with the backend. Also wires up foreground
 * push display. Safe no-op when Firebase env vars are not set.
 */
export const usePushRegistration = () => {
  const accessToken = useAuthStore((s) => s.accessToken);
  const done = useRef(false);

  useEffect(() => {
    if (!accessToken || !pushIsConfigured || done.current) return;
    done.current = true;

    void (async () => {
      const token = await requestPushToken();
      if (token) {
        try {
          await api.post("/users/me/fcm-token", { token });
        } catch (err) {
          console.warn("Could not register device token:", err);
        }
      }
      await listenForForegroundPush();
    })();
  }, [accessToken]);
};
