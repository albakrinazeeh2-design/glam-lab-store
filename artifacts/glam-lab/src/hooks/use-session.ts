import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'glamlab_session';

export function useSession() {
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    let storedSession = localStorage.getItem(SESSION_KEY);
    if (!storedSession) {
      storedSession = uuidv4();
      localStorage.setItem(SESSION_KEY, storedSession);
    }
    setSessionId(storedSession);
  }, []);

  return sessionId;
}
