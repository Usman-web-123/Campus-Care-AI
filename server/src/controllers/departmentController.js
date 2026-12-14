import { listDepartmentsWithMetrics } from '../services/departmentService.js';

export async function getDepartments(req, res, next) {
  try {
    const departments = await listDepartmentsWithMetrics();
    return res.json({
      success: true,
      data: { departments },
      message: 'Departments loaded.'
    });
  } catch (err) {
    next(err);
  }
}
