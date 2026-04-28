import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuthStore } from '../store/authStore';
import { COLORS } from '../utils/theme';

// Telas
import LoginScreen from '../screens/auth/LoginScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import RotasScreen from '../screens/rotas/RotasScreen';
import RotaDetalheScreen from '../screens/rotas/RotaDetalheScreen';
import PoloDetalheScreen from '../screens/polos/PoloDetalheScreen';
import ProjetosScreen from '../screens/projetos/ProjetosScreen';
import ProjetoDetalheScreen from '../screens/projetos/ProjetoDetalheScreen';
import AtendimentosScreen from '../screens/atendimentos/AtendimentosScreen';
import NovoAtendimentoScreen from '../screens/atendimentos/NovoAtendimentoScreen';
import AtendimentoDetalheScreen from '../screens/atendimentos/AtendimentoDetalheScreen';
import AtorDetalheScreen from '../screens/atores/AtorDetalheScreen';
import PublicacoesScreen from '../screens/publicacoes/PublicacoesScreen';
import PublicacaoDetalheScreen from '../screens/publicacoes/PublicacaoDetalheScreen';
import MapaScreen from '../screens/mapa/MapaScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F8F8F8',
    card: '#FFFFFF',
    border: '#C4C4C4',
    text: '#1B1B1B',
    primary: '#1351B4',
    notification: '#E52207',
  },
};

const HEADER_OPTS = {
  headerStyle: { backgroundColor: COLORS.primary },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700' as const, fontSize: 17 },
  headerBackTitle: '',
  contentStyle: { backgroundColor: '#F8F8F8' },
};

function RotasStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="RotasList" component={RotasScreen} options={{ title: 'Rotas' }} />
      <Stack.Screen
        name="RotaDetalhe"
        component={RotaDetalheScreen}
        options={({ route }: any) => ({ title: route.params?.nome ?? 'Detalhes' })}
      />
      <Stack.Screen
        name="PoloDetalhe"
        component={PoloDetalheScreen}
        options={({ route }: any) => ({ title: route.params?.nome ?? 'Polo' })}
      />
      <Stack.Screen
        name="AtorDetalhe"
        component={AtorDetalheScreen}
        options={({ route }: any) => ({ title: route.params?.nome ?? 'Ator' })}
      />
      <Stack.Screen
        name="ProjetoDetalhe"
        component={ProjetoDetalheScreen}
        options={({ route }: any) => ({ title: route.params?.nome ?? 'Projeto' })}
      />
      <Stack.Screen
        name="ProjetosList"
        component={ProjetosScreen}
        options={({ route }: any) => ({
          title: route.params?.polo_nome
            ? `Projetos — ${route.params.polo_nome}`
            : route.params?.rota_nome
            ? `Projetos — ${route.params.rota_nome}`
            : 'Projetos',
        })}
      />
      <Stack.Screen
        name="PublicacaoDetalhe"
        component={PublicacaoDetalheScreen}
        options={({ route }: any) => ({ title: route.params?.titulo ?? 'Publicação' })}
      />
      <Stack.Screen
        name="NoticiasList"
        component={PublicacoesScreen}
        options={{ title: 'Notícias' }}
      />
    </Stack.Navigator>
  );
}

function AtendimentosStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="AtendimentosList" component={AtendimentosScreen} options={{ title: 'Atendimentos' }} />
      <Stack.Screen
        name="NovoAtendimento"
        component={NovoAtendimentoScreen}
        options={{ title: 'Novo Atendimento' }}
      />
      <Stack.Screen
        name="AtendimentoDetalhe"
        component={AtendimentoDetalheScreen}
        options={({ route }: any) => ({ title: `Atendimento #${route.params?.atendimento?.id ?? ''}` })}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1351B4',
        tabBarInactiveTintColor: '#636363',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#C4C4C4',
          borderTopWidth: 1,
          paddingBottom: 4,
          height: 60,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, { active: string; inactive: string }> = {
            Início:        { active: 'home',      inactive: 'home-outline'      },
            Rotas:         { active: 'map',       inactive: 'map-outline'       },
            Mapa:          { active: 'earth',     inactive: 'earth-outline'     },
            Atendimentos:  { active: 'clipboard', inactive: 'clipboard-outline' },
          };
          const icon = icons[route.name];
          const name = (focused ? icon?.active : icon?.inactive) ?? 'ellipse-outline';
          return <Ionicons name={name as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Início" component={DashboardScreen} />
      <Tab.Screen name="Rotas" component={RotasStack} />
      <Tab.Screen name="Mapa" component={MapaScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Atendimentos" component={AtendimentosStack} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <NavigationContainer theme={NAV_THEME}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F8F8F8' } }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
