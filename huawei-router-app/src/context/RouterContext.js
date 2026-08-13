import React, { createContext, useContext, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { HiLinkClient } from '../api/hilinkClient';
import { createRouterApi } from '../api/routerApi';

const RouterContext = createContext(null);
const CREDS_KEY = 'router_creds';

export function RouterProvider({ children }) {
  const [client] = useState(() => new HiLinkClient('http://192.168.8.1'));
  const [api] = useState(() => createRouterApi(client));
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(
    async (username, password, remember) => {
      setLoading(true);
      setError(null);
      try {
        await client.login(username, password);
        setIsLoggedIn(true);
        if (remember) {
          // Stored via SecureStore, which uses Android Keystore-backed
          // encryption under the hood (not plain AsyncStorage).
          await SecureStore.setItemAsync(
            CREDS_KEY,
            JSON.stringify({ username, password })
          );
        }
        return true;
      } catch (e) {
        setError('Login failed. Check that you are connected to the router WiFi.');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [client]
  );

  const tryAutoLogin = useCallback(async () => {
    const saved = await SecureStore.getItemAsync(CREDS_KEY);
    if (saved) {
      const { username, password } = JSON.parse(saved);
      return login(username, password, false);
    }
    return false;
  }, [login]);

  const logout = useCallback(async () => {
    await client.logout();
    setIsLoggedIn(false);
    await SecureStore.deleteItemAsync(CREDS_KEY);
  }, [client]);

  return (
    <RouterContext.Provider
      value={{ client, api, isLoggedIn, loading, error, login, logout, tryAutoLogin }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}
