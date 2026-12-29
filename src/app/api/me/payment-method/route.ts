import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    type?: string;
    paypalEmail?: string;
  };

  if (body.type === "card") {
    return NextResponse.json(
      {
        error:
          "Por seguridad no guardamos datos de tarjeta. Usa PayPal como método de pago.",
      },
      { status: 400 }
    );
  }

  if (body.type !== "paypal") {
    return NextResponse.json({ error: "Método no soportado" }, { status: 400 });
  }

  const paypalEmail = (body.paypalEmail || "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(paypalEmail)) {
    return NextResponse.json(
      { error: "Ingresa un correo de PayPal válido" },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("profiles").upsert(
    {
      user_id: user.id,
      email: user.email ?? "",
      payment_method_type: "paypal",
      paypal_email: paypalEmail,
    },
    { onConflict: "user_id" }
  );
  if (error) {
    return NextResponse.json(
      { error: "No se pudo guardar el método de pago" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
