import React from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import type { ModuleId } from "@control-room/shared";
import { moduleScreens } from "../../src/modules/registry";
import { moduleIcons } from "../../src/theme/theme";
import { Card, Muted, Screen, Subtitle } from "../../src/components/ui";

/**
 * Generic host for any module screen. It reads the module id from the URL and
 * renders whichever screen is registered for it. This one file serves every
 * module — new modules need no new route.
 */
export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: ModuleId }>();
  const Component = id ? moduleScreens[id] : undefined;

  const title = id ? `${moduleIcons[id] ?? "📦"}  ${cap(id)}` : "Module";

  return (
    <>
      <Stack.Screen options={{ title, headerBackTitle: "Home" }} />
      <Screen>
        {Component ? (
          <Component />
        ) : (
          <Card>
            <Subtitle>Coming soon</Subtitle>
            <Muted>
              This module is available on the server but doesn't have a screen in the app yet.
              Add one in src/modules/registry.tsx.
            </Muted>
          </Card>
        )}
      </Screen>
    </>
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
