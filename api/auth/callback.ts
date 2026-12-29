import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers.js';
import { handleAuthCallback } from '../../server/routeHandlers.js';

export default async function handler(req: RequestLike, res: ServerResponse) {
  return handleAuthCallback(req, res);
}
