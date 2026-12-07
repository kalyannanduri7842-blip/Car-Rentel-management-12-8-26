export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'DRIVEHUB Enterprise Car Rental Management API',
    version: '1.0.0',
    description: 'REST API v1 + Socket.IO platform for Customer, Admin, Branch Manager & Operations Staff portals.',
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': { get: { summary: 'System health telemetry', responses: { '200': { description: 'OK' } } } },
    '/auth/login': { post: { summary: 'Authenticate user & issue JWT + refresh token', responses: { '200': { description: 'OK' } } } },
    '/vehicles': { get: { summary: 'Search and filter fleet inventory', responses: { '200': { description: 'OK' } } } },
    '/bookings/quote': { post: { summary: 'Backend dynamic rental price breakdown', responses: { '200': { description: 'OK' } } } },
    '/bookings': { post: { summary: 'Create concurrency-safe rental booking', responses: { '201': { description: 'Created' } } } },
    '/payments/verify': { post: { summary: 'Verify Razorpay test / simulator signature', responses: { '200': { description: 'OK' } } } },
    '/branch/bookings/{id}/pickup': { post: { summary: 'Record pickup inspection & handover', responses: { '200': { description: 'OK' } } } },
    '/branch/bookings/{id}/return': { post: { summary: 'Record return inspection, damage/late charges & settle', responses: { '200': { description: 'OK' } } } },
    '/admin/analytics': { get: { summary: 'MongoDB fleet utilization & financial KPIs', responses: { '200': { description: 'OK' } } } },
  },
};
