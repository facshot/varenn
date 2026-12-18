// Runs the e2e suite on Firefox, WebKit (Safari) and mobile Safari.
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["playwright", "test", "--project=firefox", "--project=webkit", "--project=mobile-safari", "--workers=2", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, ENGINES: "1" },
});
process.exit(r.status ?? 1);
