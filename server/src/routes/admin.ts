import express from 'express'
import {
  getManagers,
  createManager,
  toggleManagerStatus,
  changeManagerPassword,
  getMaintenanceRequests,
  updateMaintenanceStatus,
  createBuilding,
  getBuildings,
  createUnit,
  getUnits,
  assignBuildingToManager, // NEW
  getManagerDetails, // NEW
} from '../controllers/adminController'
import { authenticate, authorize } from '../middleware/auth'

const router = express.Router()

// All routes require admin authentication
router.use(authenticate)
router.use(authorize('admin'))

// Manager management
router.get('/managers', getManagers)
router.post('/managers', createManager)
router.get('/managers/:managerId', getManagerDetails) // NEW
router.patch('/managers/:managerId/toggle-status', toggleManagerStatus)
router.patch('/managers/:managerId/change-password', changeManagerPassword)
router.patch('/managers/:managerId/assign-building', assignBuildingToManager) // NEW

// Building management
router.post('/buildings', createBuilding)
router.get('/buildings', getBuildings)

// Unit management
router.post('/units', createUnit)
router.get('/units', getUnits)

// Maintenance requests
router.get('/maintenance-requests', getMaintenanceRequests)
router.patch('/maintenance-requests/:requestId/status', updateMaintenanceStatus)

export default router
