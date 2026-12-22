import React, { useEffect } from 'react';
import { StatusBar, LogBox, Linking, Alert, StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { store, persistor } from './src/shared/store';
import { ThemeProvider, useTheme } from './src/config/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import LoadingScreen from './src/shared/components/LoadingScreen';
import { encryptionService } from './src/shared/services/encryption.service';
import { apiClient } from './src/shared/services/api-client';

LogBox.ignoreLogs(['Reanimated', 'ViewPropTypes']);

const handleDeepLink = async (url: string) => {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'jejak:') return;

    const path = parsed.pathname.replace(/^\/+/, '');
    if (path === 'confirm-email') {
      const token = parsed.searchParams.get('token');
      if (!token) return;

      const response = await apiClient.post<{ message: string }>(
        '/auth/confirm-email',
        { token },
      );
      Alert.alert(
        'Email terverifikasi',
        `${response.data.message}\n\nSilakan masuk dengan akun Anda.`,
        [{ text: 'OK' }],
      );
    }
  } catch {
    // Ignore malformed or unreachable deep links silently.
  }
};

const AppContent: React.FC = () => {
  const { colors, isDark, navigationTheme } = useTheme();

  useEffect(() => {
    encryptionService.getOrCreateKey().catch((err) => {
      console.warn('Init warning:', err);
    });
  }, []);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });

    Linking.getInitialURL()
      .then((url) => {
        if (url) handleDeepLink(url);
      })
      .catch(() => {});

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView
      style={[styles.root, { backgroundColor: colors.background }]}
    >
      <SafeAreaProvider>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={colors.surface}
          translucent={false}
        />
        <NavigationContainer theme={navigationTheme}>
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const App: React.FC = () => (
  <Provider store={store}>
    <ThemeProvider>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </ThemeProvider>
  </Provider>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export default App;
