import mongoose from 'mongoose';

const hourlyBucketSchema = new mongoose.Schema(
  {
    hourKey: { type: String, required: true }, // e.g. '2026-12-14T10'
    label: { type: String, required: true },   // e.g. '10:00'
    visits: { type: Number, default: 0 },
    pageViews: { type: Number, default: 0 }
  },
  { _id: false }
);

const siteTrafficStatsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    totalUniqueVisitors: { type: Number, default: 0 },
    totalPageViews: { type: Number, default: 0 },
    peakConcurrentVisitors: { type: Number, default: 0 },
    hourlyBuckets: { type: [hourlyBucketSchema], default: [] }
  },
  { timestamps: true }
);

export const SiteTrafficStats = mongoose.model('SiteTrafficStats', siteTrafficStatsSchema);
