import {
  documentRowSchema,
  documentSummarySchema,
  extractDocumentMetadata,
  isEncryptedEnvelope,
  parseGenericPayload,
  type DocumentRow,
  type DocumentSummary,
  type DocumentType,
  type EncryptedEnvelope,
} from "../schemas/document";

type StoredDocument = DocumentRow;

const documentsByKey = new Map<string, StoredDocument>();

function documentKey(userId: string, documentType: DocumentType): string {
  return `${userId}:${documentType}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function parseStoredPayload(payload: unknown): unknown {
  if (isEncryptedEnvelope(payload)) {
    return payload;
  }

  return parseGenericPayload(payload);
}

export async function listDocuments(
  userId: string,
): Promise<DocumentSummary[]> {
  const documents = [...documentsByKey.values()]
    .filter((document) => document.user_id === userId)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  return documentSummarySchema.array().parse(documents);
}

export async function getLatestDocument(
  userId: string,
  documentType: DocumentType,
): Promise<{ row: DocumentRow; payload: unknown } | null> {
  const row = documentsByKey.get(documentKey(userId, documentType));
  if (!row) {
    return null;
  }

  const parsedRow = documentRowSchema.parse(row);
  return { row: parsedRow, payload: parseStoredPayload(parsedRow.payload) };
}

export async function upsertDocument(
  userId: string,
  documentType: DocumentType,
  payload: unknown,
): Promise<{ row: DocumentRow; payload: unknown }> {
  const validatedPayload = parseGenericPayload(payload);
  const metadata = extractDocumentMetadata(validatedPayload);
  const key = documentKey(userId, documentType);
  const existing = documentsByKey.get(key);
  const timestamp = nowIso();

  const row = documentRowSchema.parse({
    id: existing?.id ?? crypto.randomUUID(),
    user_id: userId,
    document_type: documentType,
    source: metadata.source,
    version: metadata.version,
    collected_at: metadata.collected_at,
    date_start: metadata.date_start,
    date_end: metadata.date_end,
    payload: validatedPayload,
    created_at: existing?.created_at ?? timestamp,
    updated_at: timestamp,
  });

  documentsByKey.set(key, row);
  return { row, payload: validatedPayload };
}

export async function upsertEncryptedDocument(
  userId: string,
  documentType: DocumentType,
  envelope: EncryptedEnvelope,
): Promise<{ row: DocumentRow; payload: EncryptedEnvelope }> {
  const key = documentKey(userId, documentType);
  const existing = documentsByKey.get(key);
  const timestamp = nowIso();

  const row = documentRowSchema.parse({
    id: existing?.id ?? crypto.randomUUID(),
    user_id: userId,
    document_type: documentType,
    source: null,
    version: null,
    collected_at: null,
    date_start: null,
    date_end: null,
    payload: envelope,
    created_at: existing?.created_at ?? timestamp,
    updated_at: timestamp,
  });

  documentsByKey.set(key, row);
  return { row, payload: envelope };
}
