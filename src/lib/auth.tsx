import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { clearReminders } from './reminders';
import { supabase } from './supabase';

// undefined = still restoring the stored session
const AuthContext = createContext<Session | null | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      // Reminders carry item titles, so they must not outlive the session.
      if (event === 'SIGNED_OUT') clearReminders();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}

export const useSession = () => useContext(AuthContext);
