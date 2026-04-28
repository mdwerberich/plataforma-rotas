import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface Profile {
  id: string;
  nome: string;
  role: string;
  cpf?: string;
  telefone?: string;
  ativo: boolean;
}

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loadSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (nome: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  isLoading: true,
  isAuthenticated: false,

  loadSession: async () => {
    set({ isLoading: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ session, profile, isAuthenticated: true });
      } else {
        set({ session: null, profile: null, isAuthenticated: false });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (nome, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nome } },
    });
    if (error) throw error;
    if (!data.session) throw new Error('Verifique seu e-mail para confirmar o cadastro.');

    // Garante que o perfil existe (o trigger cria automaticamente, mas inserimos como fallback)
    const userId = data.session.user.id;
    const { data: existing } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (!existing) {
      await supabase.from('profiles').insert({ id: userId, nome, role: 'publico' });
    }
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();
    set({ session: data.session, profile, isAuthenticated: true });
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.session!.user.id)
      .single();
    set({ session: data.session, profile, isAuthenticated: true });
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null, isAuthenticated: false });
  },
}));
