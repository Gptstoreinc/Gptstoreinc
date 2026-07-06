export class ApiError extends Error {
  status: number;
  issues?: unknown;
  constructor(status: number, message: string, issues?: unknown) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, (body as { error?: string }).error ?? `Request failed (${res.status})`, (body as { issues?: unknown }).issues);
  }
  return body as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'POST', body: data === undefined ? undefined : JSON.stringify(data) }),
  patch: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'PATCH', body: data === undefined ? undefined : JSON.stringify(data) }),
};

export interface Application {
  application_id: string;
  status: string;
  loan_purpose: string | null;
  requested_amount: number | null;
  repay_date: string | null;
  full_name: string | null;
  date_of_birth: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  email: string | null;
  email_verified: 0 | 1;
  phone: string | null;
  phone_verified: 0 | 1;
  ssn_last4: string | null;
  credit_score: number | null;
  plaid_item_id: string | null;
  bank_name: string | null;
  account_mask: string | null;
  card_brand: string | null;
  card_last4: string | null;
  autopay_enabled: 0 | 1;
  submitted_at: string | null;
  approved_at: string | null;
  funded_at: string | null;
  created_at: string;
  updated_at: string;
}
