"use client";

import React from "react";
import { useAuth } from "@/contexts/auth-context";
import { ProfileInfoCard } from "../components/ProfileInfoCard";
import { EditProfileForm } from "../components/EditProfileForm";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { CreateWriterForm } from "../components/CreateWriterForm";
import type { ChangePasswordPayload } from "@/services/auth-service";

export function ProfileContainer() {
  const { currentUser, logout, updateProfile, changePassword } = useAuth();

  if (!currentUser) {
    return (
      <div className="py-20 text-center text-sm text-[#888888]">
        Memuat informasi profil...
      </div>
    );
  }

  const handleUpdateName = async (newName: string) => {
    await updateProfile({ name: newName });
  };

  const handleChangePassword = async (payload: ChangePasswordPayload) => {
    await changePassword(payload);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
          Pengaturan Akun & Profil.
        </h1>
        <p className="mt-1 text-xs text-[#888888]">
          Kelola informasi identitas, nama tampilan redaksi/penulis, dan keamanan kata sandi Anda.
        </p>
      </div>

      {/* Grid: Account Info (Left) & Forms (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Account Info Card & Logout Action */}
        <div className="lg:col-span-1">
          <ProfileInfoCard user={currentUser} onLogout={logout} />
        </div>

        {/* Right Column: Edit Name, Change Password & Admin Create Writer Forms */}
        <div className="space-y-6 lg:col-span-2">
          <EditProfileForm user={currentUser} onUpdateName={handleUpdateName} />
          <ChangePasswordForm onChangePassword={handleChangePassword} />
          {currentUser.role === "ADMIN" && <CreateWriterForm />}
        </div>
      </div>
    </div>
  );
}
