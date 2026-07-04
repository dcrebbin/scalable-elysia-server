import { z } from "zod";

export const documentTypeSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9_-]+$/);

export type DocumentType = z.infer<typeof documentTypeSchema>;

export const genericPayloadSchema = z.record(z.string(), z.unknown());

export type GenericPayload = z.infer<typeof genericPayloadSchema>;

export const documentRowSchema = z.object({
  id: z.uuid(),
  user_id: z.string(),
  document_type: documentTypeSchema,
  source: z.string().nullable(),
  version: z.string().nullable(),
  collected_at: z.string().nullable(),
  date_start: z.string().nullable(),
  date_end: z.string().nullable(),
  payload: z.unknown(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type DocumentRow = z.infer<typeof documentRowSchema>;

export const documentSummarySchema = documentRowSchema.omit({ payload: true });

export type DocumentSummary = z.infer<typeof documentSummarySchema>;

export const encryptedEnvelopeSchema = z.object({
  v: z.literal(1),
  ciphertext: z.string().min(1),
  iv: z.string().min(1),
});

export type EncryptedEnvelope = z.infer<typeof encryptedEnvelopeSchema>;

export function isEncryptedEnvelope(
  value: unknown,
): value is EncryptedEnvelope {
  return encryptedEnvelopeSchema.safeParse(value).success;
}

export type DocumentMetadata = {
  source: string | null;
  version: string | null;
  collected_at: string | null;
  date_start: string | null;
  date_end: string | null;
};

const emptyMetadata: DocumentMetadata = {
  source: null,
  version: null,
  collected_at: null,
  date_start: null,
  date_end: null,
};

export function extractDocumentMetadata(payload: unknown): DocumentMetadata {
  if (typeof payload !== "object" || payload === null) {
    return emptyMetadata;
  }

  const metadata = (payload as Record<string, unknown>).metadata;
  if (typeof metadata !== "object" || metadata === null) {
    return emptyMetadata;
  }

  const fields = metadata as Record<string, unknown>;
  return {
    source: typeof fields.source === "string" ? fields.source : null,
    version: typeof fields.version === "string" ? fields.version : null,
    collected_at:
      typeof fields.collected_at === "string" ? fields.collected_at : null,
    date_start: typeof fields.date_start === "string" ? fields.date_start : null,
    date_end: typeof fields.date_end === "string" ? fields.date_end : null,
  };
}

export function parseGenericPayload(payload: unknown): GenericPayload {
  return genericPayloadSchema.parse(payload);
}
