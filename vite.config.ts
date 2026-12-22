// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv, type ConfigEnv } from "vite";

export default (env: ConfigEnv) => {
  // Publishing can supply Cloud settings under server names instead of VITE_*.
  // Only these two public values may be embedded in the browser bundle.
  const settings = loadEnv(env.mode, process.cwd(), "");
  const url = settings.VITE_SUPABASE_URL || settings.SUPABASE_URL;
  const key = settings.VITE_SUPABASE_PUBLISHABLE_KEY || settings.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing public Lovable Cloud connection settings. Publishing stopped to prevent a broken sign-in page.");
  }
  if (key.startsWith("sb_secret_")) {
    throw new Error("The browser requires a publishable key, not a private key.");
  }
  return defineConfig({
    vite: {
      define: {
        "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(url),
        "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(key),
      },
    },
    tanstackStart: {
      // Keep the existing SSR error wrapper.
      server: { entry: "server" },
    },
  })(env);
};
