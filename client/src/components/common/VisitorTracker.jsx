import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SESSION_STORAGE_KEY = 'campuscare_visitor_session_id';

function getOrCreateSessionId() {
  let id = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `vis-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, id);
  }
  return id;
}

export default function VisitorTracker() {
  const location = useLocation();
  const { user } = useAuth();
  const lastPathRef = useRef(null);

  useEffect(() => {
    const sessionId = getOrCreateSessionId();
    const isNewView = lastPathRef.current !== location.pathname;
    lastPathRef.current = location.pathname;

    const sendHeartbeat = (markNewView) => {
      api
        .post('/analytics/heartbeat', {
          sessionId,
          path: location.pathname,
          userId: user?.id || null,
          role: user?.role || 'guest',
          isNewView: markNewView
        })
        .then((res) => {
          window.dispatchEvent(
            new CustomEvent('campuscare:visitors-updated', { detail: res.data })
          );
        })
        .catch(() => {});
    };

    sendHeartbeat(isNewView);
    const intervalId = setInterval(() => sendHeartbeat(false), 18000);
    return () => clearInterval(intervalId);
  }, [location.pathname, user?.id, user?.role]);

  return null;
}
