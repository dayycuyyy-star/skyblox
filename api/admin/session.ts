import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers.js';
import { handleAdminSession } from '../../server/routeHandlers.js';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleAdminSession(req, res);
}
