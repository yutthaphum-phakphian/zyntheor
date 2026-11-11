import React, { createContext, useContext, useState } from 'react';

export type AuthRole = 'User' | 'Developer' | 'Administrator';

export interface AuthSession {
  userId: string;
  email: string;
  tenantId: string;
  authenticatedAt: string;
}

interface AuthContextValue {
  role: AuthRole;
  setRole: (role: AuthRole) => void;
  session: AuthSession;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<AuthRole>('Administrator');
  const [session] = useState<AuthSession>({
    userId: 'usr_sovereign_01',
    email: 'operator@zyntheor.local',
    tenantId: 'Sovereign Enterprise Prime',
    authenticatedAt: new Date().toISOString()
  });

  return (
    <AuthContext.Provider value={{ role, setRole, session }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
