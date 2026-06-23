import { Response } from 'express';
import { ApiMeta } from '@crawfordnotify/shared';

interface SuccessOptions<T> {
  data: T;
  message?: string;
  status?: number;
  meta?: ApiMeta;
}

/** Sends the single success envelope every endpoint shares. */
export const sendSuccess = <T>(res: Response, options: SuccessOptions<T>): Response => {
  const { data, message = 'OK', status = 200, meta } = options;
  return res.status(status).json({
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  });
};
