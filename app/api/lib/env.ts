import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  appId: required("APP_ID"),
  appSecret: required("APP_SECRET"),
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),
  kimiAuthUrl: required("KIMI_AUTH_URL"),
  kimiOpenUrl: required("KIMI_OPEN_URL"),
  ownerUnionId: process.env.OWNER_UNION_ID ?? "",
  isMockMode: process.env.MOCK_MODE === "true" || !process.env.DATABASE_URL,
  // İyzico
  iyzicoApiKey: process.env.IYZICO_API_KEY ?? "",
  iyzicoSecretKey: process.env.IYZICO_SECRET_KEY ?? "",
  iyzicoBaseUrl: process.env.IYZICO_BASE_URL ?? "https://sandbox.iyzipay.com",
  // Public URL for callbacks (e.g. https://yourdomain.vercel.app)
  appPublicUrl: process.env.APP_PUBLIC_URL ?? "http://localhost:3000",
};
