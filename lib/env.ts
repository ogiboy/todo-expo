type EnvShape = {
  databaseUrl: string;
  databaseUrlUnpooled: string;
  neonProjectId: string;
  stackProjectId: string;
  stackPublishableKey: string;
  blobToken: string;
};

export const env: EnvShape = {
  // Use direct property access so Metro/Expo can inline these at build time
  // for web/static builds; dynamic lookups won't be injected in the browser.
  databaseUrl: process.env.EXPO_PUBLIC_DATABASE_URL ?? "",
  databaseUrlUnpooled: process.env.EXPO_PUBLIC_DATABASE_URL_UNPOOLED ?? "",
  neonProjectId: process.env.EXPO_PUBLIC_NEON_PROJECT_ID ?? "",
  stackProjectId: process.env.EXPO_PUBLIC_STACK_PROJECT_ID ?? "",
  stackPublishableKey: process.env.EXPO_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY ?? "",
  blobToken: process.env.EXPO_PUBLIC_BLOB_READ_WRITE_TOKEN ?? "",
};

export const assertEnv = () => {
  if (!env.databaseUrl) {
    console.warn(
      "[env] Missing EXPO_PUBLIC_DATABASE_URL. Neon client calls will fail until it is provided."
    );
  }
};
