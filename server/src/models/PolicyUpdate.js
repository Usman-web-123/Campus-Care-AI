import mongoose from 'mongoose';

const policyUpdateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'General Policy' },
    effectiveDate: { type: String, required: true },
    oldPolicyText: { type: String, required: true },
    newPolicyText: { type: String, required: true },
    publishedBy: { type: String, default: 'University Registrar' },
    analysis: {
      summaryOfChanges: { type: [String], default: [] },
      affectedDepartments: { type: [String], default: [] },
      impactedServices: { type: [String], default: [] },
      actionRequiredByStudents: { type: [String], default: [] },
      riskLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
      providerUsed: { type: String, default: 'rule-fallback' }
    }
  },
  { timestamps: true }
);

export const PolicyUpdate = mongoose.model('PolicyUpdate', policyUpdateSchema);
