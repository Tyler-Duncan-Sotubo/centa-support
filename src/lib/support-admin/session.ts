import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { BackendError, SESSION_COOKIE, backend } from "./backend";

export type Operator = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
};

/** The operator's platform token, from the httpOnly session cookie. */
export async function operatorToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/**
 * The signed-in support operator, checked with the API on each request: a
 * deactivated account stops working at once, not when its cookie lapses.
 */
export const currentOperator = cache(async (): Promise<Operator | null> => {
  const token = await operatorToken();
  if (!token) return null;
  try {
    const { admin } = await backend<{ admin: Operator }>("platform/auth/me", { token });
    return admin;
  } catch (error) {
    if (error instanceof BackendError && error.status === 401) return null;
    throw error;
  }
});

/** For pages: the operator, or the sign-in page. */
export async function requireOperatorPage() {
  const operator = await currentOperator();
  if (!operator) redirect("/admin/login");
  return operator;
}

/** For server actions, which anyone can post to: the token, or a refusal. */
export async function requireOperatorToken() {
  const operator = await currentOperator();
  const token = await operatorToken();
  if (!operator || !token) throw new Error("Your session has ended. Sign in again.");
  return token;
}
