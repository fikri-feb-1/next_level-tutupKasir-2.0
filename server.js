/**
 * Server lokal untuk menjalankan aplikasi sebagai HTTP, bukan `file://`.
 * ES module di home.js hanya dapat dimuat oleh browser dari origin HTTP(S).
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const rootDirectory = __dirname;
const port = Number(process.env.PORT) || 8080;
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

const server = http.createServer((request, response) => {
  const requestPath = new URL(request.url, `http://${request.headers.host}`).pathname;
  const relativePath = decodeURIComponent(requestPath === "/" ? "/home.html" : requestPath);
  const filePath = path.resolve(rootDirectory, `.${relativePath}`);

  if (!filePath.startsWith(`${rootDirectory}${path.sep}`) && filePath !== rootDirectory) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Akses ditolak.");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(error.code === "ENOENT" ? "File tidak ditemukan." : "Gagal membaca file.");
      return;
    }

    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(content);
  });
});

server.listen(port, "127.0.0.1", () => {
  const applicationUrl = `http://localhost:${port}/home.html`;
  console.log(`Aplikasi siap di ${applicationUrl}`);
  console.log("Tekan Ctrl+C untuk menghentikan server.");

  if (process.env.OPEN_BROWSER === "1") {
    spawn("cmd.exe", ["/c", "start", "", applicationUrl], {
      detached: true,
      stdio: "ignore",
    }).unref();
  }
});
