import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = resolve(__dirname, "public");
const port = Number(process.env.PORT || 3000);
const fifaApiUrl = process.env.FIFA_API_URL || "https://api-copa-production.up.railway.app/api/matches";

const matchMap = {
  "South Africa|Canada": "r32-01",
  "Germany|Paraguay": "r32-02",
  "Netherlands|Morocco": "r32-03",
  "Brazil|Japan": "r32-04",
  "France|Sweden": "r32-05",
  "Ivory Coast|Norway": "r32-06",
  "Mexico|Ecuador": "r32-07",
  "England|Congo DR": "r32-08",
  "United States|Bosnia-Herzegovina": "r32-09",
  "Belgium|Senegal": "r32-10",
  "Portugal|Croatia": "r32-11",
  "Spain|Austria": "r32-12",
  "Switzerland|Algeria": "r32-13",
  "Argentina|Cape Verde": "r32-14",
  "Colombia|Ghana": "r32-15",
  "Australia|Egypt": "r32-16",
};

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

function jsonResponse(res, status, data, cacheControl = "no-store") {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": cacheControl,
  });
  res.end(body);
}

function normalizeMatch(item) {
  if (!item || item.round !== "Last 32" || !item.home_team || !item.away_team) return null;

  const key = `${item.home_team}|${item.away_team}`;
  const statusCode = String(item.status_code || "").toUpperCase();
  const hasRegulation =
    item.home_regulation_score !== null &&
    item.home_regulation_score !== undefined &&
    item.away_regulation_score !== null &&
    item.away_regulation_score !== undefined;
  const scoreHome = hasRegulation ? item.home_regulation_score : item.home_score;
  const scoreAway = hasRegulation ? item.away_regulation_score : item.away_score;

  if ((!hasRegulation && statusCode !== "FT") || scoreHome === null || scoreHome === undefined || scoreAway === null || scoreAway === undefined) {
    return null;
  }

  return {
    id: matchMap[key] || item.event_id || "",
    eventId: item.event_id || null,
    home: item.home_team,
    away: item.away_team,
    scoreHome,
    scoreAway,
    period: "90m",
    status: item.state,
    source: "Railway API",
    statusCode,
    decidedBy: item.decided_by || null,
  };
}

async function handleFifaResults(res) {
  try {
    const response = await fetch(fifaApiUrl, { headers: { accept: "application/json" } });
    if (!response.ok) {
      jsonResponse(res, 502, { error: `Railway API HTTP ${response.status}` });
      return;
    }

    const payload = await response.json();
    const matches = (payload.matches || []).map(normalizeMatch).filter(Boolean);
    jsonResponse(
      res,
      200,
      {
        updatedAt: new Date().toISOString(),
        source: "Railway API",
        matches,
      },
      "public, max-age=60",
    );
  } catch (error) {
    jsonResponse(res, 500, { error: String(error) });
  }
}

async function serveStatic(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  const requestedPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = normalize(join(publicDir, requestedPath));

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    await readFile(filePath);
    res.writeHead(200, {
      "content-type": contentTypes[extname(filePath)] || "application/octet-stream",
      "cache-control": requestedPath === "/index.html" ? "no-cache" : "public, max-age=3600",
    });
    createReadStream(filePath).pipe(res);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (url.pathname === "/health") {
    jsonResponse(res, 200, { ok: true });
    return;
  }

  if (url.pathname === "/api/fifa-results") {
    await handleFifaResults(res);
    return;
  }

  await serveStatic(req, res);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Bolao Copa 2026 running on port ${port}`);
});
