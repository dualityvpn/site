/** Your API envelope: meta + data that may be object | array | null */
export type ApiEnvelope<T> = {
  meta: object | null;
  data: T | null;
};

/** Generic API error shape (adjust if your backend differs) */
export type ApiError = {
  error?: string;
  message?: string;
  statusCode?: number;
};
