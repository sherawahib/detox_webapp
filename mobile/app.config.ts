import type { ConfigContext, ExpoConfig } from "expo/config";

const basePath = process.env.EXPO_WEB_BASE_PATH?.trim() ?? "";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? "Health Challenge Test",
  slug: config.slug ?? "acuactiv",
  experiments: {
    ...config.experiments,
    typedRoutes: true,
    baseUrl: basePath || undefined,
  },
});
