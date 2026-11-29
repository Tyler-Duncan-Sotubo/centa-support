"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { BackendError, SESSION_COOKIE, backend, dashboardUrl } from "@/lib/support-admin/backend";
import { requireOperatorToken } from "@/lib/support-admin/session";

/** How long a sign-in lasts: the platform token's own life. */
const SESSION_SECONDS = 12 * 60 * 60;

export type FormState = { error?: string; done?: boolean };

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  try {
    const { accessToken } = await backend<{ accessToken: string }>("platform/auth/login", {
      method: "POST",
      body: { email, password },
    });
    (await cookies()).set(SESSION_COOKIE, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_SECONDS,
    });
  } catch (error) {
    return {
      error:
        error instanceof BackendError && error.status === 401
          ? "That email and password don’t match a support account."
          : "Couldn’t sign in. Try again.",
    };
  }
  redirect("/admin");
}

export async function signOutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export type AccountHolder = {
  accountUserId: string;
  companyId: string;
  companyName: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: "hr_manager" | "super_admin";
};

/** HR managers and super admins to ask, by company name or email. */
export async function searchAccountHolders(query: string): Promise<AccountHolder[]> {
  const token = await requireOperatorToken();
  if (query.trim().length < 2) return [];
  return backend<AccountHolder[]>(`platform/support-access/search?q=${encodeURIComponent(query.trim())}`, {
    token,
  });
}

export async function requestAccessAction(_prev: FormState, form: FormData): Promise<FormState> {
  const token = await requireOperatorToken();
  const accountUserId = String(form.get("accountUserId") ?? "");
  const reason = String(form.get("reason") ?? "").trim();
  if (!accountUserId) return { error: "Choose who to ask first." };
  // The API's minimum too. The company reads this and decides on it.
  if (reason.length < 10) return { error: "Say what you’ll do. The company reads this before deciding." };
  try {
    await backend("platform/support-access/request", {
      method: "POST",
      body: { accountUserId, reason },
      token,
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Couldn’t send the request." };
  }
  revalidatePath("/admin");
  return { done: true };
}

/**
 * Starts a session: the API gives a one-time code, never the token, and
 * the dashboard swaps it for a session on its own server.
 */
export async function startSessionAction(grantId: string): Promise<{ error: string } | void> {
  const token = await requireOperatorToken();
  let code: string;
  try {
    ({ code } = await backend<{ code: string }>(`platform/support-access/${grantId}/handoff`, {
      method: "POST",
      token,
    }));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Couldn’t start the session." };
  }
  redirect(`${dashboardUrl()}/support-access/enter?code=${encodeURIComponent(code)}`);
}
