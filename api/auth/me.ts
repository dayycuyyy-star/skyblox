import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers';
import { handleAuthMe } from '../../server/routeHandlers';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleAuthMe(req, res);
}
