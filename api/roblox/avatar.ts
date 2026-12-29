import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../server/httpHelpers.js';
import { handleRobloxAvatar } from '../../server/routeHandlers.js';

export default async function handler(req: RequestLike, res: ServerResponse) {
  return handleRobloxAvatar(req, res);
}
