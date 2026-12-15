import mongoose from 'mongoose'
import Ticket from '../models/Ticket.js'

const priorities = ['Low', 'Medium', 'High']
const statuses = ['Open', 'In Progress', 'Resolved']
const mutableFields = ['title', 'description', 'category', 'priority', 'status']
const maximumPageSize = 100

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const parsePositiveInteger = (value, defaultValue, maximum = Number.MAX_SAFE_INTEGER) => {
  if (value === undefined) {
    return defaultValue
  }

  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return null
  }

  const parsedValue = Number(value)
  return Number.isSafeInteger(parsedValue) && parsedValue > 0 && parsedValue <= maximum
    ? parsedValue
    : null
}

const isValidTicketId = (id) => mongoose.isObjectIdOrHexString(id)

const invalidIdResponse = (response) => response.status(400).json({
  success: false,
  message: 'Ticket ID must be a valid MongoDB ObjectId.',
})

export const createTicket = async (request, response, next) => {
  try {
    const body = request.body
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return response.status(400).json({ success: false, message: 'A ticket object is required.' })
    }

    for (const field of ['title', 'description', 'category']) {
      if (typeof body[field] !== 'string' || body[field].trim().length === 0) {
        return response.status(400).json({
          success: false,
          message: `${field[0].toUpperCase()}${field.slice(1)} is required and cannot be empty.`,
        })
      }
    }

    const ticket = await Ticket.create({
      title: body.title,
      description: body.description,
      category: body.category,
      ...(body.priority !== undefined && { priority: body.priority }),
      ...(body.status !== undefined && { status: body.status }),
    })

    return response.status(201).json({
      success: true,
      message: 'Ticket created successfully.',
      data: ticket,
    })
  } catch (error) {
    return next(error)
  }
}

export const getAllTickets = async (request, response, next) => {
  try {
    const { search, status, priority, category } = request.query
    const page = parsePositiveInteger(request.query.page, 1)
    const limit = parsePositiveInteger(request.query.limit, 10, maximumPageSize)

    if (page === null || limit === null) {
      return response.status(400).json({
        success: false,
        message: `Page must be a positive integer and limit must be between 1 and ${maximumPageSize}.`,
      })
    }

    if (search !== undefined && (typeof search !== 'string' || search.length > 200)) {
      return response.status(400).json({
        success: false,
        message: 'Search must be a string of 200 characters or fewer.',
      })
    }

    if (status !== undefined && (typeof status !== 'string' || !statuses.includes(status))) {
      return response.status(400).json({
        success: false,
        message: `Status must be one of: ${statuses.join(', ')}.`,
      })
    }

    if (priority !== undefined && (typeof priority !== 'string' || !priorities.includes(priority))) {
      return response.status(400).json({
        success: false,
        message: `Priority must be one of: ${priorities.join(', ')}.`,
      })
    }

    if (category !== undefined && (typeof category !== 'string' || category.trim().length === 0)) {
      return response.status(400).json({
        success: false,
        message: 'Category filter cannot be empty.',
      })
    }

    const filter = {}
    if (status !== undefined) filter.status = status
    if (priority !== undefined) filter.priority = priority
    if (category !== undefined) filter.category = category.trim()
    if (search?.trim()) {
      const searchPattern = new RegExp(escapeRegex(search.trim()), 'i')
      filter.$or = [
        { title: searchPattern },
        { description: searchPattern },
        { category: searchPattern },
      ]
    }

    const skip = (page - 1) * limit
    if (!Number.isSafeInteger(skip)) {
      return response.status(400).json({ success: false, message: 'Page is outside the supported range.' })
    }

    const [tickets, totalTickets] = await Promise.all([
      Ticket.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
      Ticket.countDocuments(filter),
    ])

    return response.status(200).json({
      success: true,
      data: tickets,
      pagination: {
        page,
        limit,
        totalTickets,
        totalPages: Math.ceil(totalTickets / limit),
      },
    })
  } catch (error) {
    return next(error)
  }
}

export const getTicketById = async (request, response, next) => {
  try {
    if (!isValidTicketId(request.params.id)) return invalidIdResponse(response)

    const ticket = await Ticket.findById(request.params.id)
    if (!ticket) {
      return response.status(404).json({ success: false, message: 'Ticket not found.' })
    }

    return response.status(200).json({ success: true, data: ticket })
  } catch (error) {
    return next(error)
  }
}

export const updateTicket = async (request, response, next) => {
  try {
    if (!isValidTicketId(request.params.id)) return invalidIdResponse(response)

    const body = request.body
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return response.status(400).json({ success: false, message: 'An update object is required.' })
    }

    const suppliedFields = Object.keys(body)
    const unsupportedFields = suppliedFields.filter((field) => !mutableFields.includes(field))
    if (unsupportedFields.length > 0 || suppliedFields.length === 0) {
      return response.status(400).json({
        success: false,
        message: 'Provide at least one supported ticket field to update.',
      })
    }

    for (const field of ['title', 'description', 'category']) {
      if (body[field] !== undefined && (typeof body[field] !== 'string' || body[field].trim().length === 0)) {
        return response.status(400).json({
          success: false,
          message: `${field[0].toUpperCase()}${field.slice(1)} cannot be empty.`,
        })
      }
    }

    const ticket = await Ticket.findByIdAndUpdate(request.params.id, body, {
      returnDocument: 'after',
      runValidators: true,
    })

    if (!ticket) {
      return response.status(404).json({ success: false, message: 'Ticket not found.' })
    }

    return response.status(200).json({
      success: true,
      message: 'Ticket updated successfully.',
      data: ticket,
    })
  } catch (error) {
    return next(error)
  }
}

export const deleteTicket = async (request, response, next) => {
  try {
    if (!isValidTicketId(request.params.id)) return invalidIdResponse(response)

    const ticket = await Ticket.findByIdAndDelete(request.params.id)
    if (!ticket) {
      return response.status(404).json({ success: false, message: 'Ticket not found.' })
    }

    return response.status(200).json({
      success: true,
      message: 'Ticket deleted successfully.',
      data: ticket,
    })
  } catch (error) {
    return next(error)
  }
}

export const getTicketStats = async (_request, response, next) => {
  try {
    const groupedCounts = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ])
    const countsByStatus = new Map(groupedCounts.map(({ _id, count }) => [_id, count]))
    const openTickets = countsByStatus.get('Open') || 0
    const inProgressTickets = countsByStatus.get('In Progress') || 0
    const resolvedTickets = countsByStatus.get('Resolved') || 0

    return response.status(200).json({
      success: true,
      data: {
        totalTickets: openTickets + inProgressTickets + resolvedTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
      },
    })
  } catch (error) {
    return next(error)
  }
}