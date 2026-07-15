import React from "react";
import Markdown from "react-native-markdown-display";
import { theme } from "../theme/theme";

/** Renders Claude's Markdown output with the app's dark theme. */
export function MarkdownView({ children }: { children: string }) {
  return (
    <Markdown
      style={{
        body: { color: theme.colors.text, fontSize: 15, lineHeight: 22 },
        heading1: { color: theme.colors.text, fontSize: 20, fontWeight: "700", marginTop: 8 },
        heading2: { color: theme.colors.text, fontSize: 18, fontWeight: "700", marginTop: 8 },
        heading3: { color: theme.colors.text, fontSize: 16, fontWeight: "600", marginTop: 6 },
        bullet_list: { marginVertical: 4 },
        code_inline: {
          backgroundColor: theme.colors.surfaceAlt,
          color: theme.colors.text,
          borderRadius: 4,
          paddingHorizontal: 4,
        },
        fence: { backgroundColor: theme.colors.surfaceAlt, color: theme.colors.text, borderRadius: 8 },
        hr: { backgroundColor: theme.colors.border },
        link: { color: theme.colors.primary },
      }}
    >
      {children}
    </Markdown>
  );
}
