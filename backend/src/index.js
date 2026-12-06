import 'dotenv/config';
import express from 'express';
import apiRouter from './routes/index.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(express.json());

app.use('/api', apiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
});

app.listen(PORT, () => {
  console.log(`Servidor backend escuchando en http://localhost:${PORT}`);
});
