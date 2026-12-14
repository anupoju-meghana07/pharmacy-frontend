const path = require("path");
const fs = require("fs");
const jsonServer = require("json-server");

const server = jsonServer.create();
const dbPath = path.join(__dirname, "db.json");
const distPath = path.join(__dirname, "dist");

const router = jsonServer.router(dbPath);
const middlewares = jsonServer.defaults({
  static: fs.existsSync(distPath) ? distPath : undefined,
});

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Serve all db.json REST endpoints under /api/*
server.use("/api", router);

// Serve React SPA index.html for all non-API routes (supports hard refresh on /medicines, /cart, /admin, etc.)
server.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }
  const indexFile = path.join(distPath, "index.html");
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(404).json({ error: "Frontend build (dist/index.html) not found. Run npm run build." });
});

const port = process.env.PORT || 3000;
server.listen(port, "0.0.0.0", () => {
  console.log(`PharmaCare server (UI + db.json API) listening on port ${port}`);
});
