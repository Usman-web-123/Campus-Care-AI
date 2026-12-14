import cluster from 'node:cluster';
import os from 'node:os';
import { env } from './config/env.js';

if (cluster.isPrimary) {
  // Multi-core horizontal scaling requires a shared MongoDB URI so workers share state
  const workerCount = env.mongodbUri ? Math.max(1, os.cpus().length) : 1;

  if (!env.mongodbUri) {
    console.log(
      '[Cluster] MONGODB_URI not set — running 1 worker so in-memory MongoDB stays unified. Set MONGODB_URI to scale across all CPU cores.'
    );
  } else {
    console.log(`[Cluster] Primary ${process.pid} scaling across ${workerCount} CPU worker(s)...`);
  }

  for (let i = 0; i < workerCount; i += 1) {
    cluster.fork({ CLUSTER_WORKER: '1' });
  }

  cluster.on('exit', (worker, code) => {
    console.warn(`[Cluster] Worker ${worker.process.pid} exited (code ${code}). Restarting replacement worker...`);
    cluster.fork({ CLUSTER_WORKER: '1' });
  });
} else {
  await import('./server.js');
}
