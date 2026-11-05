"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import type { User, Role } from "../types";
import {
  authService,
  type ChangePasswordPayload,
  type UpdateProfilePayload,
} from "../services/auth-service";

interface AuthContextType {
  currentUser: User | null;
  activeRole: Role;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<User | null>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Inisialisasi: Periksa session aktif via Better Auth cookie saat aplikasi dimuat
  const checkSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await authService.getSession();
      setCurrentUser(user);
      return user;
    } catch {
      setCurrentUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  /**
   * Login via Better Auth email dan password
   */
  const handleLogin = async (email: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const user = await authService.signInEmail(email, password);
      setCurrentUser(user);
      return user;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Sign-out via Better Auth
   */
  const handleLogout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.signOut();
      setCurrentUser(null);
      router.push("/login");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update Profile (Nama Tampilan) via Better Auth
   */
  const handleUpdateProfile = async (payload: UpdateProfilePayload): Promise<User> => {
    const updated = await authService.updateProfile(payload);
    setCurrentUser(updated);
    return updated;
  };

  /**
   * Ubah Kata Sandi via Better Auth
   */
  const handleChangePassword = async (payload: ChangePasswordPayload): Promise<void> => {
    await authService.changePassword(payload);
  };

  const activeRole: Role = currentUser?.role ?? "USER";
  const isAuthenticated = Boolean(currentUser);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        isAuthenticated,
        isLoading,
        login: handleLogin,
        logout: handleLogout,
        refreshSession: checkSession,
        updateProfile: handleUpdateProfile,
        changePassword: handleChangePassword,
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
