const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  githubUsername?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  accessToken?: string;
  user?: {
    id?: string;
    _id?: string;
    name?: string;
    email?: string;
    githubUsername?: string;
  };
  message?: string;
}

export function getStoredToken(): string | null {
  return localStorage.getItem("token");
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem("token", token);
  } else {
    localStorage.removeItem("token");
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      json.message || json.error || `Request failed (${res.status})`
    );
  }

  const payload =
    json && typeof json === "object" && "data" in json && json.data !== undefined
      ? json.data
      : json;

  return payload as T;
}

export function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCurrentUser() {
  return request<{ user?: AuthResponse["user"] } & AuthResponse["user"]>(
    "/auth/me"
  );
}

export function getMyPortfolios<T = unknown>(): Promise<T> {
  return request<T>("/portfolios/me");
}