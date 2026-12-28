// Servidor mínimo de archivos para las pruebas y la exportación.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const raiz = new URL('../../', import.meta.url).pathname, aqui = new URL('./', import.meta.url).pathname.slice(raiz.length);
const TIPO = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2' };
export const srv = createServer(async (q, r) => {
  try { const p = join(raiz, normalize(decodeURIComponent(q.url.split('?')[0]))); r.setHeader('content-type', TIPO[extname(p)] ?? 'application/octet-stream'); r.end(await readFile(p)); } catch { r.statusCode = 404; r.end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => srv.once('listening', ok));
export const base = `http://127.0.0.1:${srv.address().port}/${aqui}index.html`;
