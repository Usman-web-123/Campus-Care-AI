import {
  addTicketComment,
  createTicket,
  getAdminAnalytics,
  getTicketById,
  getTicketStats,
  listTickets,
  rerouteTicket,
  updateTicketStatus,
  verifyTicketResolution
} from '../services/ticketService.js';

export async function getTickets(req, res, next) {
  try {
    const tickets = await listTickets({ viewer: req.user, filters: req.query });
    return res.json({
      success: true,
      data: { tickets },
      message: 'Tickets loaded.'
    });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req, res, next) {
  try {
    const stats = await getTicketStats(req.user);
    return res.json({
      success: true,
      data: stats,
      message: 'Ticket statistics computed.'
    });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const ticket = await createTicket({ user: req.user, payload: req.body });
    return res.status(201).json({
      success: true,
      data: { ticket },
      message: `Support ticket ${ticket.ticketCode} created.`
    });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const ticket = await getTicketById({ idOrCode: req.params.id, viewer: req.user });
    return res.json({
      success: true,
      data: { ticket },
      message: 'Ticket retrieved.'
    });
  } catch (err) {
    next(err);
  }
}

export async function patchStatus(req, res, next) {
  try {
    const ticket = await updateTicketStatus({
      ticketId: req.params.id,
      viewer: req.user,
      status: req.body.status,
      priority: req.body.priority,
      note: req.body.note
    });
    return res.json({
      success: true,
      data: { ticket },
      message: 'Ticket status updated.'
    });
  } catch (err) {
    next(err);
  }
}

export async function patchReroute(req, res, next) {
  try {
    const ticket = await rerouteTicket({
      ticketId: req.params.id,
      viewer: req.user,
      departmentName: req.body.departmentName,
      reason: req.body.reason
    });
    return res.json({
      success: true,
      data: { ticket },
      message: 'Ticket rerouted.'
    });
  } catch (err) {
    next(err);
  }
}

export async function postComment(req, res, next) {
  try {
    const ticket = await addTicketComment({
      ticketId: req.params.id,
      viewer: req.user,
      message: req.body.message
    });
    return res.status(201).json({
      success: true,
      data: { ticket },
      message: 'Comment added.'
    });
  } catch (err) {
    next(err);
  }
}

export async function postVerifyResolution(req, res, next) {
  try {
    const ticket = await verifyTicketResolution({
      ticketId: req.params.id,
      viewer: req.user,
      resolved: req.body.resolved,
      rating: req.body.rating,
      feedback: req.body.feedback
    });
    return res.json({
      success: true,
      data: { ticket },
      message: req.body.resolved
        ? 'Thank you! Ticket resolution verified.'
        : 'Ticket reopened and returned to department staff.'
    });
  } catch (err) {
    next(err);
  }
}

export async function adminOverview(req, res, next) {
  try {
    const analytics = await getAdminAnalytics();
    return res.json({
      success: true,
      data: analytics,
      message: 'Admin analytics loaded.'
    });
  } catch (err) {
    next(err);
  }
}
