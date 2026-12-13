import 'dotenv/config';
import { execSync } from 'node:child_process';

const MAX_INTENTOS = Number(process.env.DB_INIT_RETRIES) || 15;
const ESPERA_MS = Number(process.env.DB_INIT_DELAY_MS) || 2000;

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function ejecutar(comando) {
  execSync(comando, { stdio: 'inherit', env: process.env });
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Falta la variable de entorno DATABASE_URL');
  }

  console.log('[init] Generando Prisma Client...');
  ejecutar('npx prisma generate');

  console.log('[init] Esperando a la base de datos y sincronizando esquema (prisma db push)...');
  for (let intento = 1; intento <= MAX_INTENTOS; intento += 1) {
    try {
      ejecutar('npx prisma db push');
      console.log('[init] Esquema de base de datos listo.');
      return;
    } catch (error) {
      if (intento === MAX_INTENTOS) {
        throw new Error(
          `No se pudo sincronizar el esquema con la base de datos tras ${MAX_INTENTOS} intentos: ${error.message}`
        );
      }
      console.warn(
        `[init] Base de datos no disponible aún o error transitorio (intento ${intento}/${MAX_INTENTOS}). Reintentando en ${ESPERA_MS / 1000}s...`
      );
      await esperar(ESPERA_MS);
    }
  }
}

main().catch((error) => {
  console.error('[init] Error fatal durante la inicialización:', error);
  process.exit(1);
});
