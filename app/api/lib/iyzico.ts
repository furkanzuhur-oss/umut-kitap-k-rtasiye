/**
 * Iyzico REST API helper — PCI-DSS compliant ödeme altyapısı
 * Kart verisi hiçbir zaman bizim DB'ye kaydedilmez, doğrudan Iyzico'ya iletilir.
 */
import crypto from "crypto";
import { env } from "./env";

// ─── Auth helper ───────────────────────────────────────────────
function buildAuth(bodyStr: string): Record<string, string> {
  const randomKey = crypto.randomBytes(8).toString("hex");
  const hash = crypto
    .createHmac("sha256", env.iyzicoSecretKey)
    .update(env.iyzicoApiKey + randomKey + bodyStr)
    .digest("base64");
  return {
    Authorization: `IYZWS ${env.iyzicoApiKey}:${hash}`,
    "x-iyzi-rnd": randomKey,
    "x-iyzi-client-version": "umut-kitap-1.0.0",
    "Content-Type": "application/json",
  };
}

async function post<T>(path: string, body: object): Promise<T> {
  const bodyStr = JSON.stringify(body);
  const response = await fetch(`${env.iyzicoBaseUrl}${path}`, {
    method: "POST",
    headers: buildAuth(bodyStr),
    body: bodyStr,
  });
  return response.json() as Promise<T>;
}

// ─── Types ─────────────────────────────────────────────────────
export interface IyzicoCard {
  cardHolderName: string;
  cardNumber: string;
  expireYear: string;
  expireMonth: string;
  cvc: string;
}

export interface IyzicoBuyer {
  id: string;
  name: string;
  surname: string;
  email: string;
  gsmNumber: string;
  identityNumber: string; // TC Kimlik (sandbox: "74300864791")
  ip: string;
  registrationAddress: string;
  city: string;
  country: string;
}

export interface IyzicoAddress {
  contactName: string;
  city: string;
  country: string;
  address: string;
}

export interface IyzicoBasketItem {
  id: string;
  name: string;
  category1: string;
  itemType: "PHYSICAL" | "VIRTUAL";
  price: string;
}

export interface Initialize3DSRequest {
  locale?: string;
  conversationId: string;
  price: string;
  paidPrice: string;
  currency?: string;
  installment?: string;
  basketId: string;
  paymentChannel?: string;
  paymentGroup?: string;
  callbackUrl: string;
  paymentCard: IyzicoCard;
  buyer: IyzicoBuyer;
  shippingAddress: IyzicoAddress;
  billingAddress: IyzicoAddress;
  basketItems: IyzicoBasketItem[];
}

export interface Initialize3DSResponse {
  status: string;
  errorCode?: string;
  errorMessage?: string;
  locale?: string;
  systemTime?: number;
  conversationId?: string;
  threeDSHtmlContent?: string; // Base64 encoded HTML
  checkoutFormContent?: string;
}

export interface Auth3DSRequest {
  locale?: string;
  conversationId: string;
  paymentId: string;
  conversationData: string;
}

export interface Auth3DSResponse {
  status: string;
  errorCode?: string;
  errorMessage?: string;
  paymentId?: string;
  price?: string;
  paidPrice?: string;
  currency?: string;
  conversationId?: string;
  paymentStatus?: string;
  fraudStatus?: number;
}

// ─── API calls ─────────────────────────────────────────────────

/** 3D Secure ödemeyi başlat → HTML form döner (iframe'de render edilecek) */
export function initialize3DS(req: Initialize3DSRequest) {
  return post<Initialize3DSResponse>("/payment/3dsecure/initialize", {
    locale: "tr",
    currency: "TRY",
    installment: "1",
    paymentChannel: "WEB",
    paymentGroup: "PRODUCT",
    ...req,
  });
}

/** 3D Secure ödemeyi tamamla (callback sonrası çağrılır) */
export function auth3DS(req: Auth3DSRequest) {
  return post<Auth3DSResponse>("/payment/3dsecure/auth", {
    locale: "tr",
    ...req,
  });
}
