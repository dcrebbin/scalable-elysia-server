export const openApiDocumentation = {
  info: {
    title: "Scalable Server API",
    version: "1.0.0",
    description: "Scalable Server API",
  },
  tags: [
    { name: "Health", description: "Service health endpoints" },
    { name: "Test", description: "Test endpoints" },
    { name: "Upload", description: "Generic document upload endpoints" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http" as const,
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "WorkOS access token issued to the client.",
      },
    },
  },
};
