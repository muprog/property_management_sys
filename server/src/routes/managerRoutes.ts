import express from 'express'
import multer from 'multer'
import path from 'path'
import {
  getManagerBuilding,
  getManagerUnits,
  getAvailableUnits,
  createTenant,
  getTenants,
  createInvoice,
  recordPayment,
  getPayments,
  getDashboardStats,
  getMaintenanceRequests,
  updateMaintenanceStatus,
  createNewPayment,
  createMaintenanceRequest,
  getManagerMaintenanceRequests,
  updateTenant,
  updatePayment,
  updateMaintenance,
  deleteTenant,
  deletePayment,
  deleteMaintenance,
} from '../controllers/managerController'
import { authenticate, authorize } from '../middleware/auth'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(
      null,
      file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname)
    )
  },
})

const upload = multer({ storage })

// All routes require manager authentication
router.use(authenticate)
router.use(authorize('manager'))

// Dashboard
router.get('/dashboard/stats', getDashboardStats)
router.get('/building', getManagerBuilding)

// Unit management
router.get('/units', getManagerUnits)
router.get('/units/available', getAvailableUnits)

// Tenant management
router.post('/tenants', upload.single('agreement'), createTenant)
router.get('/tenants', getTenants)

// Payment management
router.post('/invoices', createInvoice)
router.post('/payments', upload.single('receipt'), recordPayment)
router.post('/payments/new', upload.single('receipt'), createNewPayment)
router.get('/payments', getPayments)

// Maintenance
router.post('/maintenance/request', createMaintenanceRequest) // NEW
router.get('/maintenance/my-requests', getManagerMaintenanceRequests)
router.get('/maintenance', getMaintenanceRequests)
router.patch('/maintenance/:requestId/status', updateMaintenanceStatus)

router.put('/tenants/:tenantId', updateTenant)
router.put('/payments/:paymentId', updatePayment)
router.put('/maintenance/:requestId', updateMaintenance)

// Delete routes
router.delete('/tenants/:tenantId', deleteTenant)
router.delete('/payments/:paymentId', deletePayment)
router.delete('/maintenance/:requestId', deleteMaintenance)

export default router
