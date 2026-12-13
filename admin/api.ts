export class AdminApiError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

async function request(path: string, init: RequestInit) {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  });

  const body = (await response.json().catch(() => ({}))) as { error?: string };

  if (!response.ok) {
    throw new AdminApiError(body.error ?? "request");
  }

  return body;
}

export function savePost(id: string | null, payload: Record<string, unknown>) {
  return request(id ? `/api/admin/posts/${id}` : "/api/admin/posts", {
    method: id ? "PATCH" : "POST",
    body: JSON.stringify(payload),
  });
}

export function deletePost(id: string) {
  return request(`/api/admin/posts/${id}`, { method: "DELETE" });
}

export function setPostStatus(id: string, status: "draft" | "published") {
  return savePost(id, { status });
}

export function saveSettings(settings: Record<string, unknown>) {
  return request("/api/admin/settings", { method: "PUT", body: JSON.stringify({ settings }) });
}
