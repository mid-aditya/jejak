import React, { useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import { useAppSelector, useAppDispatch } from '../shared/store';
import { selectIsAuthenticated, setCredentials, DEV_MOCK_USER } from '../shared/store/slices/authSlice';
import { startNetworkMonitoring } from '../shared/store/slices/offlineSlice';
import { Colors, Typography, Spacing, Shadows } from '../config/theme';
import { featureFlags } from '../config/env';
import OfflineIndicator from '../shared/components/OfflineIndicator';

// Auth
import LoginScreen from '../features/auth/LoginScreen';
import RegisterScreen from '../features/auth/RegisterScreen';
import VerifyEmailScreen from '../features/auth/VerifyEmailScreen';
import ForgotPasswordScreen from '../features/auth/ForgotPasswordScreen';
import SettingsScreen from '../features/auth/SettingsScreen';
import VerifyIdentityScreen from '../features/auth/VerifyIdentityScreen';
import ProfileScreen from '../features/auth/ProfileScreen';

// Dashboard
import DashboardScreen from '../features/dashboard/DashboardScreen';

// Maps
import MapsScreen from '../features/maps/MapsScreen';
import MountainDetailScreen from '../features/maps/MountainDetailScreen';
import TripDetailScreen from '../features/maps/TripDetailScreen';

// Emergency
import EmergencyScreen from '../features/emergency/EmergencyScreen';
import CheckInOutScreen from '../features/emergency/CheckInOutScreen';

// Community
import CommunityScreen from '../features/community/CommunityScreen';

// Marketplace
import MarketplaceScreen from '../features/marketplace/MarketplaceScreen';

// Types
import type { AuthStackParamList, MainTabParamList, RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ── Tab Icons ─────────────────────────────────────────────────────────────────
const getTabIcon = (routeName: string, focused: boolean): string => {
  const icons: Record<string, [string, string]> = {
    Home: ['home', 'home-outline'],
    Maps: ['map', 'map-outline'],
    Community: ['account-group', 'account-group-outline'],
    Marketplace: ['store', 'store-outline'],
    Profile: ['person', 'person-outline'],
  };
  return icons[routeName]?.[focused ? 0 : 1] ?? 'help-circle';
};

// ── Auth Stack ────────────────────────────────────────────────────────────────
const AuthNavigator: React.FC = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: Colors.background },
      animationEnabled: true,
    }}
  >
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
    <AuthStack.Screen name="VerifyEmail" component={VerifyEmailScreen} options={{ title: 'Verifikasi Email' }} />
    <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Lupa Password' }} />
  </AuthStack.Navigator>
);

// ── Main Tab Navigator ────────────────────────────────────────────────────────
const TabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  return (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color }) => (
        <Icon name={getTabIcon(route.name, focused)} size={22} color={color} />
      ),
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textTertiary,
      tabBarStyle: {
        backgroundColor: Colors.surface,
        borderTopWidth: 0,
        height: 56 + insets.bottom,
        paddingTop: 8,
        paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        ...Shadows.md,
      },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
      tabBarLabelPosition: 'below-icon',
      tabBarItemStyle: { minWidth: 70, paddingHorizontal: 4 },
      headerShown: true,
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: Colors.surface,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
      },
      headerTitleStyle: { ...Typography.subtitle1, color: Colors.text, fontWeight: '700' },
    })}
  >
    <Tab.Screen name="Home" component={DashboardScreen} options={{ title: 'Beranda', headerShown: false }} />
    <Tab.Screen name="Maps" component={MapsScreen} options={{ title: 'Peta' }} />
    <Tab.Screen name="Community" component={CommunityScreen} options={{ title: 'Komunitas' }} />
    <Tab.Screen name="Marketplace" component={MarketplaceScreen} options={{ title: 'Marketplace' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
  </Tab.Navigator>
  );
};

// ── Root Navigator ────────────────────────────────────────────────────────────
const AppNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isRehydrating = useAppSelector((s) => s.auth.isRehydrating);
  const hasUser = useAppSelector((s) => Boolean(s.auth.user));
  const bypassAuth = __DEV__ && featureFlags.skipAuth;
  const authed = isAuthenticated || bypassAuth;

  useEffect(() => {
    dispatch(startNetworkMonitoring());
  }, [dispatch]);

  // Dev-only: seed a mock session so screens render without the auth flow.
  useEffect(() => {
    if (bypassAuth && !isRehydrating && !hasUser) {
      dispatch(
        setCredentials({
          user: DEV_MOCK_USER,
          tokens: { accessToken: 'dev', refreshToken: 'dev' },
        }),
      );
    }
  }, [bypassAuth, isRehydrating, hasUser, dispatch]);

  if (isRehydrating || (bypassAuth && !hasUser)) return null;

  return (
    <>
      <OfflineIndicator />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: Colors.background },
        }}
      >
        {!authed ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="SOS" component={EmergencyScreen} options={{ presentation: 'modal', cardStyle: { backgroundColor: Colors.dangerFaded } }} />
            <Stack.Screen name="Emergency" component={EmergencyScreen} options={{ title: 'Darurat' }} />
            <Stack.Screen name="MountainDetail" component={MountainDetailScreen} options={{ title: 'Detail Gunung' }} />
            <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Detail Trip' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Pengaturan' }} />
            <Stack.Screen name="CheckInOut" component={CheckInOutScreen} options={{ title: 'Check-in/Out' }} />
            <Stack.Screen name="VerifyIdentity" component={VerifyIdentityScreen} options={{ title: 'Verifikasi Identitas' }} />
          </>
        )}
      </Stack.Navigator>
    </>
  );
};

export default AppNavigator;