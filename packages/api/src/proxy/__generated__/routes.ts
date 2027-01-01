// Generated from openapi.server.json by Orval. Do not edit.
export const proxyRoutes = {
  GET: /^(?:daily-missions\/today|fortunes\/today|home|me|me\/onboarding|me\/saju\/analysis|stones\/\d+)$/,
  POST: /^(?:daily-missions\/\d+\/complete|daily-missions\/\d+\/redraw|me\/saju|stones\/\d+\/stack|wishes)$/,
  PUT: /^(?:me\/saju)$/,
  DELETE: /^(?:me)$/,
};

export const publicRoutes = {
  GET: /^(?:saju\/analyses\/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}|saju\/analyses\/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\/wish-suggestions)$/,
  POST: /^(?:saju\/analyses)$/,
  PUT: /(?!)/,
  DELETE: /(?!)/,
};
