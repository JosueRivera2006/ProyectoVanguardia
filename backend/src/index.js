import 'dotenv/config';
import express from 'express';
import apiRouter from './routes/index.js';
import { prisma } from './lib/prisma.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(express.json());

app.use('/api', apiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo no es un JSON válido' });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }

  res.status(status).json({ error: err.message });
});

try {
  await prisma.$queryRaw`SELECT 1`;
} catch (err) {
  console.error('Error al conectar con la base de datos:', err);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Servidor backend escuchando en http://localhost:${PORT}`);
});