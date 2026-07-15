import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter } from "expo-router";
import type { ModuleId } from "@control-room/shared";
import { useAuth } from "../src/store/auth";
import { Button, Card, Field, Muted, Screen, Subtitle, Title } from "../src/components/ui";
import { moduleColors, moduleIcons, theme } from "../src/theme/theme";

interface ModuleInfo {
  id: ModuleId;
  title: string;
  description: string;
}

export default function Home() {
  const { ready, password } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.bg }}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return password ? <Dashboard /> : <SignIn />;
}

function SignIn() {
  const { signIn } = useAuth();
  const [password, setPassword] = useState("");
  const [who, setWho] = useState("");

  return (
    <Screen>
      <Title>Household Control Room</Title>
      <Muted>Sign in with your household password to manage everything in one place.</Muted>
      <Card>
        <Subtitle>Your name</Subtitle>
        <Field value={who} onChangeText={setWho} placeholder="e.g. Alex" autoCapitalize="words" />
        <Subtitle>Household password</Subtitle>
        <Field value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
        <Button
          label="Enter"
          onPress={() => signIn(password.trim(), who.trim() || "household")}
        />
      </Card>
    </Screen>
  );
}

function Dashboard() {
  const { api, who, signOut } = useAuth();
  const router = useRouter();
  const [modules, setModules] = useState<ModuleInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setModules(await api.get<ModuleInfo[]>("/api/modules"));
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, []);

  return (
    <Screen>
      <Title>Hi {who} 👋</Title>
      <Muted>What are we managing today?</Muted>

      {error ? (
        <Card accent={theme.colors.danger}>
          <Subtitle>Can't reach the server</Subtitle>
          <Muted>{error}</Muted>
          <Muted>Check that the API is running and EXPO_PUBLIC_API_URL is set correctly.</Muted>
          <Button label="Sign out" variant="ghost" onPress={signOut} />
        </Card>
      ) : (
        modules.map((m) => (
          <Card key={m.id} accent={moduleColors[m.id]} onPress={() => router.push(`/module/${m.id}`)}>
            <Subtitle>
              {moduleIcons[m.id] ?? "📦"}  {m.title}
            </Subtitle>
            <Muted>{m.description}</Muted>
          </Card>
        ))
      )}

      {!error && modules.length > 0 ? (
        <Button label="Sign out" variant="ghost" onPress={signOut} />
      ) : null}
    </Screen>
  );
}
