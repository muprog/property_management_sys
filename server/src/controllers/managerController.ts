import { Request, Response } from 'express'
import User from '../models/User'
import Building from '../models/Building'
import Unit from '../models/Unit'
import Maintenance from '../models/Maintenance'
import Tenant from '../models/Tenant'
import Payment from '../models/Payment'

// Create maintenance request (Manager to Admin)
export const createMaintenanceRequest = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const { title, description, unitId, priority } = req.body

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required',
      })
    }

    // Get manager's building
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )
    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned to manager',
      })
    }

    // Create maintenance request
    const maintenance = await Maintenance.create({
      title,
      description,
      reportedBy: authReq.user.userId,
      buildingId: manager.buildingId,
      unitId: unitId || null, // Optional - for unit-specific issues
      status: 'pending',
      priority: priority || 'medium',
      requestedBy: 'manager', // New field to track who requested it
      managerNotes: req.body.managerNotes || '', // Additional notes from manager
    })

    res.status(201).json({
      success: true,
      message: 'Maintenance request submitted successfully',
      request: maintenance,
    })
  } catch (error: any) {
    console.error('Create maintenance error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get maintenance requests created by this manager
export const getManagerMaintenanceRequests = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as any

    const requests = await Maintenance.find({
      reportedBy: authReq.user.userId,
      requestedBy: 'manager',
    })
      .populate('buildingId', 'name address')
      .populate('unitId', 'unitNumber')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      requests,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

export const getManagerBuilding = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId)
      .select('buildingId')
      .populate('buildingId')

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned to manager',
      })
    }

    res.json({
      success: true,
      building: manager.buildingId,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get units in manager's building
export const getManagerUnits = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned',
      })
    }

    const units = await Unit.find({ buildingId: manager.buildingId })
      .populate('tenantId', 'name contact email')
      .sort({ floor: 1, unitNumber: 1 })

    res.json({
      success: true,
      units,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get available units for assignment
export const getAvailableUnits = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned',
      })
    }

    const units = await Unit.find({
      buildingId: manager.buildingId,
      status: 'vacant',
    })

    res.json({
      success: true,
      units,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create new tenant
export const createTenant = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const {
      name,
      contact,
      email,
      emergencyContact,
      idProofNumber,
      idProofType,
      occupation,
      unitId,
      rentAmount,
      leaseStart,
      leaseEnd,
    } = req.body

    if (!name || !contact || !unitId || !rentAmount || !leaseStart) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: name, contact, unit, rent, lease start',
      })
    }

    // Check if unit exists and is available
    const unit = await Unit.findById(unitId)
    if (!unit) {
      return res.status(404).json({
        success: false,
        message: 'Unit not found',
      })
    }

    if (unit.status !== 'vacant') {
      return res.status(400).json({
        success: false,
        message: 'Unit is not available',
      })
    }

    // Create tenant
    const tenant = await Tenant.create({
      name,
      contact,
      email,
      emergencyContact,
      idProofNumber,
      idProofType: idProofType || 'Aadhar',
      occupation: occupation || 'Not Specified',
      managerId: authReq.user.userId,
      buildingId: unit.buildingId,
      unitId,
      rentAmount,
      leaseStart: new Date(leaseStart),
      leaseEnd: leaseEnd ? new Date(leaseEnd) : null,
      agreement: req.file ? req.file.path : null,
      status: 'active',
    })

    // Update unit status
    unit.status = 'occupied'
    unit.tenantId = tenant._id
    await unit.save()

    res.status(201).json({
      success: true,
      message: 'Tenant created successfully',
      tenant,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get all tenants in manager's building
export const getTenants = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned',
      })
    }

    const tenants = await Tenant.find({ buildingId: manager.buildingId })
      .populate('unitId', 'unitNumber floor')
      .sort({ name: 1 })

    res.json({
      success: true,
      tenants,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create monthly invoice
export const createInvoice = async (req: Request, res: Response) => {
  try {
    const { tenantId, month, year, amount, dueDate } = req.body

    const tenant = await Tenant.findById(tenantId)
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found',
      })
    }

    // Check if invoice already exists for this month
    const existingInvoice = await Payment.findOne({
      tenantId,
      month,
      year,
    })

    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice already exists for this month',
      })
    }

    const invoice = await Payment.create({
      tenantId,
      month,
      year,
      amount,
      dueDate: new Date(dueDate),
      status: 'pending',
      type: 'rent',
    })

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      invoice,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Record payment
export const recordPayment = async (req: Request, res: Response) => {
  try {
    const { paymentId, amount, paymentMethod, receiptNumber, paymentDate } =
      req.body

    const payment = await Payment.findById(paymentId)
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found',
      })
    }

    const totalPaid = (payment.paidAmount || 0) + amount
    const remaining = payment.amount - totalPaid

    payment.paidAmount = totalPaid
    payment.paymentMethod = paymentMethod
    payment.receiptNumber = receiptNumber
    payment.paymentDate = paymentDate ? new Date(paymentDate) : new Date()
    payment.receiptFile = req.file ? req.file.path : null

    // Update status based on payment
    if (totalPaid >= payment.amount) {
      payment.status = 'paid'
      payment.paidDate = new Date()
    } else if (totalPaid > 0) {
      payment.status = 'partial'
    }

    await payment.save()

    res.json({
      success: true,
      message: 'Payment recorded successfully',
      payment,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get payments
// export const getPayments = async (req: Request, res: Response) => {
//   try {
//     const authReq = req as any
//     const manager = await User.findById(authReq.user.userId).select(
//       'buildingId'
//     )

//     if (!manager || !manager.buildingId) {
//       return res.status(404).json({
//         success: false,
//         message: 'No building assigned',
//       })
//     }

//     // Get tenants in manager's building
//     const tenants = await Tenant.find({ buildingId: manager.buildingId })
//     const tenantIds = tenants.map((t) => t._id)

//     const payments = await Payment.find({ tenantId: { $in: tenantIds } })
//       .populate('tenantId', 'name unitId')
//       .sort({ year: -1, month: -1 })

//     res.json({
//       success: true,
//       payments,
//     })
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     })
//   }
// }
// In getPayments function
export const getPayments = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned',
      })
    }

    // Get tenants in manager's building
    const tenants = await Tenant.find({ buildingId: manager.buildingId })
    const tenantIds = tenants.map((t) => t._id)

    // Update the populate to include unit information
    const payments = await Payment.find({ tenantId: { $in: tenantIds } })
      .populate({
        path: 'tenantId',
        select: 'name unitId', // Select unitId
        populate: {
          path: 'unitId', // Populate the unitId reference
          select: 'unitNumber', // Only get the unitNumber
        },
      })
      .sort({ year: -1, month: -1 })

    res.json({
      success: true,
      payments,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
// Get dashboard stats
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned',
      })
    }

    const buildingId = manager.buildingId

    // Get counts
    const totalUnits = await Unit.countDocuments({ buildingId })
    const occupiedUnits = await Unit.countDocuments({
      buildingId,
      status: 'occupied',
    })
    const vacantUnits = totalUnits - occupiedUnits

    // Get tenant count
    const totalTenants = await Tenant.countDocuments({ buildingId })

    // Get current month payments
    const currentMonth = new Date().getMonth() + 1
    const currentYear = new Date().getFullYear()

    const payments = await Payment.find({
      month: currentMonth,
      year: currentYear,
    }).populate('tenantId', 'buildingId')

    // Filter payments for this building
    const buildingPayments = payments.filter(
      (p) =>
        p.tenantId &&
        (p.tenantId as any).buildingId.toString() === buildingId.toString()
    )

    const totalRent = buildingPayments.reduce((sum, p) => sum + p.amount, 0)
    const collectedRent = buildingPayments.reduce(
      (sum, p) => sum + (p.paidAmount || 0),
      0
    )
    const pendingRent = totalRent - collectedRent

    // Get maintenance requests
    const maintenanceRequests = await Maintenance.countDocuments({
      buildingId,
      status: 'pending',
    })

    res.json({
      success: true,
      stats: {
        totalUnits,
        occupiedUnits,
        vacantUnits,
        totalTenants,
        totalRent,
        collectedRent,
        pendingRent,
        maintenanceRequests,
        occupancyRate: totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0,
        collectionRate: totalRent > 0 ? (collectedRent / totalRent) * 100 : 0,
      },
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get maintenance requests for manager's building
export const getMaintenanceRequests = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const manager = await User.findById(authReq.user.userId).select(
      'buildingId'
    )

    if (!manager || !manager.buildingId) {
      return res.status(404).json({
        success: false,
        message: 'No building assigned',
      })
    }

    const requests = await Maintenance.find({ buildingId: manager.buildingId })
      .populate('reportedBy', 'name username')
      .populate('unitId', 'unitNumber')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      requests,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update maintenance status
export const updateMaintenanceStatus = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params
    const { status, remarks } = req.body

    const validStatuses = ['pending', 'in-progress', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      })
    }

    const request = await Maintenance.findById(requestId)
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      })
    }

    request.status = status
    if (remarks) request.remarks = remarks
    await request.save()

    res.json({
      success: true,
      message: 'Status updated successfully',
      request,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// export const createNewPayment = async (req: Request, res: Response) => {
//   try {
//     const {
//       tenantId,
//       month,
//       year,
//       amount,
//       paymentMethod,
//       receiptNumber,
//       paymentDate,
//     } = req.body

//     if (!tenantId || !amount) {
//       return res.status(400).json({
//         success: false,
//         message: 'Tenant ID and amount are required',
//       })
//     }

//     // Check if tenant exists
//     const tenant = await Tenant.findById(tenantId)
//     if (!tenant) {
//       return res.status(404).json({
//         success: false,
//         message: 'Tenant not found',
//       })
//     }

//     // Get current month and year if not provided
//     const currentDate = new Date()
//     const currentMonth = month || currentDate.getMonth() + 1
//     const currentYear = year || currentDate.getFullYear()

//     // Check if payment already exists for this tenant for this month
//     const existingPayment = await Payment.findOne({
//       tenantId,
//       month: currentMonth,
//       year: currentYear,
//     })

//     if (existingPayment) {
//       // Update existing payment
//       const totalPaid = (existingPayment.paidAmount || 0) + amount

//       existingPayment.paidAmount = totalPaid
//       existingPayment.paymentMethod =
//         paymentMethod || existingPayment.paymentMethod
//       existingPayment.receiptNumber =
//         receiptNumber || existingPayment.receiptNumber
//       existingPayment.paymentDate = paymentDate
//         ? new Date(paymentDate)
//         : new Date()

//       if (totalPaid >= existingPayment.amount) {
//         existingPayment.status = 'paid'
//         existingPayment.paidDate = new Date()
//       } else if (totalPaid > 0) {
//         existingPayment.status = 'partial'
//       }

//       await existingPayment.save()

//       return res.json({
//         success: true,
//         message: 'Payment updated successfully',
//         payment: existingPayment,
//       })
//     }

//     // Create new payment
//     const payment = await Payment.create({
//       tenantId,
//       month: currentMonth,
//       year: currentYear,
//       amount: amount,
//       paidAmount: amount, // First payment
//       dueDate: new Date(
//         currentYear,
//         currentMonth,
//         tenant.buildingId?.rentDueDate || 5
//       ),
//       paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
//       paidDate: new Date(),
//       paymentMethod: paymentMethod || 'cash',
//       receiptNumber,
//       receiptFile: req.file ? req.file.path : null,
//       status: 'paid', // Since amount = paidAmount
//       type: 'rent',
//     })

//     res.status(201).json({
//       success: true,
//       message: 'Payment created successfully',
//       payment,
//     })
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     })
//   }
// }
export const createNewPayment = async (req: Request, res: Response) => {
  try {
    const {
      tenantId,
      month,
      year,
      amount,
      paymentMethod,
      receiptNumber,
      paymentDate,
    } = req.body

    if (!tenantId || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid tenant ID and amount are required',
      })
    }

    // Check if tenant exists
    const tenant = await Tenant.findById(tenantId)
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found',
      })
    }

    // Get current month and year if not provided
    const currentDate = new Date()
    const currentMonth = month || currentDate.getMonth() + 1
    const currentYear = year || currentDate.getFullYear()

    // Calculate due date (5th of the month)
    const dueDate = new Date(currentYear, currentMonth, 5)

    // Check if payment already exists for this tenant for this month
    const existingPayment = await Payment.findOne({
      tenantId,
      month: currentMonth,
      year: currentYear,
    })

    if (existingPayment) {
      // Update existing payment
      const totalPaid = (existingPayment.paidAmount || 0) + amount

      existingPayment.paidAmount = totalPaid

      if (paymentMethod) {
        existingPayment.paymentMethod = paymentMethod
      }

      if (receiptNumber !== undefined && receiptNumber !== null) {
        existingPayment.receiptNumber = receiptNumber || null
      }

      existingPayment.paymentDate = paymentDate
        ? new Date(paymentDate)
        : new Date()

      if (req.file) {
        existingPayment.receiptFile = req.file.path
      }

      if (totalPaid >= existingPayment.amount) {
        existingPayment.status = 'paid'
        existingPayment.paidDate = new Date()
      } else if (totalPaid > 0) {
        existingPayment.status = 'partial'
      }

      await existingPayment.save()

      return res.json({
        success: true,
        message: 'Payment updated successfully',
        payment: existingPayment,
      })
    }

    // Handle file path - make sure it's either string or null, not undefined
    const receiptFilePath = req.file ? req.file.path : null

    // Create new payment
    const payment = await Payment.create({
      tenantId,
      month: currentMonth,
      year: currentYear,
      amount: amount,
      paidAmount: amount, // First payment
      dueDate: dueDate,
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
      paidDate: new Date(),
      paymentMethod: paymentMethod || 'cash',
      receiptNumber: receiptNumber || null, // Ensure it's null if undefined
      receiptFile: receiptFilePath, // This will be either string or null
      status: 'paid',
      type: 'rent',
    })

    res.status(201).json({
      success: true,
      message: 'Payment created successfully',
      payment,
    })
  } catch (error: any) {
    console.error('Payment creation error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update tenant
export const updateTenant = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params
    const updateData = req.body

    const tenant = await Tenant.findByIdAndUpdate(tenantId, updateData, {
      new: true,
    })
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found',
      })
    }

    res.json({
      success: true,
      message: 'Tenant updated successfully',
      tenant,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update payment
export const updatePayment = async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params
    const updateData = req.body

    const payment = await Payment.findByIdAndUpdate(paymentId, updateData, {
      new: true,
    })
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      })
    }

    res.json({
      success: true,
      message: 'Payment updated successfully',
      payment,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update maintenance
export const updateMaintenance = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params
    const updateData = req.body

    const maintenance = await Maintenance.findByIdAndUpdate(
      requestId,
      updateData,
      { new: true }
    )
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found',
      })
    }

    res.json({
      success: true,
      message: 'Maintenance request updated successfully',
      request: maintenance,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete tenant
export const deleteTenant = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params

    const tenant = await Tenant.findById(tenantId)
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found',
      })
    }

    // Free up the unit
    await Unit.findByIdAndUpdate(tenant.unitId, {
      status: 'vacant',
      tenantId: null,
    })

    // Delete tenant
    await tenant.deleteOne()

    res.json({
      success: true,
      message: 'Tenant deleted successfully',
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete payment
export const deletePayment = async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params

    const payment = await Payment.findByIdAndDelete(paymentId)
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      })
    }

    res.json({
      success: true,
      message: 'Payment deleted successfully',
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete maintenance
export const deleteMaintenance = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params

    const maintenance = await Maintenance.findByIdAndDelete(requestId)
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found',
      })
    }

    res.json({
      success: true,
      message: 'Maintenance request deleted successfully',
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
