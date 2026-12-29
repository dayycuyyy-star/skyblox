import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../../server/httpHelpers';
import { handleAdminOrderItem } from '../../../server/routeHandlers';

export default async function handler(req: RequestLike, res: ServerResponse) {
  return handleAdminOrderItem(req, res);
}
