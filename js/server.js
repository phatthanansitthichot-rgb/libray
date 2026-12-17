const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const ROOT = __dirname;

const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml"
};

const server = http.createServer((req, res) => {
    let pathname;

    try {
        pathname = decodeURIComponent(
            new URL(req.url, "http://localhost").pathname
        );
    } catch {
        res.writeHead(400);
        return res.end("Bad Request");
    }

    if (pathname === "/") {
        pathname = "/index.html";
    }

    const filePath = path.resolve(ROOT, "." + pathname);

    if (filePath !== ROOT &&
        !filePath.startsWith(ROOT + path.sep)) {
        res.writeHead(403);
        return res.end("Forbidden");
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            return res.end("File Not Found");
        }

        const ext = path.extname(filePath);

        res.writeHead(200, {
            "Content-Type": mimeTypes[ext] || "application/octet-stream"
        });

        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log("SmartLib Mobile Web App");
    console.log(`Running at http://localhost:${PORT}/`);
    console.log("Press Ctrl+C to stop.");
});
