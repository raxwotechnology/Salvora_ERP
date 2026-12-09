// Browser-side fetch helper for the admin panel.
export class ClientApiError extends Error {
  status;
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export async function api(url, init = {}) {
  let res;
  try {
    res = await fetch(url, {
      method: init.method ?? (init.body !== undefined ? "POST" : "GET"),
      headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw new ClientApiError(0, "Network error. Check your connection and try again.");
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (res.status === 401 && !url.startsWith("/api/auth/login")) {
    if (typeof window !== "undefined") window.location.href = "/admin/login";
    throw new ClientApiError(401, "Please sign in again");
  }
  if (!res.ok) {
    const msg = data?.error ?? "Something went wrong. Please try again.";
    throw new ClientApiError(res.status, msg);
  }
  return data;
}
export const errMsg = (e) => (e instanceof Error ? e.message : "Something went wrong");
