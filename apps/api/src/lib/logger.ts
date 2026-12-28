import { pino, type Logger } from 'pino';
import type { Env } from '../config/env';

export function createLogger({ LOG_LEVEL, NODE_ENV }: Env): Logger {
  // Production: one line of JSON per log, so tools can search it.
  if (NODE_ENV === 'production') return pino({ level: LOG_LEVEL });

  // Your machine: short, colored lines for people.
  return pino({
    level: LOG_LEVEL,
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss',
        ignore: 'pid,hostname,req,res,responseTime',
        messageFormat: '{msg}{if req.id}  id={req.id}{end}',
      },
    },
  });
}
