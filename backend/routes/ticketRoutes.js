import { Router } from 'express'
import {
  createTicket,
  deleteTicket,
  getAllTickets,
  getTicketById,
  getTicketStats,
  updateTicket,
} from '../controllers/ticketController.js'

const router = Router()

router.get('/stats', getTicketStats)
router.route('/').post(createTicket).get(getAllTickets)
router.route('/:id').get(getTicketById).put(updateTicket).delete(deleteTicket)

export default router