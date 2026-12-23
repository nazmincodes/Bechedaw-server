import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const SSLCommerzPayment = require("sslcommerz-lts");

const getSSLCommerzInstance = () => {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  const isLive = process.env.SSLCOMMERZ_IS_SANDBOX !== "true";

  if (!storeId || !storePassword) {
    throw new Error("SSLCommerz credentials are missing in .env");
  }

  return new SSLCommerzPayment(
    storeId,
    storePassword,
    isLive
  );
};

// Create Payment Session
export const createSSLSession = async (data: any) => {
  const sslcz = getSSLCommerzInstance();

  return await sslcz.init(data);
};

// Validate Payment
export const validateSSLPayment = async (valId: string) => {
  const sslcz = getSSLCommerzInstance();

  return await sslcz.validate({
    val_id: valId,
  });
};
