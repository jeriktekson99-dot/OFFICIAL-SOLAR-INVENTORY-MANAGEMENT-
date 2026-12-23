import type { Request, Response } from 'express';
import { createSupabaseApiApp } from '../server/apiApp.ts';

const app = createSupabaseApiApp();

export default function handler(req: Request, res: Response) {
  return app(req, res);
}
