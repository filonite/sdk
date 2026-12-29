export interface FiloniteErrorFields {
  readonly status?: number | null;
  readonly details?: Readonly<Record<string, unknown>> | null;
  readonly idempotencyKey?: string | null;
  readonly cursor?: string | null;
  readonly cause?: unknown;
}

export class FiloniteError extends Error {
  override readonly name = "FiloniteError";
  readonly code: string;
  readonly status: number | null;
  readonly details: Readonly<Record<string, unknown>> | null;
  readonly idempotencyKey: string | null;
  readonly cursor: string | null;

  constructor(code: string, message: string, fields: FiloniteErrorFields = {}) {
    super(message, fields.cause === undefined ? undefined : { cause: fields.cause });
    this.code = code;
    this.status = fields.status ?? null;
    this.details = fields.details ?? null;
    this.idempotencyKey = fields.idempotencyKey ?? null;
    this.cursor = fields.cursor ?? null;
  }
}
