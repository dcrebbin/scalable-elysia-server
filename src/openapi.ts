export const openApiDocumentation = {
  info: {
    title: "Scalable Server API",
    version: "1.0.0",
    description: "Scalable Server API",
  },
  tags: [
    { name: "Health", description: "Service health endpoints" },
    {
      name: "Test",
      description: "Test endpoints",
    },
  ],
  components: {
    securitySchemes: {
      workosSession: {
        type: "apiKey" as const,
        in: "cookie",
        name: "wos-session",
        description: "WorkOS session cookie issued by the frontend.",
      },
    },
  },
};
