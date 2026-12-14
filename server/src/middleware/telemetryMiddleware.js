import zlib from 'node:zlib';

const recentRequestTimestamps = [];
const recentLatencies = [];
const MAX_SAMPLES = 200;

export function telemetryMiddleware(req, res, next) {
  const startNs = process.hrtime.bigint();
  const now = Date.now();
  recentRequestTimestamps.push(now);
  while (recentRequestTimestamps.length > 0 && now - recentRequestTimestamps[0] > 60000) {
    recentRequestTimestamps.shift();
  }

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    recentLatencies.push(durationMs);
    if (recentLatencies.length > MAX_SAMPLES) {
      recentLatencies.shift();
    }
  });

  next();
}

export function gzipCompressionMiddleware(req, res, next) {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!acceptEncoding.includes('gzip')) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const jsonStr = JSON.stringify(body);
    if (Buffer.byteLength(jsonStr, 'utf8') < 1024) {
      return originalJson(body);
    }
    zlib.gzip(Buffer.from(jsonStr, 'utf8'), (err, compressed) => {
      if (err) return originalJson(body);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.send(compressed);
    });
    return res;
  };
  next();
}

export function getTelemetryMetrics() {
  const now = Date.now();
  while (recentRequestTimestamps.length > 0 && now - recentRequestTimestamps[0] > 60000) {
    recentRequestTimestamps.shift();
  }
  const avgLatencyMs =
    recentLatencies.length > 0
      ? Number((recentLatencies.reduce((a, b) => a + b, 0) / recentLatencies.length).toFixed(2))
      : 0;

  return {
    requestsPerMinute: recentRequestTimestamps.length,
    avgLatencyMs
  };
}
