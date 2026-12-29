import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers';
import { handleAuthCallback } from '../../server/routeHandlers';

export default async function handler(req: RequestLike, res: ServerResponse) {
  return handleAuthCallback(req, res);
}
