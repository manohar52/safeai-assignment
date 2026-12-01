import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadUsage } from './usage.js';

const records = await loadUsage();
const app = express();
const port = Number(process.env.PORT ?? 3001);

app.get('/api/usage', (_request, response) => {
  response.json({ records });
});

app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));

const server = app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`Service operations listening at http://127.0.0.1:${server.address().port}`);
});
