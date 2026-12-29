import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers';
import { handleAdminLogout } from '../../server/routeHandlers';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleAdminLogout(req, res);
}
