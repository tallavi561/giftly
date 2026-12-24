import express, { type Router } from 'express';
import type { AddressInfo } from 'node:net';

export async function startApp(path: string, router: Router) {
  const app = express();
  app.use(express.json());
  app.use(path, router);
  const server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}${path}`, close: () => server.close() };
}
