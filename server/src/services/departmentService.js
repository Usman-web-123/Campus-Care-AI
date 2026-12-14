import { Department } from '../models/Department.js';
import { Ticket } from '../models/Ticket.js';

export async function listDepartmentsWithMetrics() {
  const departments = await Department.find().sort({ name: 1 }).lean();
  const counts = await Ticket.aggregate([
    {
      $group: {
        _id: '$departmentId',
        totalTickets: { $sum: 1 },
        openTickets: { $sum: { $cond: [{ $ne: ['$status', 'RESOLVED'] }, 1, 0] } }
      }
    }
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c]));
  return departments.map((d) => {
    const m = countMap[d._id.toString()] || { totalTickets: 0, openTickets: 0 };
    return {
      id: d._id.toString(),
      name: d.name,
      slug: d.slug,
      categoryKey: d.categoryKey,
      description: d.description,
      contactEmail: d.contactEmail,
      location: d.location,
      officeHours: d.officeHours,
      slaHours: d.slaHours,
      commonIssues: d.commonIssues || [],
      totalTickets: m.totalTickets,
      openTickets: m.openTickets
    };
  });
}
