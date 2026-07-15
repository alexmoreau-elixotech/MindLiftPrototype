import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createApiClient, type ApiClient } from "../api/client";

interface AuthState {
  ready: boolean;
  password: string | null;
  /** Which of the two of you is using the app (used as "createdBy"). */
  who: string;
  api: ApiClient;
  signIn: (password: string, who: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const PW_KEY = "cr.password";
const WHO_KEY = "cr.who";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState<string | null>(null);
  const [who, setWho] = useState<string>("household");

  useEffect(() => {
    (async () => {
      const [pw, savedWho] = await Promise.all([
        AsyncStorage.getItem(PW_KEY),
        AsyncStorage.getItem(WHO_KEY),
      ]);
      setPassword(pw);
      if (savedWho) setWho(savedWho);
      setReady(true);
    })();
  }, []);

  // The API client reads the password lazily, so it always uses the latest value.
  const api = useMemo(() => createApiClient(() => password), [password]);

  const value: AuthState = {
    ready,
    password,
    who,
    api,
    signIn: async (pw, whoName) => {
      await AsyncStorage.setItem(PW_KEY, pw);
      await AsyncStorage.setItem(WHO_KEY, whoName);
      setPassword(pw);
      setWho(whoName);
    },
    signOut: async () => {
      await AsyncStorage.removeItem(PW_KEY);
      setPassword(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
