import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.ts';

if (!process.env.DATABASE_URL) {
  throw new Error('Falta la variable de entorno DATABASE_URL');
}

const databaseUrl = new URL(process.env.DATABASE_URL);
if (!databaseUrl.searchParams.has('allowPublicKeyRetrieval')) {
  databaseUrl.searchParams.set('allowPublicKeyRetrieval', 'true');
}

const adapter = new PrismaMariaDb(databaseUrl.toString());

export const prisma = new PrismaClient({ adapter });
