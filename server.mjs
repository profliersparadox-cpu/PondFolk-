import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, 'dist');
const indexFile = path.join(distDir, 'index.html');

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

app.use(express.static(distDir, { maxAge: '1h' }));

app.use((_req, res) => {
  if (!fs.existsSync(indexFile)) {
    res
      .status(503)
      .send('Application build not found. Run "npm run build" before "npm run start".');
    return;
  }
  res.sendFile(indexFile);
});

app.listen(port, host, () => {
  console.log(`PondOS production server listening on http://${host}:${port}`);
});
