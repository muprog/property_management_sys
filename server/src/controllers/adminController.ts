import { Request, Response } from 'express'
import User from '../models/User'
import Building from '../models/Building'
import Unit from '../models/Unit'
import Maintenance from '../models/Maintenance'
import { hashPassword } from '../../utils/password'

export const assignBuildingToManager = async (req: Request, res: Response) => {
  try {
    const { managerId } = req.params
    const { buildingId } = req.body

    const manager = await User.findById(managerId)
    if (!manager || manager.role !== 'manager') {
      return res.status(404).json({
        success: false,
        message: 'Manager not found',
      })
    }

    // If buildingId is provided, validate it exists
    if (buildingId) {
      const building = await Building.findById(buildingId)
      if (!building) {
        return res.status(404).json({
          success: false,
          message: 'Building not found',
        })
      }

      // Check if building is already assigned to another active manager
      const existingManager = await User.findOne({
        buildingId,
        role: 'manager',
        isActive: true,
        _id: { $ne: managerId }, // Exclude current manager
      })

      if (existingManager) {
        return res.status(400).json({
          success: false,
          message: `Building is already assigned to ${existingManager.name}`,
        })
      }

      manager.buildingId = buildingId
    } else {
      // If buildingId is empty or null, unassign the building
      manager.buildingId = null
    }

    await manager.save()

    res.json({
      success: true,
      message: buildingId
        ? 'Building assigned successfully'
        : 'Building unassigned successfully',
      manager: {
        id: manager._id,
        name: manager.name,
        email: manager.username,
        buildingId: manager.buildingId,
      },
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get manager details with building info
export const getManagerDetails = async (req: Request, res: Response) => {
  try {
    const { managerId } = req.params

    const manager = await User.findById(managerId)
      .select('-password')
      .populate('buildingId', 'name address')

    if (!manager || manager.role !== 'manager') {
      return res.status(404).json({
        success: false,
        message: 'Manager not found',
      })
    }

    res.json({
      success: true,
      manager,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
// Get all managers
export const getManagers = async (req: Request, res: Response) => {
  try {
    const managers = await User.find({ role: 'manager' }).select('-password')
    res.json({
      success: true,
      managers,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create new manager
export const createManager = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      })
    }

    // Check if manager already exists
    const existingManager = await User.findOne({
      username: email.toLowerCase(),
    })
    if (existingManager) {
      return res.status(400).json({
        success: false,
        message: 'Manager with this email already exists',
      })
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create manager
    const manager = await User.create({
      name,
      username: email.toLowerCase(),
      password: hashedPassword,
      role: 'manager',
      phone,
      isActive: true,
    })

    res.status(201).json({
      success: true,
      message: 'Manager created successfully',
      manager: {
        _id: manager._id,
        name: manager.name,
        email: manager.username,
        phone: manager.phone,
        isActive: manager.isActive,
        createdAt: manager.createdAt,
      },
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Toggle manager active status
export const toggleManagerStatus = async (req: Request, res: Response) => {
  try {
    const { managerId } = req.params
    const manager = await User.findById(managerId)

    if (!manager || manager.role !== 'manager') {
      return res.status(404).json({
        success: false,
        message: 'Manager not found',
      })
    }

    manager.isActive = !manager.isActive
    await manager.save()

    res.json({
      success: true,
      message: `Manager ${
        manager.isActive ? 'activated' : 'deactivated'
      } successfully`,
      manager: {
        id: manager._id,
        name: manager.name,
        email: manager.username,
        isActive: manager.isActive,
      },
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Change manager password
export const changeManagerPassword = async (req: Request, res: Response) => {
  try {
    const { managerId } = req.params
    const { newPassword } = req.body

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      })
    }

    const manager = await User.findById(managerId)
    if (!manager || manager.role !== 'manager') {
      return res.status(404).json({
        success: false,
        message: 'Manager not found',
      })
    }

    manager.password = await hashPassword(newPassword)
    await manager.save()

    res.json({
      success: true,
      message: 'Password changed successfully',
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create new building
export const createBuilding = async (req: Request, res: Response) => {
  try {
    const { name, address, totalFloors, unitsPerFloor, rentDueDate } = req.body
    const authReq = req as any

    if (!name || !address) {
      return res.status(400).json({
        success: false,
        message: 'Name and address are required',
      })
    }

    const building = await Building.create({
      name,
      address,
      totalFloors: totalFloors || 3,
      unitsPerFloor: unitsPerFloor || 4,
      rentDueDate: rentDueDate || 5,
      adminId: authReq.user.userId,
    })

    res.status(201).json({
      success: true,
      message: 'Building created successfully',
      building,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get all buildings
export const getBuildings = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const buildings = await Building.find({ adminId: authReq.user.userId })

    res.json({
      success: true,
      buildings,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Create new unit
export const createUnit = async (req: Request, res: Response) => {
  try {
    const { unitNumber, floor, type, rentAmount, buildingId } = req.body

    if (!unitNumber || !floor || !rentAmount || !buildingId) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      })
    }

    // Check if building exists
    const building = await Building.findById(buildingId)
    if (!building) {
      return res.status(404).json({
        success: false,
        message: 'Building not found',
      })
    }

    // Check if unit number already exists in this building
    const existingUnit = await Unit.findOne({ unitNumber, buildingId })
    if (existingUnit) {
      return res.status(400).json({
        success: false,
        message: 'Unit number already exists in this building',
      })
    }

    const unit = await Unit.create({
      unitNumber: unitNumber.toUpperCase(),
      floor,
      buildingId,
      type: type || '1BHK',
      rentAmount,
      status: 'vacant',
    })

    res.status(201).json({
      success: true,
      message: 'Unit created successfully',
      unit,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get all units
export const getUnits = async (req: Request, res: Response) => {
  try {
    const authReq = req as any

    // Get admin's buildings first
    const buildings = await Building.find({ adminId: authReq.user.userId })
    const buildingIds = buildings.map((b) => b._id)

    // Get units for these buildings
    const units = await Unit.find({ buildingId: { $in: buildingIds } })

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

// Get all maintenance requests
export const getMaintenanceRequests = async (req: Request, res: Response) => {
  try {
    const requests = await Maintenance.find()
      .populate('reportedBy', 'name username')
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

// Update maintenance request status
export const updateMaintenanceStatus = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params
    const { status } = req.body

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
