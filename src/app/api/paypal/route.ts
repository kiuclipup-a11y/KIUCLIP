import { NextResponse } from "next/server";
import { PAYPAL_ENV, paypalAccessToken } from "@/lib/paypal";

export async function GET() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_SECRET) {
    return NextResponse.json({
      ok: false,
      env: PAYPAL_ENV,
      error: "El pago no está configurado. Contacta a soporte.",
    });
  }

  try {
    await paypalAccessToken();
  } catch {
    return NextResponse.json({
      ok: false,
      env: PAYPAL_ENV,
      error:
        "Las credenciales de PayPal no son válidas. Revisa la configuración de pagos.",
    });
  }

  return NextResponse.json({
    ok: true,
    env: PAYPAL_ENV,
    clientId: process.env.PAYPAL_CLIENT_ID,
  });
}
