import { Elysia } from "elysia";
import { z } from "zod";

import { logInfo, logWarn } from "../lib/logger";
import { authPlugin } from "../plugins/auth.plugin";
import {
  authenticatedRoute,
  DocumentResponseSchema,
  DocumentsListResponseSchema,
  DocumentTypeParamsSchema,
  ErrorResponseSchema,
  UpsertDocumentBodySchema,
} from "../types/document.types";
import {
  documentTypeSchema,
  encryptedEnvelopeSchema,
} from "../schemas/document";
import {
  getLatestDocument,
  listDocuments,
  upsertDocument,
  upsertEncryptedDocument,
} from "../services/upload.service";

export const uploadRoutes = new Elysia({ name: "upload-routes" })
  .use(authPlugin)
  .get(
    "/me/documents",
    async ({ user, status }) => {
      try {
        const documents = await listDocuments(user.userId);
        return { documents };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to list documents";
        logWarn("Failed to list documents", { message, userId: user.userId });
        return status(500, { error: message });
      }
    },
    {
      detail: {
        ...authenticatedRoute,
        tags: ["Upload"],
        summary: "List documents for the authenticated user",
      },
      response: {
        200: DocumentsListResponseSchema,
        401: ErrorResponseSchema,
        500: ErrorResponseSchema,
      },
    },
  )
  .get(
    "/me/documents/:type",
    async ({ user, params, status }) => {
      const parsedType = documentTypeSchema.safeParse(params.type);
      if (!parsedType.success) {
        return status(400, { error: "Invalid document type" });
      }

      try {
        const document = await getLatestDocument(user.userId, parsedType.data);

        if (!document) {
          return status(404, { error: "Document not found" });
        }

        return {
          document: {
            ...document.row,
            payload: document.payload,
          },
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to fetch document";
        logWarn("Failed to fetch document", {
          type: parsedType.data,
          userId: user.userId,
          message,
        });
        return status(500, { error: message });
      }
    },
    {
      params: DocumentTypeParamsSchema,
      detail: {
        ...authenticatedRoute,
        tags: ["Upload"],
        summary: "Get the latest document by type",
      },
      response: {
        200: DocumentResponseSchema,
        400: ErrorResponseSchema,
        401: ErrorResponseSchema,
        404: ErrorResponseSchema,
        500: ErrorResponseSchema,
      },
    },
  )
  .put(
    "/me/documents/:type",
    async ({ user, params, body, request, status }) => {
      const uploadBody: unknown = body;
      const parsedType = documentTypeSchema.safeParse(params.type);
      if (!parsedType.success) {
        return status(400, { error: "Invalid document type" });
      }

      const contentLength = request.headers.get("content-length");
      logInfo("Document upload started", {
        type: parsedType.data,
        userId: user.userId,
        contentLength: contentLength ? `${contentLength} bytes` : null,
      });

      try {
        const parsedEnvelope = encryptedEnvelopeSchema.safeParse(uploadBody);
        const document = parsedEnvelope.success
          ? await upsertEncryptedDocument(
              user.userId,
              parsedType.data,
              parsedEnvelope.data,
            )
          : await upsertDocument(user.userId, parsedType.data, uploadBody);

        logInfo("Document upload succeeded", {
          type: parsedType.data,
          documentId: document.row.id,
          userId: user.userId,
        });

        return {
          document: {
            ...document.row,
            payload: document.payload,
          },
        };
      } catch (error) {
        if (error instanceof z.ZodError) {
          logWarn("Document upload rejected: schema validation failed", {
            type: parsedType.data,
            userId: user.userId,
            issues: error.issues.map((issue) => issue.message),
          });
          return status(400, {
            error: error.issues.map((issue) => issue.message).join("; "),
          });
        }

        const message =
          error instanceof Error ? error.message : "Failed to upsert document";
        logWarn("Document upload failed", {
          type: parsedType.data,
          userId: user.userId,
          message,
        });
        return status(500, { error: message });
      }
    },
    {
      params: DocumentTypeParamsSchema,
      body: UpsertDocumentBodySchema,
      detail: {
        ...authenticatedRoute,
        tags: ["Upload"],
        summary: "Create or replace a document",
      },
      response: {
        200: DocumentResponseSchema,
        400: ErrorResponseSchema,
        401: ErrorResponseSchema,
        500: ErrorResponseSchema,
      },
    },
  );
