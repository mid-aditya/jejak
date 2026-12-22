import React, { useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useAppSelector, useAppDispatch } from '../shared/store';
import {
  selectIsAuthenticated,
  setCredentials,
  DEV_MOCK_USER,
} from '../shared/store/slices/authSlice';
import { startNetworkMonitoring } from '../shared/store/slices/offlineSlice';
import { useTheme } from '../config/ThemeContext';
import { FontStyle, Spacing } from '../config/theme';
import { featureFlags } from '../config/env';
import OfflineIndicator from '../shared/components/OfflineIndicator';
import LoadingScreen from '../shared/components/LoadingScreen';

import LoginScreen from '../features/auth/LoginScreen';
import RegisterScreen from '../features/auth/RegisterScreen';
import VerifyEmailScreen from '../features/auth/VerifyEmailScreen';
import ForgotPasswordScreen from '../features/auth/ForgotPasswordScreen';
import SettingsScreen from '../features/auth/SettingsScreen';
import VerifyIdentityScreen from '../features/auth/VerifyIdentityScreen';
import ProfileScreen from '../features/auth/ProfileScreen';

import DashboardScreen from '../features/dashboard/DashboardScreen';

import MapsScreen from '../features/maps/MapsScreen';
import MountainDetailScreen from '../features/maps/MountainDetailScreen';
import TripDetailScreen from '../features/maps/TripDetailScreen';

import EmergencyScreen from '../features/emergency/EmergencyScreen';
import CheckInOutScreen from '../features/emergency/CheckInOutScreen';

import CommunityScreen from '../features/community/CommunityScreen';
import MarketplaceScreen from '../features/marketplace/MarketplaceScreen';

import type {
  AuthStackParamList,
  MainTabParamList,
  RootStackParamList,
} from './types';

const Stack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_CONFIG: Record<
  keyof MainTabParamList,
  { label: string; active: string; inactive: string }
> = {
  Home: {
    label: 'Beranda',
    active: 'compass',
    inactive: 'compass-outline',
  },
  Maps: {
    label: 'Peta',
    active: 'map-marker-radius',
    inactive: 'map-marker-radius-outline',
  },
  Community: {
    label: 'Komunitas',
    active: 'forum',
    inactive: 'forum-outline',
  },
  Marketplace: {
    label: 'Jual Beli',
    active: 'storefront',
    inactive: 'storefront-outline',
  },
  Profile: {
    label: 'Profil',
    active: 'account-circle',
    inactive: 'account-circle-outline',
  },
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: bottomPad,
        },
      ]}
      accessibilityRole="tablist"
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const cfg = TAB_CONFIG[route.name as keyof MainTabParamList];
        const color = isFocused ? colors.primary : colors.textTertiary;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name as never);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? cfg.label}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            activeOpacity={0.72}
            style={styles.tabItem}
          >
            <View
              style={[
                styles.activeIndicator,
                {
                  backgroundColor: isFocused ? colors.primary : 'transparent',
                },
              ]}
            />
            <Icon
              name={isFocused ? cfg.active : cfg.inactive}
              size={22}
              color={color}
            />
            <Text
              style={[
                styles.tabLabel,
                isFocused ? FontStyle.bold : FontStyle.medium,
                { color },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {cfg.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const renderTabBar = (props: BottomTabBarProps) => <CustomTabBar {...props} />;

const AuthNavigator: React.FC = () => {
  const { colors, reduceMotion } = useTheme();
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: colors.background },
        animationEnabled: !reduceMotion,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
};

const TabNavigator: React.FC = () => {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      sceneContainerStyle={{ backgroundColor: colors.background }}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Maps" component={MapsScreen} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="Marketplace" component={MarketplaceScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { colors, reduceMotion } = useTheme();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isRehydrating = useAppSelector((s) => s.auth.isRehydrating);
  const hasUser = useAppSelector((s) => Boolean(s.auth.user));
  const bypassAuth = __DEV__ && featureFlags.skipAuth;
  const authed = isAuthenticated || bypassAuth;

  useEffect(() => {
    dispatch(startNetworkMonitoring());
  }, [dispatch]);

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

  if (isRehydrating || (bypassAuth && !hasUser)) {
    return <LoadingScreen message="Menyiapkan sesi..." />;
  }

  return (
    <View style={[styles.shell, { backgroundColor: colors.background }]}>
      <OfflineIndicator />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: colors.background },
          animationEnabled: !reduceMotion,
        }}
      >
        {!authed ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen
              name="SOS"
              component={EmergencyScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen name="Emergency" component={EmergencyScreen} />
            <Stack.Screen
              name="MountainDetail"
              component={MountainDetailScreen}
            />
            <Stack.Screen name="TripDetail" component={TripDetailScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="CheckInOut" component={CheckInOutScreen} />
            <Stack.Screen
              name="VerifyIdentity"
              component={VerifyIdentityScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 0,
    paddingHorizontal: Spacing.xs,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    paddingTop: 8,
    paddingBottom: 2,
    paddingHorizontal: 2,
    gap: 3,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: '24%',
    right: '24%',
    height: 2.5,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },
});

export default AppNavigator;
