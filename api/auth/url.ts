import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers';
import { handleAuthUrl } from '../../server/routeHandlers';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleAuthUrl(req, res);
}
