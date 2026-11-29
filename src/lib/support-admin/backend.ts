/**
 * Calls to the CentaHR API from this app's server, as the signed-in
 * support operator. Only server components and server actions import this:
 * the operator's token never reaches a browser.
 */

export const SESSION_COOKIE = "centa_support_session";

function backendUrl() {
  // Trimmed: a stray space or newline in a hosting setting fails confusingly.
  const url = process.env.BACKEND_URL?.trim();
  if (!url) throw new Error("BACKEND_URL is not set");
  return url.replace(/\/+$/, "");
}

/** Where a support session opens: the dashboard's address. */
export function dashboardUrl() {
  const url = process.env.DASHBOARD_URL?.trim();
  if (!url) throw new Error("DASHBOARD_URL is not set");
  return url.replace(/\/+$/, "");
}

export class BackendError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** A call to `/api/<path>`, unwrapping `{ status, data }` and the API's error messages. */
export async function backend<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: unknown; token?: string } = {},
): Promise<T> {
  const res = await fetch(`${backendUrl()}/api/${path.replace(/^\//, "")}`, {
    method: options.method ?? "GET",
    headers: {
      // Only with a body: the API refuses a JSON content type with nothing
      // in it ("Body cannot be empty…"), as Start session's POST has.
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const payload = (await res.json().catch(() => null)) as
    | { status?: string; data?: T; message?: string | string[]; error?: { message?: string | string[] } }
    | null;
  if (!res.ok) {
    const message = payload?.error?.message ?? payload?.message;
    throw new BackendError(
      (Array.isArray(message) ? message.join(", ") : message) || `The API answered ${res.status}.`,
      res.status,
    );
  }
  if (payload && typeof payload === "object" && "data" in payload && "status" in payload) {
    return payload.data as T;
  }
  return payload as T;
}
