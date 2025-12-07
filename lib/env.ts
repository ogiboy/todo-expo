type EnvShape = {
  databaseUrl: string;
  databaseUrlUnpooled: string;
  neonProjectId: string;
  stackProjectId: string;
  stackPublishableKey: string;
  blobToken: string;
};

const get = (key: string) => process.env[key] ?? "";

export const env: EnvShape = {
  databaseUrl: get("EXPO_PUBLIC_DATABASE_URL"),
  databaseUrlUnpooled: get("EXPO_PUBLIC_DATABASE_URL_UNPOOLED"),
  neonProjectId: get("EXPO_PUBLIC_NEON_PROJECT_ID"),
  stackProjectId: get("EXPO_PUBLIC_STACK_PROJECT_ID"),
  stackPublishableKey: get("EXPO_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY"),
  blobToken: get("EXPO_PUBLIC_BLOB_READ_WRITE_TOKEN"),
};

export const assertEnv = () => {
  if (!env.databaseUrl) {
    console.warn(
      "[env] Missing EXPO_PUBLIC_DATABASE_URL. Neon client calls will fail until it is provided."
    );
  }
};
