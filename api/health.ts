import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../server/httpHelpers';
import { handleHealth } from '../server/routeHandlers';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleHealth(req, res);
}
