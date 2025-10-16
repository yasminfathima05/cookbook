/*
  Minimal OpenAPI spec covering core endpoints with role notes.
*/
export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Edu Backend API',
    version: '1.0.0',
  },
  servers: [{ url: '/api' }],
  paths: {
    '/auth/login': {
      post: {
        summary: 'Accept Firebase ID token and return session echo',
        requestBody: { required: true },
        responses: { '200': { description: 'OK' } },
      },
    },
  },
} as const;
