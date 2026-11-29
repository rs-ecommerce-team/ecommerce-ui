const BASE_URL = import.meta.env.VITE_API_URL;
export type AuthUserResponse = {
  id: number;
  name: string;
  email: string;
  firstName?: string;
  token: string;
};

export function loginUser(email: string, password: string): Promise<AuthUserResponse> {
  return authRequest<AuthUserResponse>('/auth/login', { email, password });
}

export function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthUserResponse> {
  return authRequest<AuthUserResponse>('/auth/register', { name, email, password });
}

async function authRequest<T>(endpoint: string, body: Record<string, string>): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Invalid email or password');
  }

  return response.json() as Promise<T>;
}
