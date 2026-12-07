
import session from 'express-session';
import type { SessionData } from 'express-session';
import { prisma } from './prisma.js';

declare module 'express-session' {
  interface SessionData {
    uid?: string;
    csrf?: string;
  }
}

export class DatabaseStore extends session.Store {
  get(
    sid: string,
    cb: (err: unknown, data?: SessionData | null) => void
  ) {
    prisma.session
      .findUnique({ where: { id: sid } })
      .then(row =>
        cb(
          null,
          row && row.expiresAt > new Date()
            ? JSON.parse(row.data)
            : null
        )
      )
      .catch(cb);
  }

  set(
    sid: string,
    data: SessionData,
    cb?: (err?: unknown) => void
  ) {
    const values = {
      data: JSON.stringify(data),
      expiresAt: new Date(
        data.cookie.expires || Date.now() + 3600000
      ),
      userId: data.uid || null
    };

    prisma.session
      .upsert({
        where: { id: sid },
        create: { id: sid, ...values },
        update: values
      })
      .then(() => cb?.())
      .catch(e => cb?.(e));
  }

  destroy(
    sid: string,
    cb?: (err?: unknown) => void
  ) {
    prisma.session
      .deleteMany({ where: { id: sid } })
      .then(() => cb?.())
      .catch(e => cb?.(e));
  }
}
