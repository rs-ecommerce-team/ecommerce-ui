const BASE_URL = 'http://localhost:3000';
export type AuthUserResponse = {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  token: string;
};

export function loginUser(email: string, password: string): Promise<AuthUserResponse> {
  return authRequest<AuthUserResponse>('/auth/login', { email, password });
}

export function registerUser(
  username: string,
  email: string,
  password: string,
): Promise<AuthUserResponse> {
  return authRequest<AuthUserResponse>('/auth/register', { username, email, password });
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
