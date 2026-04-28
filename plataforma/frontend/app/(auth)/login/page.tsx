"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Leaf, Lock, Mail, AlertCircle } from "lucide-react";
import { loginSchema, type LoginFormData } from "@/lib/validations";
import { useAuthStore } from "@/lib/auth";
import { authApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");
    try {
      const res = await authApi.login(data.email, data.senha);
      login(res.data.user, res.data.access_token);
      router.push("/dashboard");
    } catch {
      // Demo mode: accept demo credentials
      if (
        data.email === "admin@rotas.gov.br" &&
        data.senha === "Admin@123"
      ) {
        const demoUser = {
          id: 1,
          nome: "Administrador MDR",
          email: "admin@rotas.gov.br",
          role: "admin_mdr" as const,
          created_at: new Date().toISOString(),
        };
        login(demoUser, "demo-token");
        router.push("/dashboard");
        return;
      }
      setServerError("Credenciais inválidas. Use admin@rotas.gov.br / Admin@123 para demo.");
    }
  };

  const fillDemo = () => {
    setValue("email", "admin@rotas.gov.br");
    setValue("senha", "Admin@123");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <Leaf className="w-9 h-9 text-green-700" />
          </div>
          <h1 className="text-2xl font-bold text-white">Plataforma ROTAS</h1>
          <p className="text-green-300 text-sm mt-1">Rotas de Integração Nacional</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">Entrar</h2>
          <p className="text-gray-500 text-sm mb-6">
            Acesse com suas credenciais institucionais
          </p>

          {serverError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register("email")}
                  type="email"
                  placeholder="seu@email.gov.br"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register("senha")}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.senha && (
                <p className="text-red-500 text-xs mt-1">{errors.senha.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-70 text-white font-semibold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </button>
          </form>

          {/* Demo box */}
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-xs font-medium text-green-800 mb-2">Credenciais de demonstração:</p>
            <div className="font-mono text-xs text-green-700 space-y-1">
              <p>Email: <span className="font-semibold">admin@rotas.gov.br</span></p>
              <p>Senha: <span className="font-semibold">Admin@123</span></p>
            </div>
            <button
              onClick={fillDemo}
              className="mt-2 text-xs text-green-700 underline hover:text-green-900"
            >
              Preencher automaticamente
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-4">
            Não tem conta?{" "}
            <Link href="/registro" className="text-green-700 font-medium hover:underline">
              Solicitar acesso
            </Link>
          </p>
        </div>

        <p className="text-center text-green-400 text-xs mt-6">
          © {new Date().getFullYear()} MDW — Ministério do Desenvolvimento Regional
        </p>
      </div>
    </div>
  );
}
