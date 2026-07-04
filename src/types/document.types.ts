import { t } from "elysia";

export const ErrorResponseSchema = t.Object({
  error: t.String(),
});

export const DocumentTypeParamsSchema = t.Object({
  type: t.String({ minLength: 1, maxLength: 64 }),
});

export const DocumentSummarySchema = t.Object({
  id: t.String({ format: "uuid" }),
  user_id: t.String(),
  document_type: t.String(),
  source: t.Nullable(t.String()),
  version: t.Nullable(t.String()),
  collected_at: t.Nullable(t.String()),
  date_start: t.Nullable(t.String()),
  date_end: t.Nullable(t.String()),
  created_at: t.String({ format: "date-time" }),
  updated_at: t.String({ format: "date-time" }),
});

export const DocumentSchema = t.Object({
  id: t.String({ format: "uuid" }),
  user_id: t.String(),
  document_type: t.String(),
  source: t.Nullable(t.String()),
  version: t.Nullable(t.String()),
  collected_at: t.Nullable(t.String()),
  date_start: t.Nullable(t.String()),
  date_end: t.Nullable(t.String()),
  payload: t.Unknown(),
  created_at: t.String({ format: "date-time" }),
  updated_at: t.String({ format: "date-time" }),
});

export const DocumentsListResponseSchema = t.Object({
  documents: t.Array(DocumentSummarySchema),
});

export const DocumentResponseSchema = t.Object({
  document: DocumentSchema,
});

export const UpsertDocumentBodySchema = t.Unknown();

export const authenticatedRoute = {
  security: [{ bearerAuth: [] }],
};
