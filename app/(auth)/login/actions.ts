"use server";

import { signIn } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";

export type LoginState = { error?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/",
    });
  } catch (error) {
    const err = error as { digest?: string; type?: string };
    // El redirect interno de Next se relanza tal cual
    if (err.digest?.startsWith("NEXT_REDIRECT")) throw error;
    if (err.type === "CredentialsSignin") {
      return { error: "Credenciales inválidas o usuario inactivo." };
    }
    return { error: "No se pudo iniciar sesión. Intente nuevamente." };
  }

  return {};
}
