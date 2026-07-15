import { createApp } from "./app";
import { env, assertConfig } from "./env";

assertConfig();

const app = createApp();

app.listen(env.port, () => {
  console.log(`[control-room] server listening on http://localhost:${env.port}`);
  console.log(`[control-room] using Claude model: ${env.claudeModel}`);
});
