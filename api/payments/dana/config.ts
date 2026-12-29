import type { ServerResponse } from 'node:http';
import type { RequestLike } from '../../../server/httpHelpers.js';
import { handleDanaConfig } from '../../../server/routeHandlers.js';

export default function handler(req: RequestLike, res: ServerResponse) {
  return handleDanaConfig(req, res);
}
