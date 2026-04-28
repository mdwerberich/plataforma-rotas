import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { COLORS, RADIUS, SHADOWS } from '../../utils/theme';

export default function LoginScreen() {
  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  function trocarModo(novoModo: 'login' | 'cadastro') {
    setModo(novoModo);
    setNome('');
    setEmail('');
    setSenha('');
    setConfirmarSenha('');
  }

  async function handleSubmit() {
    if (modo === 'login') {
      if (!email.trim() || !senha.trim()) {
        Alert.alert('Atenção', 'Preencha e-mail e senha.');
        return;
      }
      setLoading(true);
      try {
        await login(email.trim(), senha);
      } catch (err: any) {
        Alert.alert('Erro', err?.message ?? 'Falha ao conectar. Verifique sua conexão.');
      } finally {
        setLoading(false);
      }
    } else {
      if (!nome.trim() || !email.trim() || !senha.trim() || !confirmarSenha.trim()) {
        Alert.alert('Atenção', 'Preencha todos os campos.');
        return;
      }
      if (senha !== confirmarSenha) {
        Alert.alert('Atenção', 'As senhas não coincidem.');
        return;
      }
      if (senha.length < 6) {
        Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      setLoading(true);
      try {
        await register(nome.trim(), email.trim(), senha);
      } catch (err: any) {
        Alert.alert('Erro', err?.message ?? 'Falha ao criar conta. Tente novamente.');
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          {/* Logo */}
          <View style={styles.logoArea}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>R</Text>
            </View>
            <Text style={styles.appName}>ROTAS</Text>
            <Text style={styles.appSub}>Plataforma Digital</Text>
          </View>

          {/* Toggle login / cadastro */}
          <View style={styles.toggle}>
            <TouchableOpacity
              style={[styles.toggleBtn, modo === 'login' && styles.toggleBtnActive]}
              onPress={() => trocarModo('login')}
            >
              <Text style={[styles.toggleText, modo === 'login' && styles.toggleTextActive]}>
                Entrar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, modo === 'cadastro' && styles.toggleBtnActive]}
              onPress={() => trocarModo('cadastro')}
            >
              <Text style={[styles.toggleText, modo === 'cadastro' && styles.toggleTextActive]}>
                Criar conta
              </Text>
            </TouchableOpacity>
          </View>

          {/* Campo nome (só no cadastro) */}
          {modo === 'cadastro' && (
            <>
              <Text style={styles.label}>Nome completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Seu nome"
                placeholderTextColor={COLORS.textSecondary}
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </>
          )}

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seu@email.com"
            placeholderTextColor={COLORS.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Senha</Text>
          <View style={styles.passwordWrapper}>
            <TextInput
              style={styles.passwordInput}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textSecondary}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry={!senhaVisivel}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setSenhaVisivel(!senhaVisivel)} style={styles.eyeBtn}>
              <Text style={styles.eyeText}>{senhaVisivel ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {/* Campo confirmar senha (só no cadastro) */}
          {modo === 'cadastro' && (
            <>
              <Text style={styles.label}>Confirmar senha</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textSecondary}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry={!senhaVisivel}
                autoCapitalize="none"
              />
            </>
          )}

          <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>{modo === 'login' ? 'Entrar' : 'Criar conta'}</Text>
            }
          </TouchableOpacity>

          <Text style={styles.footer}>
            Plataforma Digital ROTAS — MIDR/Brasil
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 28,
    ...SHADOWS.md,
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 8,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  toggleBtnActive: {
    backgroundColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: '#fff',
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  logoText: {
    fontSize: 34,
    fontWeight: '800',
    color: '#fff',
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 3,
  },
  appSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  passwordWrapper: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  eyeBtn: {
    padding: 12,
  },
  eyeText: {
    fontSize: 16,
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 20,
  },
});
