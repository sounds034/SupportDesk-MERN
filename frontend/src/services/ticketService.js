import api from './api.js'

export const ticketCategories = [
  'Technical Issue',
  'Bug',
  'Account Issue',
  'Other',
]

export const ticketPriorities = ['Low', 'Medium', 'High']
export const ticketStatuses = ['Open', 'In Progress', 'Resolved']

export const getTickets = async (params = {}) => {
  const response = await api.get('/tickets', { params })
  return response.data
}

export const getTicket = async (id) => {
  const response = await api.get(`/tickets/${encodeURIComponent(id)}`)
  return response.data
}

export const createTicket = async (ticket) => {
  const response = await api.post('/tickets', ticket)
  return response.data
}

export const updateTicket = async (id, changes) => {
  const response = await api.put(`/tickets/${encodeURIComponent(id)}`, changes)
  return response.data
}

export const deleteTicket = async (id) => {
  const response = await api.delete(`/tickets/${encodeURIComponent(id)}`)
  return response.data
}

export const getTicketStats = async () => {
  const response = await api.get('/tickets/stats')
  return response.data
}

export const getApiErrorMessage = (error) => {
  const serverMessage = error.response?.data?.message
  if (typeof serverMessage === 'string' && serverMessage.trim()) return serverMessage
  if (error.code === 'ERR_NETWORK' || error.request) {
    return 'Cannot connect to SupportDesk. Check that the backend is running and try again.'
  }
  return 'Something went wrong. Please try again.'
}