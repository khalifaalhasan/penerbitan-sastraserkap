"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { User, Role } from "../types";
import { MOCK_USERS } from "../lib/mock-data";

interface AuthContextType {
  currentUser: User;
  activeRole: Role;
  setRole: (role: Role) => void;
  setUser: (user: User) => void;
  allUsers: User[];
  isMock: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = "sastra_serkap_auth_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Data Dummy: Persona pengguna awal untuk pengujian visual UI (Ahmad Fikri - Admin, Khalifa Al-Hasan - Penulis)
  // Disini: Hubungkan inisialisasi user dengan session check Better Auth dan GET /auth/me
  const [currentUser, setCurrentUser] = useState<User>(() => MOCK_USERS[0]!);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as User;
        const exists = MOCK_USERS.find((u) => u.id === parsed.id);
        if (exists) {
          setCurrentUser(exists);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSetUser = (user: User) => {
    setCurrentUser(user);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  };

  const handleSetRole = (role: Role) => {
    const target = MOCK_USERS.find((u) => u.role === role) || MOCK_USERS[0]!;
    handleSetUser(target);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole: currentUser.role,
        setRole: handleSetRole,
        setUser: handleSetUser,
        allUsers: MOCK_USERS,
        isMock: true,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
