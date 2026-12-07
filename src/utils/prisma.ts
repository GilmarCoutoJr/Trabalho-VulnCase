import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { getEnv } from './getEnv.js';
export const prisma = new PrismaClient({adapter: new PrismaMariaDb(getEnv().DATABASE_URL)});
