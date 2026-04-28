const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number.parseInt(process.env.PORT, 10) || 4173;

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function sendText(response, statusCode, message) {
  response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(message);
}

function resolveSafeFilePath(urlPathname) {
  let decodedPathname;

  try {
    decodedPathname = decodeURIComponent(urlPathname);
  } catch {
    return null;
  }

  const pathname = decodedPathname === "/" ? "/index.html" : decodedPathname;
  const normalizedPath = path.posix.normalize(pathname);

  if (normalizedPath.includes("..")) {
    return null;
  }

  const relativePath = normalizedPath.replace(/^\/+/, "");
  const absolutePath = path.resolve(root, relativePath);

  if (!absolutePath.startsWith(root + path.sep) && absolutePath !== path.join(root, "index.html")) {
    return null;
  }

  return absolutePath;
}

const server = http.createServer((request, response) => {
  const requestPath = request.url?.split("?")[0] || "/";
  const filePath = resolveSafeFilePath(requestPath);

  if (!filePath) {
    sendText(response, 400, "Bad request");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      sendText(response, 404, "Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(data);
  });
});

server.listen(port, () => {
  console.log(`Preview available at http://127.0.0.1:${port}`);
});
