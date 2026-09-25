import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve("dist");
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
};

export default async function globalSetup() {
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url ?? "/", "http://127.0.0.1").pathname,
      );
      let filePath = resolve(root, `.${pathname}`);
      const details = await stat(filePath).catch(() => null);
      if (details?.isDirectory() || pathname.endsWith("/")) {
        filePath = resolve(filePath, "index.html");
      }

      if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
        response.writeHead(403).end("Forbidden");
        return;
      }

      const content = await readFile(filePath);
      response.writeHead(200, {
        "content-type":
          contentTypes[extname(filePath)] ?? "application/octet-stream",
      });
      response.end(content);
    } catch {
      const notFound = await readFile(resolve(root, "404.html")).catch(
        () => null,
      );
      response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      response.end(notFound ?? "Not found");
    }
  });

  await new Promise((resolveListening, reject) => {
    server.once("error", reject);
    server.listen(4322, "127.0.0.1", resolveListening);
  });

  return async () =>
    new Promise((resolveClosing, reject) => {
      server.close((error) => (error ? reject(error) : resolveClosing()));
    });
}
