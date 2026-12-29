import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers';
import { handleAdminSession } from '../../server/routeHandlers';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleAdminSession(req, res);
}
