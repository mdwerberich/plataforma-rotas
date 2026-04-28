"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export function useAuth() {
  const router = useRouter();
  const { user, profile, token, isAuthenticated, login, logout } = useAuthStore();

  const handleLogin = async (data: { email: string; senha: string }) => {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.senha,
    });
    if (error) throw error;
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authData.user.id)
      .single();
    login(authData.user, profileData, authData.session.access_token);
    router.push("/dashboard");
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const hasRole = (...roles: string[]) => {
    if (!profile) return false;
    return roles.includes(profile.role);
  };

  const isAdmin = profile?.role === "admin_mdr";
  const isCoordenador = profile?.role === "coordenador" || profile?.role === "admin_mdr";

  return {
    user,
    profile,
    token,
    isAuthenticated,
    login: handleLogin,
    logout: handleLogout,
    hasRole,
    isAdmin,
    isCoordenador,
  };
}
