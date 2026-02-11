// 'use client'

// import { useState, useEffect } from 'react'
// import { useRouter } from 'next/navigation'
// import api from '../lib/api'

// interface ManagerMaintenanceRequest {
//   _id: string
//   title: string
//   description: string
//   status: string
//   priority: string
//   buildingId?: {
//     _id: string
//     name: string
//     address: string
//   }
//   unitId?: {
//     _id: string
//     unitNumber: string
//   }
//   createdAt: string
//   requestedBy: string
//   managerNotes?: string
//   estimatedCost?: number
// }
// interface DashboardStats {
//   totalUnits: number
//   occupiedUnits: number
//   vacantUnits: number
//   totalTenants: number
//   totalRent: number
//   collectedRent: number
//   pendingRent: number
//   maintenanceRequests: number
//   occupancyRate: number
//   collectionRate: number
// }

// interface Payment {
//   _id: string
//   tenantId: {
//     _id: string
//     name: string
//     unitId?: {
//       _id: string
//       unitNumber: string
//     }
//   }
//   month: number
//   year: number
//   amount: number
//   paidAmount: number
//   status: string
//   dueDate: string
// }

// interface MaintenanceRequest {
//   _id: string
//   title: string
//   description: string
//   status: string
//   unitId: {
//     unitNumber: string
//   }
//   createdAt: string
// }

// interface Unit {
//   _id: string
//   unitNumber: string
//   floor: number
//   type: string
//   rentAmount: number
//   status: string
//   tenantId?: {
//     _id: string
//     name: string
//   }
// }

// interface Tenant {
//   _id: string
//   name: string
//   contact: string
//   email?: string
//   emergencyContact?: string
//   idProofNumber?: string
//   unitId?: {
//     _id: string
//     unitNumber: string
//   }
//   rentAmount: number
//   leaseStart: string
//   leaseEnd?: string
//   status: string
// }

// export default function ManagerDashboard() {
//   const router = useRouter()
//   const [stats, setStats] = useState<DashboardStats | null>(null)
//   const [recentPayments, setRecentPayments] = useState<Payment[]>([])
//   const [recentMaintenance, setRecentMaintenance] = useState<
//     MaintenanceRequest[]
//   >([])
//   const [units, setUnits] = useState<Unit[]>([])
//   const [tenants, setTenants] = useState<Tenant[]>([])
//   const [allPayments, setAllPayments] = useState<Payment[]>([])
//   const [allMaintenance, setAllMaintenance] = useState<MaintenanceRequest[]>([])
//   const [loading, setLoading] = useState(true)
//   const [activeTab, setActiveTab] = useState<
//     'dashboard' | 'tenants' | 'units' | 'payments' | 'maintenance'
//   >('dashboard')

//   const [showNewTenant, setShowNewTenant] = useState(false)
//   const [newTenant, setNewTenant] = useState({
//     name: '',
//     contact: '',
//     email: '',
//     emergencyContact: '',
//     idProofNumber: '',
//     idProofType: 'Aadhar',
//     occupation: '',
//     unitId: '',
//     rentAmount: 0,
//     leaseStart: '',
//     leaseEnd: '',
//   })

//   const [showRecordPayment, setShowRecordPayment] = useState(false)

//   const [recordPaymentData, setRecordPaymentData] = useState({
//     tenantId: '',
//     amount: 0,
//     paymentMethod: 'cash',
//     receiptNumber: '',
//     month: new Date().getMonth() + 1,
//     year: new Date().getFullYear(),
//     paymentDate: new Date().toISOString().split('T')[0],
//   })

//   const [availableUnits, setAvailableUnits] = useState<Unit[]>([])
//   const [selectedTenantForPayment, setSelectedTenantForPayment] = useState('')
//   const [managerMaintenanceRequests, setManagerMaintenanceRequests] = useState<
//     ManagerMaintenanceRequest[]
//   >([])
//   const [showNewMaintenance, setShowNewMaintenance] = useState(false)
//   const [newMaintenance, setNewMaintenance] = useState({
//     title: '',
//     description: '',
//     unitId: '',
//     priority: 'medium',
//     managerNotes: '',
//     estimatedCost: 0,
//   })

//   useEffect(() => {
//     checkAuth()
//     loadDashboardData()
//   }, [activeTab])

//   const checkAuth = () => {
//     const userStr = localStorage.getItem('user')
//     if (!userStr) {
//       router.push('/')
//       return
//     }

//     const user = JSON.parse(userStr)
//     if (user.role !== 'manager') {
//       router.push('/admin')
//     }
//   }

//   const loadDashboardData = async () => {
//     try {
//       setLoading(true)

//       // Load stats (always load for dashboard)
//       const statsRes = await api.get('/manager/dashboard/stats')
//       if (statsRes.data.success) {
//         setStats(statsRes.data.stats)
//       }

//       // Load recent payments
//       const paymentsRes = await api.get('/manager/payments?limit=5')
//       if (paymentsRes.data.success) {
//         setRecentPayments(paymentsRes.data.payments)
//       }

//       // Load recent maintenance requests
//       const maintenanceRes = await api.get('/manager/maintenance?limit=5')
//       if (maintenanceRes.data.success) {
//         setRecentMaintenance(maintenanceRes.data.requests)
//       }

//       // Always load tenants and units for dashboard (for quick actions and counts)
//       if (activeTab === 'dashboard') {
//         await loadTenants()
//         await loadUnits()
//         await loadAllPayments() // Also load all payments for dashboard counts
//       }

//       // Load additional data based on active tab
//       switch (activeTab) {
//         case 'tenants':
//           // Already loaded above for dashboard, but refresh if needed
//           await loadTenants()
//           break
//         case 'units':
//           // Already loaded above for dashboard, but refresh if needed
//           await loadUnits()
//           break
//         case 'payments':
//           await loadAllPayments()
//           break
//         case 'maintenance':
//           await loadAllMaintenance()
//           break
//       }
//     } catch (error) {
//       console.error('Failed to load data:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const loadTenants = async () => {
//     try {
//       const response = await api.get('/manager/tenants')
//       if (response.data.success) {
//         setTenants(response.data.tenants)
//       }
//     } catch (error) {
//       console.error('Failed to load tenants:', error)
//     }
//   }

//   const loadUnits = async () => {
//     try {
//       const response = await api.get('/manager/units')
//       if (response.data.success) {
//         setUnits(response.data.units)
//       }
//       // Load available units for tenant assignment
//       const availableRes = await api.get('/manager/units/available')
//       if (availableRes.data.success) {
//         setAvailableUnits(availableRes.data.units)
//       }
//     } catch (error) {
//       console.error('Failed to load units:', error)
//     }
//   }

//   const loadAllPayments = async () => {
//     try {
//       const response = await api.get('/manager/payments')
//       if (response.data.success) {
//         setAllPayments(response.data.payments)
//       }
//     } catch (error) {
//       console.error('Failed to load payments:', error)
//     }
//   }

//   const loadAllMaintenance = async () => {
//     try {
//       const response = await api.get('/manager/maintenance')
//       if (response.data.success) {
//         setAllMaintenance(response.data.requests)
//       }
//     } catch (error) {
//       console.error('Failed to load maintenance:', error)
//     }
//   }

//   // Add these functions to your component

//   const loadManagerMaintenanceRequests = async () => {
//     try {
//       const response = await api.get('/manager/maintenance/my-requests')
//       if (response.data.success) {
//         setManagerMaintenanceRequests(response.data.requests)
//       }
//     } catch (error) {
//       console.error('Failed to load manager maintenance requests:', error)
//     }
//   }

//   const handleCreateMaintenance = async (e: React.FormEvent) => {
//     e.preventDefault()

//     if (!newMaintenance.title || !newMaintenance.description) {
//       alert('Title and description are required')
//       return
//     }

//     try {
//       const response = await api.post(
//         '/manager/maintenance/request',
//         newMaintenance
//       )
//       if (response.data.success) {
//         alert('Maintenance request submitted successfully!')
//         setShowNewMaintenance(false)
//         setNewMaintenance({
//           title: '',
//           description: '',
//           unitId: '',
//           priority: 'medium',
//           managerNotes: '',
//           estimatedCost: 0,
//         })
//         // Refresh both lists
//         loadManagerMaintenanceRequests()
//         loadAllMaintenance()
//         if (activeTab === 'dashboard') {
//           loadDashboardData()
//         }
//       }
//     } catch (error: any) {
//       alert(
//         error.response?.data?.message || 'Failed to submit maintenance request'
//       )
//     }
//   }

//   // Update useEffect to load manager requests
//   useEffect(() => {
//     checkAuth()
//     loadDashboardData()

//     // Load manager maintenance requests when component mounts
//     if (activeTab === 'maintenance') {
//       loadManagerMaintenanceRequests()
//     }
//   }, [activeTab])

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'paid':
//         return 'bg-green-100 text-green-800'
//       case 'pending':
//         return 'bg-yellow-100 text-yellow-800'
//       case 'overdue':
//         return 'bg-red-100 text-red-800'
//       case 'partial':
//         return 'bg-blue-100 text-blue-800'
//       default:
//         return 'bg-gray-100 text-gray-800'
//     }
//   }

//   const getMaintenanceStatusColor = (status: string) => {
//     switch (status) {
//       case 'completed':
//         return 'bg-green-100 text-green-800'
//       case 'in-progress':
//         return 'bg-blue-100 text-blue-800'
//       case 'pending':
//         return 'bg-yellow-100 text-yellow-800'
//       default:
//         return 'bg-gray-100 text-gray-800'
//     }
//   }

//   const getUnitStatusColor = (status: string) => {
//     switch (status) {
//       case 'occupied':
//         return 'bg-green-100 text-green-800'
//       case 'vacant':
//         return 'bg-blue-100 text-blue-800'
//       case 'under-maintenance':
//         return 'bg-yellow-100 text-yellow-800'
//       default:
//         return 'bg-gray-100 text-gray-800'
//     }
//   }

//   const getTenantStatusColor = (status: string) => {
//     switch (status) {
//       case 'active':
//         return 'bg-green-100 text-green-800'
//       case 'inactive':
//         return 'bg-red-100 text-red-800'
//       case 'moved-out':
//         return 'bg-gray-100 text-gray-800'
//       default:
//         return 'bg-gray-100 text-gray-800'
//     }
//   }

//   const handleCreateTenant = async (e: React.FormEvent) => {
//     e.preventDefault()
//     try {
//       const formData = new FormData()
//       Object.entries(newTenant).forEach(([key, value]) => {
//         if (value !== '' && value !== null) {
//           formData.append(key, value.toString())
//         }
//       })

//       const response = await api.post('/manager/tenants', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       })

//       if (response.data.success) {
//         alert('Tenant created successfully!')
//         setShowNewTenant(false)
//         setNewTenant({
//           name: '',
//           contact: '',
//           email: '',
//           emergencyContact: '',
//           idProofNumber: '',
//           idProofType: 'Aadhar',
//           occupation: '',
//           unitId: '',
//           rentAmount: 0,
//           leaseStart: '',
//           leaseEnd: '',
//         })
//         loadTenants()
//         setActiveTab('tenants')
//       }
//     } catch (error: any) {
//       alert(error.response?.data?.message || 'Failed to create tenant')
//     }
//   }

//   const handleRecordPayment = async (e: React.FormEvent) => {
//     e.preventDefault()

//     if (!recordPaymentData.tenantId) {
//       alert('Please select a tenant')
//       return
//     }

//     if (recordPaymentData.amount <= 0) {
//       alert('Please enter a valid amount')
//       return
//     }

//     try {
//       // Use the new endpoint
//       const response = await api.post(
//         '/manager/payments/new',
//         recordPaymentData
//       )
//       if (response.data.success) {
//         alert('Payment recorded successfully!')
//         setShowRecordPayment(false)
//         setRecordPaymentData({
//           tenantId: '',
//           amount: 0,
//           paymentMethod: 'cash',
//           receiptNumber: '',
//           month: new Date().getMonth() + 1,
//           year: new Date().getFullYear(),
//           paymentDate: new Date().toISOString().split('T')[0],
//         })
//         setSelectedTenantForPayment('')
//         loadAllPayments()
//         setActiveTab('payments')
//       }
//     } catch (error: any) {
//       alert(error.response?.data?.message || 'Failed to record payment')
//     }
//   }

//   const handleUpdateMaintenanceStatus = async (
//     requestId: string,
//     status: string
//   ) => {
//     try {
//       const response = await api.patch(
//         `/manager/maintenance/${requestId}/status`,
//         {
//           status,
//         }
//       )
//       if (response.data.success) {
//         loadAllMaintenance()
//         if (activeTab === 'dashboard') {
//           loadDashboardData()
//         }
//       }
//     } catch (error) {
//       console.error('Failed to update status:', error)
//     }
//   }

//   const handleUnitChange = (unitId: string) => {
//     const selectedUnit = availableUnits.find((unit) => unit._id === unitId)
//     setNewTenant({
//       ...newTenant,
//       unitId,
//       rentAmount: selectedUnit?.rentAmount || 0,
//     })
//   }

//   if (loading && activeTab === 'dashboard') {
//     return (
//       <div className='min-h-screen flex items-center justify-center'>
//         <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
//       </div>
//     )
//   }

//   return (
//     <div className='min-h-screen bg-gray-100'>
//       <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
//         {/* Tabs */}
//         <div className='mb-8'>
//           <div className='border-b border-gray-200'>
//             <nav className='-mb-px flex space-x-8'>
//               <button
//                 onClick={() => setActiveTab('dashboard')}
//                 className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                   activeTab === 'dashboard'
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 Dashboard
//               </button>
//               <button
//                 onClick={() => setActiveTab('tenants')}
//                 className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                   activeTab === 'tenants'
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 Tenants ({tenants.length})
//               </button>
//               <button
//                 onClick={() => setActiveTab('units')}
//                 className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                   activeTab === 'units'
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 Units ({units.length})
//               </button>
//               <button
//                 onClick={() => setActiveTab('payments')}
//                 className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                   activeTab === 'payments'
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 Payments ({allPayments.length})
//               </button>
//               <button
//                 onClick={() => setActiveTab('maintenance')}
//                 className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                   activeTab === 'maintenance'
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 Maintenance ({allMaintenance.length})
//               </button>
//             </nav>
//           </div>
//         </div>

//         {/* Dashboard Tab */}
//         {activeTab === 'dashboard' && (
//           <div className='space-y-6'>
//             {/* Stats Cards */}
//             <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
//               <div className='bg-white rounded-lg shadow p-6'>
//                 <div className='flex items-center'>
//                   <div className='p-3 rounded-full bg-blue-100'>
//                     <svg
//                       className='w-6 h-6 text-blue-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
//                       />
//                     </svg>
//                   </div>
//                   <div className='ml-4'>
//                     <h3 className='text-lg font-semibold text-gray-900'>
//                       {stats?.totalUnits || 0}
//                     </h3>
//                     <p className='text-sm text-gray-500'>Total Units</p>
//                   </div>
//                 </div>
//                 <div className='mt-4'>
//                   <div className='flex justify-between text-sm'>
//                     <span className='text-green-600'>
//                       Occupied: {stats?.occupiedUnits || 0}
//                     </span>
//                     <span className='text-gray-600'>
//                       Vacant: {stats?.vacantUnits || 0}
//                     </span>
//                   </div>
//                   <div className='mt-2 h-2 bg-gray-200 rounded-full overflow-hidden'>
//                     <div
//                       className='h-full bg-green-500 rounded-full'
//                       style={{ width: `${stats?.occupancyRate || 0}%` }}
//                     ></div>
//                   </div>
//                 </div>
//               </div>

//               <div className='bg-white rounded-lg shadow p-6'>
//                 <div className='flex items-center'>
//                   <div className='p-3 rounded-full bg-green-100'>
//                     <svg
//                       className='w-6 h-6 text-green-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 2.0a2 2 0 00-2.83.0l-1.41 1.41a2 2 0 001.41 3.41 2 2 0 002.83-2.83l-1.41-1.41a2 2 0 00-1.41-3.41z'
//                       />
//                     </svg>
//                   </div>
//                   <div className='ml-4'>
//                     <h3 className='text-lg font-semibold text-gray-900'>
//                       {stats?.totalTenants || 0}
//                     </h3>
//                     <p className='text-sm text-gray-500'>Total Tenants</p>
//                   </div>
//                 </div>
//               </div>

//               <div className='bg-white rounded-lg shadow p-6'>
//                 <div className='flex items-center'>
//                   <div className='p-3 rounded-full bg-purple-100'>
//                     <svg
//                       className='w-6 h-6 text-purple-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
//                       />
//                     </svg>
//                   </div>
//                   <div className='ml-4'>
//                     <h3 className='text-lg font-semibold text-gray-900'>
//                       ₹{(stats?.collectedRent || 0).toLocaleString()}
//                     </h3>
//                     <p className='text-sm text-gray-500'>Rent Collected</p>
//                   </div>
//                 </div>
//                 <div className='mt-4'>
//                   <div className='flex justify-between text-sm'>
//                     <span className='text-green-600'>
//                       Collected: ₹{(stats?.collectedRent || 0).toLocaleString()}
//                     </span>
//                     <span className='text-red-600'>
//                       Pending: ₹{(stats?.pendingRent || 0).toLocaleString()}
//                     </span>
//                   </div>
//                   <div className='mt-2 h-2 bg-gray-200 rounded-full overflow-hidden'>
//                     <div
//                       className='h-full bg-green-500 rounded-full'
//                       style={{ width: `${stats?.collectionRate || 0}%` }}
//                     ></div>
//                   </div>
//                 </div>
//               </div>

//               <div className='bg-white rounded-lg shadow p-6'>
//                 <div className='flex items-center'>
//                   <div className='p-3 rounded-full bg-yellow-100'>
//                     <svg
//                       className='w-6 h-6 text-yellow-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
//                       />
//                     </svg>
//                   </div>
//                   <div className='ml-4'>
//                     <h3 className='text-lg font-semibold text-gray-900'>
//                       {stats?.maintenanceRequests || 0}
//                     </h3>
//                     <p className='text-sm text-gray-500'>Pending Maintenance</p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Recent Activity */}
//             <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
//               {/* Recent Payments */}
//               <div className='bg-white rounded-lg shadow'>
//                 <div className='px-6 py-4 border-b'>
//                   <h3 className='text-lg font-medium'>Recent Payments</h3>
//                 </div>
//                 <div className='overflow-x-auto'>
//                   <table className='min-w-full divide-y divide-gray-200'>
//                     <thead className='bg-gray-50'>
//                       <tr>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Tenant
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Month
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Amount
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Status
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className='divide-y divide-gray-200'>
//                       {recentPayments.map((payment) => (
//                         <tr key={payment._id}>
//                           <td className='px-6 py-4'>
//                             {/* <div className='font-medium text-gray-900'>
//                               {payment.tenantId.name}
//                             </div> */}
//                             <div className='font-medium text-gray-900'>
//                               {payment.tenantId.name}
//                             </div>
//                             {payment.tenantId.unitId && (
//                               <div className='text-sm text-gray-500'>
//                                 Unit: {payment.tenantId.unitId.unitNumber}
//                               </div>
//                             )}
//                           </td>
//                           <td className='px-6 py-4 text-gray-500'>
//                             {new Date(2024, payment.month - 1).toLocaleString(
//                               'default',
//                               { month: 'long' }
//                             )}{' '}
//                             {payment.year}
//                           </td>
//                           <td className='px-6 py-4 text-gray-900'>
//                             ₹{payment.amount.toLocaleString()}
//                             {payment.paidAmount > 0 && (
//                               <div className='text-sm text-gray-500'>
//                                 Paid: ₹{payment.paidAmount.toLocaleString()}
//                               </div>
//                             )}
//                           </td>
//                           <td className='px-6 py-4'>
//                             <span
//                               className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
//                                 payment.status
//                               )}`}
//                             >
//                               {payment.status.toUpperCase()}
//                             </span>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>

//               {/* Recent Maintenance */}
//               <div className='bg-white rounded-lg shadow'>
//                 <div className='px-6 py-4 border-b'>
//                   <h3 className='text-lg font-medium'>
//                     Recent Maintenance Requests
//                   </h3>
//                 </div>
//                 <div className='overflow-x-auto'>
//                   <table className='min-w-full divide-y divide-gray-200'>
//                     <thead className='bg-gray-50'>
//                       <tr>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Unit
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Title
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Date
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Status
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className='divide-y divide-gray-200'>
//                       {recentMaintenance.map((request) => (
//                         <tr key={request._id}>
//                           <td className='px-6 py-4 font-medium text-gray-900'>
//                             {request.unitId?.unitNumber || 'N/A'}
//                           </td>
//                           <td className='px-6 py-4'>
//                             <div className='font-medium text-gray-900'>
//                               {request.title}
//                             </div>
//                             <div className='text-sm text-gray-500 truncate max-w-xs'>
//                               {request.description}
//                             </div>
//                           </td>
//                           <td className='px-6 py-4 text-gray-500'>
//                             {new Date(request.createdAt).toLocaleDateString()}
//                           </td>
//                           <td className='px-6 py-4'>
//                             <span
//                               className={`px-2 py-1 text-xs font-semibold rounded-full ${getMaintenanceStatusColor(
//                                 request.status
//                               )}`}
//                             >
//                               {request.status.replace('-', ' ').toUpperCase()}
//                             </span>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>

//             {/* Quick Actions */}
//             <div className='bg-white rounded-lg shadow p-6'>
//               <h3 className='text-lg font-medium mb-4'>Quick Actions</h3>
//               <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4'>
//                 <button
//                   onClick={() => {
//                     setActiveTab('tenants')
//                     setTimeout(() => setShowNewTenant(true), 100)
//                   }}
//                   className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
//                 >
//                   <div className='p-2 rounded-full bg-blue-100 inline-block'>
//                     <svg
//                       className='w-6 h-6 text-blue-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
//                       />
//                     </svg>
//                   </div>
//                   <div className='mt-2 font-medium'>Add New Tenant</div>
//                 </button>

//                 <button
//                   onClick={() => {
//                     setActiveTab('payments')
//                     setTimeout(() => setShowRecordPayment(true), 100)
//                   }}
//                   className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
//                 >
//                   <div className='p-2 rounded-full bg-green-100 inline-block'>
//                     <svg
//                       className='w-6 h-6 text-green-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
//                       />
//                     </svg>
//                   </div>
//                   <div className='mt-2 font-medium'>Record Payment</div>
//                 </button>

//                 <button
//                   onClick={() => setActiveTab('units')}
//                   className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
//                 >
//                   <div className='p-2 rounded-full bg-purple-100 inline-block'>
//                     <svg
//                       className='w-6 h-6 text-purple-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
//                       />
//                     </svg>
//                   </div>
//                   <div className='mt-2 font-medium'>View Units</div>
//                 </button>

//                 <button
//                   onClick={() => setActiveTab('maintenance')}
//                   className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
//                 >
//                   <div className='p-2 rounded-full bg-yellow-100 inline-block'>
//                     <svg
//                       className='w-6 h-6 text-yellow-600'
//                       fill='none'
//                       stroke='currentColor'
//                       viewBox='0 0 24 24'
//                     >
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
//                       />
//                       <path
//                         strokeLinecap='round'
//                         strokeLinejoin='round'
//                         strokeWidth='2'
//                         d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
//                       />
//                     </svg>
//                   </div>
//                   <div className='mt-2 font-medium'>Maintenance</div>
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Tenants Tab */}
//         {activeTab === 'tenants' && (
//           <div className='bg-white shadow rounded-lg'>
//             <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
//               <div>
//                 <h3 className='text-lg font-medium leading-6 text-gray-900'>
//                   Tenant Management
//                 </h3>
//                 <p className='mt-1 text-sm text-gray-500'>
//                   Manage building tenants and their details
//                 </p>
//               </div>
//               <button
//                 onClick={() => setShowNewTenant(true)}
//                 className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
//               >
//                 + Add Tenant
//               </button>
//             </div>

//             {/* New Tenant Form */}
//             {showNewTenant && (
//               <div className='px-6 py-4 bg-gray-50 border-t'>
//                 <h4 className='text-md font-medium mb-4'>Add New Tenant</h4>
//                 <form onSubmit={handleCreateTenant} className='space-y-4'>
//                   <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Full Name *
//                       </label>
//                       <input
//                         type='text'
//                         value={newTenant.name}
//                         onChange={(e) =>
//                           setNewTenant({ ...newTenant, name: e.target.value })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Contact Number *
//                       </label>
//                       <input
//                         type='tel'
//                         value={newTenant.contact}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             contact: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Email
//                       </label>
//                       <input
//                         type='email'
//                         value={newTenant.email}
//                         onChange={(e) =>
//                           setNewTenant({ ...newTenant, email: e.target.value })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Emergency Contact
//                       </label>
//                       <input
//                         type='tel'
//                         value={newTenant.emergencyContact}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             emergencyContact: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         ID Type
//                       </label>
//                       <select
//                         value={newTenant.idProofType}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             idProofType: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       >
//                         <option value='Aadhar'>Aadhar Card</option>
//                         <option value='PAN'>PAN Card</option>
//                         <option value='Passport'>Passport</option>
//                         <option value='Driving License'>Driving License</option>
//                         <option value='Voter ID'>Voter ID</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         ID Number
//                       </label>
//                       <input
//                         type='text'
//                         value={newTenant.idProofNumber}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             idProofNumber: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Occupation
//                       </label>
//                       <input
//                         type='text'
//                         value={newTenant.occupation}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             occupation: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Select Unit *
//                       </label>
//                       <select
//                         value={newTenant.unitId}
//                         onChange={(e) => handleUnitChange(e.target.value)}
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       >
//                         <option value=''>Choose a unit</option>
//                         {availableUnits.map((unit) => (
//                           <option key={unit._id} value={unit._id}>
//                             {unit.unitNumber} - Floor {unit.floor} - {unit.type}{' '}
//                             - ₹{unit.rentAmount}/month
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Monthly Rent *
//                       </label>
//                       <input
//                         type='number'
//                         value={newTenant.rentAmount}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             rentAmount: parseInt(e.target.value),
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                         min='0'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Lease Start Date *
//                       </label>
//                       <input
//                         type='date'
//                         value={newTenant.leaseStart}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             leaseStart: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Lease End Date (Optional)
//                       </label>
//                       <input
//                         type='date'
//                         value={newTenant.leaseEnd}
//                         onChange={(e) =>
//                           setNewTenant({
//                             ...newTenant,
//                             leaseEnd: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       />
//                     </div>
//                   </div>
//                   <div className='flex space-x-2'>
//                     <button
//                       type='submit'
//                       className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
//                     >
//                       Add Tenant
//                     </button>
//                     <button
//                       type='button'
//                       onClick={() => setShowNewTenant(false)}
//                       className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
//                     >
//                       Cancel
//                     </button>
//                   </div>
//                 </form>
//               </div>
//             )}

//             {/* Tenants List */}
//             <div className='overflow-x-auto'>
//               <table className='min-w-full divide-y divide-gray-200'>
//                 <thead className='bg-gray-50'>
//                   <tr>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Name
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Contact
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Unit
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Rent Amount
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Lease Start
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Status
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className='bg-white divide-y divide-gray-200'>
//                   {tenants.map((tenant) => (
//                     <tr key={tenant._id}>
//                       <td className='px-6 py-4'>
//                         <div className='font-medium text-gray-900'>
//                           {tenant.name}
//                         </div>
//                         {tenant.email && (
//                           <div className='text-sm text-gray-500'>
//                             {tenant.email}
//                           </div>
//                         )}
//                       </td>
//                       <td className='px-6 py-4'>
//                         <div className='text-gray-900'>{tenant.contact}</div>
//                         {tenant.emergencyContact && (
//                           <div className='text-sm text-gray-500'>
//                             Emergency: {tenant.emergencyContact}
//                           </div>
//                         )}
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {tenant.unitId?.unitNumber || 'N/A'}
//                       </td>
//                       <td className='px-6 py-4 text-gray-900'>
//                         ₹{tenant.rentAmount.toLocaleString()}/month
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {new Date(tenant.leaseStart).toLocaleDateString()}
//                       </td>
//                       <td className='px-6 py-4'>
//                         <span
//                           className={`px-2 py-1 text-xs font-semibold rounded-full ${getTenantStatusColor(
//                             tenant.status
//                           )}`}
//                         >
//                           {tenant.status.toUpperCase()}
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         {/* Units Tab */}
//         {activeTab === 'units' && (
//           <div className='bg-white shadow rounded-lg'>
//             <div className='px-4 py-5 sm:px-6'>
//               <h3 className='text-lg font-medium leading-6 text-gray-900'>
//                 Unit Management
//               </h3>
//               <p className='mt-1 text-sm text-gray-500'>
//                 View all units in your building
//               </p>
//             </div>

//             <div className='overflow-x-auto'>
//               <table className='min-w-full divide-y divide-gray-200'>
//                 <thead className='bg-gray-50'>
//                   <tr>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Unit Number
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Floor
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Type
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Rent Amount
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Status
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Tenant
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className='bg-white divide-y divide-gray-200'>
//                   {units.map((unit) => (
//                     <tr key={unit._id}>
//                       <td className='px-6 py-4 font-medium text-gray-900'>
//                         {unit.unitNumber}
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {unit.floor === 0 ? 'Ground' : `${unit.floor}`}
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>{unit.type}</td>
//                       <td className='px-6 py-4 text-gray-900'>
//                         ₹{unit.rentAmount.toLocaleString()}
//                       </td>
//                       <td className='px-6 py-4'>
//                         <span
//                           className={`px-2 py-1 text-xs font-semibold rounded-full ${getUnitStatusColor(
//                             unit.status
//                           )}`}
//                         >
//                           {unit.status.replace('-', ' ').toUpperCase()}
//                         </span>
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {unit.tenantId ? unit.tenantId.name : 'Vacant'}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         {/* Payments Tab */}
//         {activeTab === 'payments' && (
//           <div className='bg-white shadow rounded-lg'>
//             <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
//               <div>
//                 <h3 className='text-lg font-medium leading-6 text-gray-900'>
//                   Payment Management
//                 </h3>
//                 <p className='mt-1 text-sm text-gray-500'>
//                   View and record rent payments
//                 </p>
//               </div>
//               <button
//                 onClick={() => setShowRecordPayment(true)}
//                 className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
//               >
//                 + Record Payment
//               </button>
//             </div>

//             {showRecordPayment && (
//               <div className='px-6 py-4 bg-gray-50 border-t'>
//                 <h4 className='text-md font-medium mb-4'>Record Payment</h4>
//                 <form onSubmit={handleRecordPayment} className='space-y-4'>
//                   <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Select Tenant *
//                       </label>
//                       <select
//                         value={recordPaymentData.tenantId}
//                         onChange={(e) => {
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             tenantId: e.target.value,
//                           })
//                           setSelectedTenantForPayment(e.target.value)
//                         }}
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       >
//                         <option value=''>Select Tenant</option>
//                         {tenants.map((tenant) => (
//                           <option key={tenant._id} value={tenant._id}>
//                             {tenant.name} - {tenant.unitId?.unitNumber}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Amount *
//                       </label>
//                       <input
//                         type='number'
//                         value={recordPaymentData.amount}
//                         onChange={(e) =>
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             amount: parseInt(e.target.value) || 0,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                         min='1'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Payment Method *
//                       </label>
//                       <select
//                         value={recordPaymentData.paymentMethod}
//                         onChange={(e) =>
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             paymentMethod: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       >
//                         <option value='cash'>Cash</option>
//                         <option value='bank-transfer'>Bank Transfer</option>
//                         <option value='online'>Online Payment</option>
//                         <option value='cheque'>Cheque</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Receipt Number
//                       </label>
//                       <input
//                         type='text'
//                         value={recordPaymentData.receiptNumber}
//                         onChange={(e) =>
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             receiptNumber: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         placeholder='Optional'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Month
//                       </label>
//                       <select
//                         value={recordPaymentData.month}
//                         onChange={(e) =>
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             month: parseInt(e.target.value),
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                       >
//                         {Array.from({ length: 12 }, (_, i) => (
//                           <option key={i + 1} value={i + 1}>
//                             {new Date(2024, i).toLocaleString('default', {
//                               month: 'long',
//                             })}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Year
//                       </label>
//                       <input
//                         type='number'
//                         value={recordPaymentData.year}
//                         onChange={(e) =>
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             year:
//                               parseInt(e.target.value) ||
//                               new Date().getFullYear(),
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         min='2020'
//                         max='2030'
//                       />
//                     </div>
//                     <div>
//                       <label className='block text-sm font-medium text-gray-700'>
//                         Payment Date *
//                       </label>
//                       <input
//                         type='date'
//                         value={recordPaymentData.paymentDate}
//                         onChange={(e) =>
//                           setRecordPaymentData({
//                             ...recordPaymentData,
//                             paymentDate: e.target.value,
//                           })
//                         }
//                         className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         required
//                       />
//                     </div>
//                   </div>
//                   <div className='flex space-x-2'>
//                     <button
//                       type='submit'
//                       className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
//                     >
//                       Record Payment
//                     </button>
//                     <button
//                       type='button'
//                       onClick={() => {
//                         setShowRecordPayment(false)
//                         setRecordPaymentData({
//                           tenantId: '',
//                           amount: 0,
//                           paymentMethod: 'cash',
//                           receiptNumber: '',
//                           month: new Date().getMonth() + 1,
//                           year: new Date().getFullYear(),
//                           paymentDate: new Date().toISOString().split('T')[0],
//                         })
//                         setSelectedTenantForPayment('')
//                       }}
//                       className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
//                     >
//                       Cancel
//                     </button>
//                   </div>
//                 </form>
//               </div>
//             )}
//             {/* Payments List */}
//             <div className='overflow-x-auto'>
//               <table className='min-w-full divide-y divide-gray-200'>
//                 {/* Update the Payments Management table */}
//                 <thead className='bg-gray-50'>
//                   <tr>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Tenant
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Unit
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Month
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Amount
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Paid Amount
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Status
//                     </th>
//                     <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                       Due Date
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className='bg-white divide-y divide-gray-200'>
//                   {allPayments.map((payment) => (
//                     <tr key={payment._id}>
//                       <td className='px-6 py-4'>
//                         <div className='font-medium text-gray-900'>
//                           {payment.tenantId.name}
//                         </div>
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {payment.tenantId.unitId?.unitNumber || 'N/A'}
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {new Date(2024, payment.month - 1).toLocaleString(
//                           'default',
//                           {
//                             month: 'long',
//                           }
//                         )}{' '}
//                         {payment.year}
//                       </td>
//                       <td className='px-6 py-4 text-gray-900'>
//                         ₹{payment.amount.toLocaleString()}
//                       </td>
//                       <td className='px-6 py-4 text-gray-900'>
//                         ₹{payment.paidAmount.toLocaleString()}
//                       </td>
//                       <td className='px-6 py-4'>
//                         <span
//                           className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
//                             payment.status
//                           )}`}
//                         >
//                           {payment.status.toUpperCase()}
//                         </span>
//                       </td>
//                       <td className='px-6 py-4 text-gray-500'>
//                         {new Date(payment.dueDate).toLocaleDateString()}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         {activeTab === 'maintenance' && (
//           <div className='space-y-6'>
//             <div className='bg-white shadow rounded-lg'>
//               <div className='px-6 py-4 border-b flex justify-between items-center'>
//                 <div>
//                   <h3 className='text-lg font-medium'>Request Maintenance</h3>
//                   <p className='text-sm text-gray-500'>
//                     Submit maintenance requests to admin
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => setShowNewMaintenance(!showNewMaintenance)}
//                   className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
//                 >
//                   {showNewMaintenance ? 'Cancel' : '+ New Request'}
//                 </button>
//               </div>

//               {showNewMaintenance && (
//                 <div className='px-6 py-4 bg-gray-50 border-t'>
//                   <h4 className='text-md font-medium mb-4'>
//                     New Maintenance Request
//                   </h4>
//                   <form
//                     onSubmit={handleCreateMaintenance}
//                     className='space-y-4'
//                   >
//                     <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
//                       <div className='md:col-span-2'>
//                         <label className='block text-sm font-medium text-gray-700'>
//                           Title *
//                         </label>
//                         <input
//                           type='text'
//                           value={newMaintenance.title}
//                           onChange={(e) =>
//                             setNewMaintenance({
//                               ...newMaintenance,
//                               title: e.target.value,
//                             })
//                           }
//                           className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                           placeholder='e.g., Elevator not working, Roof leakage, etc.'
//                           required
//                         />
//                       </div>

//                       <div className='md:col-span-2'>
//                         <label className='block text-sm font-medium text-gray-700'>
//                           Description *
//                         </label>
//                         <textarea
//                           value={newMaintenance.description}
//                           onChange={(e) =>
//                             setNewMaintenance({
//                               ...newMaintenance,
//                               description: e.target.value,
//                             })
//                           }
//                           className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                           rows={3}
//                           placeholder='Describe the issue in detail...'
//                           required
//                         />
//                       </div>

//                       <div>
//                         <label className='block text-sm font-medium text-gray-700'>
//                           Unit (Optional)
//                         </label>
//                         <select
//                           value={newMaintenance.unitId}
//                           onChange={(e) =>
//                             setNewMaintenance({
//                               ...newMaintenance,
//                               unitId: e.target.value,
//                             })
//                           }
//                           className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         >
//                           <option value=''>Select Unit (if specific)</option>
//                           <option value=''>Building-wide issue</option>
//                           {units.map((unit) => (
//                             <option key={unit._id} value={unit._id}>
//                               {unit.unitNumber} - {unit.type}
//                             </option>
//                           ))}
//                         </select>
//                       </div>

//                       <div>
//                         <label className='block text-sm font-medium text-gray-700'>
//                           Priority
//                         </label>
//                         <select
//                           value={newMaintenance.priority}
//                           onChange={(e) =>
//                             setNewMaintenance({
//                               ...newMaintenance,
//                               priority: e.target.value,
//                             })
//                           }
//                           className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                         >
//                           <option value='low'>Low</option>
//                           <option value='medium'>Medium</option>
//                           <option value='high'>High</option>
//                           <option value='urgent'>Urgent</option>
//                         </select>
//                       </div>

//                       <div>
//                         <label className='block text-sm font-medium text-gray-700'>
//                           Estimated Cost (₹)
//                         </label>
//                         <input
//                           type='number'
//                           value={newMaintenance.estimatedCost}
//                           onChange={(e) =>
//                             setNewMaintenance({
//                               ...newMaintenance,
//                               estimatedCost: parseInt(e.target.value) || 0,
//                             })
//                           }
//                           className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                           min='0'
//                           placeholder='Optional'
//                         />
//                       </div>

//                       <div className='md:col-span-2'>
//                         <label className='block text-sm font-medium text-gray-700'>
//                           Additional Notes (Optional)
//                         </label>
//                         <textarea
//                           value={newMaintenance.managerNotes}
//                           onChange={(e) =>
//                             setNewMaintenance({
//                               ...newMaintenance,
//                               managerNotes: e.target.value,
//                             })
//                           }
//                           className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
//                           rows={2}
//                           placeholder='Any additional information for admin...'
//                         />
//                       </div>
//                     </div>

//                     <div className='flex space-x-2'>
//                       <button
//                         type='submit'
//                         className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
//                       >
//                         Submit Request
//                       </button>
//                       <button
//                         type='button'
//                         onClick={() => {
//                           setShowNewMaintenance(false)
//                           setNewMaintenance({
//                             title: '',
//                             description: '',
//                             unitId: '',
//                             priority: 'medium',
//                             managerNotes: '',
//                             estimatedCost: 0,
//                           })
//                         }}
//                         className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
//                       >
//                         Cancel
//                       </button>
//                     </div>
//                   </form>
//                 </div>
//               )}
//             </div>

//             {/* Section 2: My Maintenance Requests */}
//             <div className='bg-white shadow rounded-lg'>
//               <div className='px-6 py-4 border-b'>
//                 <h3 className='text-lg font-medium'>My Maintenance Requests</h3>
//                 <p className='text-sm text-gray-500'>
//                   Requests submitted by you to admin
//                 </p>
//               </div>

//               <div className='overflow-x-auto'>
//                 {managerMaintenanceRequests.length === 0 ? (
//                   <div className='px-6 py-8 text-center text-gray-500'>
//                     <p>No maintenance requests submitted yet.</p>
//                     <p className='text-sm mt-1'>
//                       Use the form above to submit your first request.
//                     </p>
//                   </div>
//                 ) : (
//                   <table className='min-w-full divide-y divide-gray-200'>
//                     <thead className='bg-gray-50'>
//                       <tr>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Title
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Unit
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Priority
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Status
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Date
//                         </th>
//                         <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
//                           Admin Status
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className='bg-white divide-y divide-gray-200'>
//                       {managerMaintenanceRequests.map((request) => (
//                         <tr key={request._id}>
//                           <td className='px-6 py-4'>
//                             <div className='font-medium text-gray-900'>
//                               {request.title}
//                             </div>
//                             <div className='text-sm text-gray-500 truncate max-w-xs'>
//                               {request.description}
//                             </div>
//                             {request.managerNotes && (
//                               <div className='text-sm text-gray-400 mt-1'>
//                                 <span className='font-medium'>Notes:</span>{' '}
//                                 {request.managerNotes}
//                               </div>
//                             )}
//                           </td>
//                           <td className='px-6 py-4 text-gray-500'>
//                             {request.unitId?.unitNumber || 'Building-wide'}
//                           </td>
//                           <td className='px-6 py-4'>
//                             <span
//                               className={`px-2 py-1 text-xs font-semibold rounded-full ${
//                                 request.priority === 'urgent'
//                                   ? 'bg-red-100 text-red-800'
//                                   : request.priority === 'high'
//                                   ? 'bg-orange-100 text-orange-800'
//                                   : request.priority === 'medium'
//                                   ? 'bg-yellow-100 text-yellow-800'
//                                   : 'bg-blue-100 text-blue-800'
//                               }`}
//                             >
//                               {request.priority.toUpperCase()}
//                             </span>

//                             {request.estimatedCost &&
//                             request.estimatedCost > 0 ? (
//                               <div className='text-sm text-gray-500 mt-1'>
//                                 ₹{request.estimatedCost.toLocaleString()}
//                               </div>
//                             ) : null}
//                           </td>
//                           <td className='px-6 py-4'>
//                             <span
//                               className={`px-2 py-1 text-xs font-semibold rounded-full ${getMaintenanceStatusColor(
//                                 request.status
//                               )}`}
//                             >
//                               {request.status.replace('-', ' ').toUpperCase()}
//                             </span>
//                           </td>
//                           <td className='px-6 py-4 text-gray-500'>
//                             {new Date(request.createdAt).toLocaleDateString()}
//                           </td>
//                           <td className='px-6 py-4'>
//                             <span className='text-sm text-gray-500'>
//                               {request.requestedBy === 'manager'
//                                 ? 'Sent to Admin'
//                                 : 'From Tenant'}
//                             </span>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import api from '../lib/api'

interface ManagerMaintenanceRequest {
  _id: string
  title: string
  description: string
  status: string
  priority: string
  buildingId?: {
    _id: string
    name: string
    address: string
  }
  unitId?: {
    _id: string
    unitNumber: string
  }
  createdAt: string
  requestedBy: string
  managerNotes?: string
  estimatedCost?: number
}

interface DashboardStats {
  totalUnits: number
  occupiedUnits: number
  vacantUnits: number
  totalTenants: number
  totalRent: number
  collectedRent: number
  pendingRent: number
  maintenanceRequests: number
  occupancyRate: number
  collectionRate: number
}

interface Payment {
  _id: string
  tenantId: {
    _id: string
    name: string
    unitId?: {
      _id: string
      unitNumber: string
    }
  }
  month: number
  year: number
  amount: number
  paidAmount: number
  status: string
  dueDate: string
  paymentMethod?: string
  receiptNumber?: string
  paymentDate?: string
}

interface MaintenanceRequest {
  _id: string
  title: string
  description: string
  status: string
  priority: string
  unitId?: {
    unitNumber: string
  }
  createdAt: string
  remarks?: string
}

interface Unit {
  _id: string
  unitNumber: string
  floor: number
  type: string
  rentAmount: number
  status: string
  tenantId?: {
    _id: string
    name: string
  }
}

interface Tenant {
  _id: string
  name: string
  contact: string
  email?: string
  emergencyContact?: string
  idProofNumber?: string
  idProofType: string
  occupation?: string
  unitId?: {
    _id: string
    unitNumber: string
  }
  rentAmount: number
  leaseStart: string
  leaseEnd?: string
  status: string
}

export default function ManagerDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentPayments, setRecentPayments] = useState<Payment[]>([])
  const [recentMaintenance, setRecentMaintenance] = useState<
    MaintenanceRequest[]
  >([])
  const [units, setUnits] = useState<Unit[]>([])
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [allPayments, setAllPayments] = useState<Payment[]>([])
  const [allMaintenance, setAllMaintenance] = useState<MaintenanceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'tenants' | 'units' | 'payments' | 'maintenance'
  >('dashboard')

  const [showNewTenant, setShowNewTenant] = useState(false)
  const [newTenant, setNewTenant] = useState({
    name: '',
    contact: '',
    email: '',
    emergencyContact: '',
    idProofNumber: '',
    idProofType: 'Aadhar',
    occupation: '',
    unitId: '',
    rentAmount: 0,
    leaseStart: '',
    leaseEnd: '',
  })

  const [showRecordPayment, setShowRecordPayment] = useState(false)
  const [recordPaymentData, setRecordPaymentData] = useState({
    tenantId: '',
    amount: 0,
    paymentMethod: 'cash',
    receiptNumber: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    paymentDate: new Date().toISOString().split('T')[0],
  })

  const [availableUnits, setAvailableUnits] = useState<Unit[]>([])
  const [selectedTenantForPayment, setSelectedTenantForPayment] = useState('')
  const [managerMaintenanceRequests, setManagerMaintenanceRequests] = useState<
    ManagerMaintenanceRequest[]
  >([])
  const [showNewMaintenance, setShowNewMaintenance] = useState(false)
  const [newMaintenance, setNewMaintenance] = useState({
    title: '',
    description: '',
    unitId: '',
    priority: 'medium',
    managerNotes: '',
    estimatedCost: 0,
  })

  // EDIT STATES
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null)
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null)
  const [editingMaintenance, setEditingMaintenance] =
    useState<MaintenanceRequest | null>(null)

  // EDIT FORMS
  const [editTenantForm, setEditTenantForm] = useState({
    name: '',
    contact: '',
    email: '',
    emergencyContact: '',
    idProofNumber: '',
    idProofType: 'Aadhar',
    occupation: '',
    rentAmount: 0,
    leaseStart: '',
    leaseEnd: '',
    status: 'active',
  })

  const [editPaymentForm, setEditPaymentForm] = useState({
    amount: 0,
    paidAmount: 0,
    status: '',
    paymentMethod: '',
    receiptNumber: '',
    paymentDate: '',
    month: 0,
    year: 0,
  })

  const [editMaintenanceForm, setEditMaintenanceForm] = useState({
    status: '',
    priority: '',
    remarks: '',
  })

  useEffect(() => {
    checkAuth()
    loadDashboardData()
  }, [activeTab])

  const checkAuth = () => {
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      router.push('/')
      return
    }

    const user = JSON.parse(userStr)
    if (user.role !== 'manager') {
      router.push('/admin')
    }
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      console.log('API base URL:', process.env.NEXT_PUBLIC_API_URL)
      const statsRes = await api.get('/manager/dashboard/stats')
      if (statsRes.data.success) {
        setStats(statsRes.data.stats)
      }

      const paymentsRes = await api.get('/manager/payments?limit=5')
      if (paymentsRes.data.success) {
        setRecentPayments(paymentsRes.data.payments)
      }

      const maintenanceRes = await api.get('/manager/maintenance?limit=5')
      if (maintenanceRes.data.success) {
        setRecentMaintenance(maintenanceRes.data.requests)
      }

      if (activeTab === 'dashboard') {
        await loadTenants()
        await loadUnits()
        await loadAllPayments()
      }

      switch (activeTab) {
        case 'tenants':
          await loadTenants()
          break
        case 'units':
          await loadUnits()
          break
        case 'payments':
          await loadAllPayments()
          break
        case 'maintenance':
          await loadAllMaintenance()
          break
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadTenants = async () => {
    try {
      const response = await api.get('/manager/tenants')
      if (response.data.success) {
        setTenants(response.data.tenants)
      }
    } catch (error) {
      console.error('Failed to load tenants:', error)
    }
  }

  const loadUnits = async () => {
    try {
      const response = await api.get('/manager/units')
      if (response.data.success) {
        setUnits(response.data.units)
      }
      const availableRes = await api.get('/manager/units/available')
      if (availableRes.data.success) {
        setAvailableUnits(availableRes.data.units)
      }
    } catch (error) {
      console.error('Failed to load units:', error)
    }
  }

  const loadAllPayments = async () => {
    try {
      const response = await api.get('/manager/payments')
      if (response.data.success) {
        setAllPayments(response.data.payments)
      }
    } catch (error) {
      console.error('Failed to load payments:', error)
    }
  }

  const loadAllMaintenance = async () => {
    try {
      const response = await api.get('/manager/maintenance')
      if (response.data.success) {
        setAllMaintenance(response.data.requests)
      }
    } catch (error) {
      console.error('Failed to load maintenance:', error)
    }
  }

  const loadManagerMaintenanceRequests = async () => {
    try {
      const response = await api.get('/manager/maintenance/my-requests')
      if (response.data.success) {
        setManagerMaintenanceRequests(response.data.requests)
      }
    } catch (error) {
      console.error('Failed to load manager maintenance requests:', error)
    }
  }

  const handleCreateMaintenance = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMaintenance.title || !newMaintenance.description) {
      alert('Title and description are required')
      return
    }
    try {
      const response = await api.post(
        '/manager/maintenance/request',
        newMaintenance
      )
      if (response.data.success) {
        alert('Maintenance request submitted successfully!')
        setShowNewMaintenance(false)
        setNewMaintenance({
          title: '',
          description: '',
          unitId: '',
          priority: 'medium',
          managerNotes: '',
          estimatedCost: 0,
        })
        loadManagerMaintenanceRequests()
        loadAllMaintenance()
        if (activeTab === 'dashboard') {
          loadDashboardData()
        }
      }
    } catch (error: any) {
      alert(
        error.response?.data?.message || 'Failed to submit maintenance request'
      )
    }
  }

  useEffect(() => {
    checkAuth()
    loadDashboardData()
    if (activeTab === 'maintenance') {
      loadManagerMaintenanceRequests()
    }
  }, [activeTab])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'overdue':
        return 'bg-red-100 text-red-800'
      case 'partial':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getMaintenanceStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in-progress':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getUnitStatusColor = (status: string) => {
    switch (status) {
      case 'occupied':
        return 'bg-green-100 text-green-800'
      case 'vacant':
        return 'bg-blue-100 text-blue-800'
      case 'under-maintenance':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTenantStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-red-100 text-red-800'
      case 'moved-out':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const formData = new FormData()
      Object.entries(newTenant).forEach(([key, value]) => {
        if (value !== '' && value !== null) {
          formData.append(key, value.toString())
        }
      })
      const response = await api.post('/manager/tenants', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      if (response.data.success) {
        alert('Tenant created successfully!')
        setShowNewTenant(false)
        setNewTenant({
          name: '',
          contact: '',
          email: '',
          emergencyContact: '',
          idProofNumber: '',
          idProofType: 'Aadhar',
          occupation: '',
          unitId: '',
          rentAmount: 0,
          leaseStart: '',
          leaseEnd: '',
        })
        loadTenants()
        setActiveTab('tenants')
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create tenant')
    }
  }

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recordPaymentData.tenantId) {
      alert('Please select a tenant')
      return
    }
    if (recordPaymentData.amount <= 0) {
      alert('Please enter a valid amount')
      return
    }
    try {
      const response = await api.post(
        '/manager/payments/new',
        recordPaymentData
      )
      if (response.data.success) {
        alert('Payment recorded successfully!')
        setShowRecordPayment(false)
        setRecordPaymentData({
          tenantId: '',
          amount: 0,
          paymentMethod: 'cash',
          receiptNumber: '',
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          paymentDate: new Date().toISOString().split('T')[0],
        })
        setSelectedTenantForPayment('')
        loadAllPayments()
        setActiveTab('payments')
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to record payment')
    }
  }

  const handleUpdateMaintenanceStatus = async (
    requestId: string,
    status: string
  ) => {
    try {
      const response = await api.patch(
        `/manager/maintenance/${requestId}/status`,
        { status }
      )
      if (response.data.success) {
        loadAllMaintenance()
        if (activeTab === 'dashboard') {
          loadDashboardData()
        }
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const handleUnitChange = (unitId: string) => {
    const selectedUnit = availableUnits.find((unit) => unit._id === unitId)
    setNewTenant({
      ...newTenant,
      unitId,
      rentAmount: selectedUnit?.rentAmount || 0,
    })
  }

  // ========== EDIT FUNCTIONS ==========

  // Tenant Edit Functions
  const handleEditTenant = (tenant: Tenant) => {
    setEditingTenant(tenant)
    setEditTenantForm({
      name: tenant.name,
      contact: tenant.contact,
      email: tenant.email || '',
      emergencyContact: tenant.emergencyContact || '',
      idProofNumber: tenant.idProofNumber || '',
      idProofType: tenant.idProofType || 'Aadhar',
      occupation: tenant.occupation || '',
      rentAmount: tenant.rentAmount,
      leaseStart: tenant.leaseStart.split('T')[0],
      leaseEnd: tenant.leaseEnd ? tenant.leaseEnd.split('T')[0] : '',
      status: tenant.status,
    })
  }

  const handleUpdateTenant = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingTenant) return

    try {
      const response = await api.put(
        `/manager/tenants/${editingTenant._id}`,
        editTenantForm
      )
      if (response.data.success) {
        alert('Tenant updated successfully!')
        setEditingTenant(null)
        loadTenants()
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update tenant')
    }
  }

  // Payment Edit Functions
  const handleEditPayment = (payment: Payment) => {
    setEditingPayment(payment)
    setEditPaymentForm({
      amount: payment.amount,
      paidAmount: payment.paidAmount,
      status: payment.status,
      paymentMethod: payment.paymentMethod || '',
      receiptNumber: payment.receiptNumber || '',
      paymentDate: payment.paymentDate
        ? new Date(payment.paymentDate).toISOString().split('T')[0]
        : '',
      month: payment.month,
      year: payment.year,
    })
  }

  const handleUpdatePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingPayment) return

    try {
      const response = await api.put(
        `/manager/payments/${editingPayment._id}`,
        editPaymentForm
      )
      if (response.data.success) {
        alert('Payment updated successfully!')
        setEditingPayment(null)
        loadAllPayments()
        if (activeTab === 'dashboard') {
          loadDashboardData()
        }
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update payment')
    }
  }

  // Maintenance Edit Functions
  const handleEditMaintenance = (maintenance: MaintenanceRequest) => {
    setEditingMaintenance(maintenance)
    setEditMaintenanceForm({
      status: maintenance.status,
      priority: maintenance.priority || 'medium',
      remarks: maintenance.remarks || '',
    })
  }

  const handleUpdateMaintenance = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingMaintenance) return

    try {
      const response = await api.put(
        `/manager/maintenance/${editingMaintenance._id}`,
        editMaintenanceForm
      )
      if (response.data.success) {
        alert('Maintenance request updated successfully!')
        setEditingMaintenance(null)
        loadAllMaintenance()
        loadManagerMaintenanceRequests()
        if (activeTab === 'dashboard') {
          loadDashboardData()
        }
      }
    } catch (error: any) {
      alert(
        error.response?.data?.message || 'Failed to update maintenance request'
      )
    }
  }

  // Delete Functions
  const handleDeleteTenant = async (tenantId: string) => {
    if (!confirm('Are you sure you want to delete this tenant?')) return

    try {
      const response = await api.delete(`/manager/tenants/${tenantId}`)
      if (response.data.success) {
        alert('Tenant deleted successfully!')
        loadTenants()
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete tenant')
    }
  }

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Are you sure you want to delete this payment?')) return

    try {
      const response = await api.delete(`/manager/payments/${paymentId}`)
      if (response.data.success) {
        alert('Payment deleted successfully!')
        loadAllPayments()
        if (activeTab === 'dashboard') {
          loadDashboardData()
        }
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete payment')
    }
  }

  const handleDeleteMaintenance = async (maintenanceId: string) => {
    if (!confirm('Are you sure you want to delete this maintenance request?'))
      return

    try {
      const response = await api.delete(`/manager/maintenance/${maintenanceId}`)
      if (response.data.success) {
        alert('Maintenance request deleted successfully!')
        loadAllMaintenance()
        loadManagerMaintenanceRequests()
        if (activeTab === 'dashboard') {
          loadDashboardData()
        }
      }
    } catch (error: any) {
      alert(
        error.response?.data?.message || 'Failed to delete maintenance request'
      )
    }
  }

  if (loading && activeTab === 'dashboard') {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-100'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Tabs */}
        <div className='mb-8'>
          <div className='border-b border-gray-200'>
            <nav className='-mb-px flex space-x-8'>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'dashboard'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('tenants')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'tenants'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Tenants ({tenants.length})
              </button>
              <button
                onClick={() => setActiveTab('units')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'units'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Units ({units.length})
              </button>
              <button
                onClick={() => setActiveTab('payments')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'payments'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Payments ({allPayments.length})
              </button>
              <button
                onClick={() => setActiveTab('maintenance')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'maintenance'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Maintenance ({allMaintenance.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className='space-y-6'>
            {/* Stats Cards */}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
              <div className='bg-white rounded-lg shadow p-6'>
                <div className='flex items-center'>
                  <div className='p-3 rounded-full bg-blue-100'>
                    <svg
                      className='w-6 h-6 text-blue-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
                      />
                    </svg>
                  </div>
                  <div className='ml-4'>
                    <h3 className='text-lg font-semibold text-gray-900'>
                      {stats?.totalUnits || 0}
                    </h3>
                    <p className='text-sm text-gray-500'>Total Units</p>
                  </div>
                </div>
                <div className='mt-4'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-green-600'>
                      Occupied: {stats?.occupiedUnits || 0}
                    </span>
                    <span className='text-gray-600'>
                      Vacant: {stats?.vacantUnits || 0}
                    </span>
                  </div>
                  <div className='mt-2 h-2 bg-gray-200 rounded-full overflow-hidden'>
                    <div
                      className='h-full bg-green-500 rounded-full'
                      style={{ width: `${stats?.occupancyRate || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className='bg-white rounded-lg shadow p-6'>
                <div className='flex items-center'>
                  <div className='p-3 rounded-full bg-green-100'>
                    <svg
                      className='w-6 h-6 text-green-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 2.0a2 2 0 00-2.83.0l-1.41 1.41a2 2 0 001.41 3.41 2 2 0 002.83-2.83l-1.41-1.41a2 2 0 00-1.41-3.41z'
                      />
                    </svg>
                  </div>
                  <div className='ml-4'>
                    <h3 className='text-lg font-semibold text-gray-900'>
                      {stats?.totalTenants || 0}
                    </h3>
                    <p className='text-sm text-gray-500'>Total Tenants</p>
                  </div>
                </div>
              </div>

              <div className='bg-white rounded-lg shadow p-6'>
                <div className='flex items-center'>
                  <div className='p-3 rounded-full bg-purple-100'>
                    <svg
                      className='w-6 h-6 text-purple-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                      />
                    </svg>
                  </div>
                  <div className='ml-4'>
                    <h3 className='text-lg font-semibold text-gray-900'>
                      ₹{(stats?.collectedRent || 0).toLocaleString()}
                    </h3>
                    <p className='text-sm text-gray-500'>Rent Collected</p>
                  </div>
                </div>
                <div className='mt-4'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-green-600'>
                      Collected: ₹{(stats?.collectedRent || 0).toLocaleString()}
                    </span>
                    <span className='text-red-600'>
                      Pending: ₹{(stats?.pendingRent || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className='mt-2 h-2 bg-gray-200 rounded-full overflow-hidden'>
                    <div
                      className='h-full bg-green-500 rounded-full'
                      style={{ width: `${stats?.collectionRate || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className='bg-white rounded-lg shadow p-6'>
                <div className='flex items-center'>
                  <div className='p-3 rounded-full bg-yellow-100'>
                    <svg
                      className='w-6 h-6 text-yellow-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
                      />
                    </svg>
                  </div>
                  <div className='ml-4'>
                    <h3 className='text-lg font-semibold text-gray-900'>
                      {stats?.maintenanceRequests || 0}
                    </h3>
                    <p className='text-sm text-gray-500'>Pending Maintenance</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
              {/* Recent Payments */}
              <div className='bg-white rounded-lg shadow'>
                <div className='px-6 py-4 border-b'>
                  <h3 className='text-lg font-medium'>Recent Payments</h3>
                </div>
                <div className='overflow-x-auto'>
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-gray-50'>
                      <tr>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Tenant
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Month
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Amount
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-200'>
                      {recentPayments.map((payment) => (
                        <tr key={payment._id}>
                          <td className='px-6 py-4'>
                            <div className='font-medium text-gray-900'>
                              {payment.tenantId.name}
                            </div>
                            {payment.tenantId.unitId && (
                              <div className='text-sm text-gray-500'>
                                Unit: {payment.tenantId.unitId.unitNumber}
                              </div>
                            )}
                          </td>
                          <td className='px-6 py-4 text-gray-500'>
                            {new Date(2024, payment.month - 1).toLocaleString(
                              'default',
                              { month: 'long' }
                            )}{' '}
                            {payment.year}
                          </td>
                          <td className='px-6 py-4 text-gray-900'>
                            ₹{payment.amount.toLocaleString()}
                            {payment.paidAmount > 0 && (
                              <div className='text-sm text-gray-500'>
                                Paid: ₹{payment.paidAmount.toLocaleString()}
                              </div>
                            )}
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                                payment.status
                              )}`}
                            >
                              {payment.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Maintenance */}
              <div className='bg-white rounded-lg shadow'>
                <div className='px-6 py-4 border-b'>
                  <h3 className='text-lg font-medium'>
                    Recent Maintenance Requests
                  </h3>
                </div>
                <div className='overflow-x-auto'>
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-gray-50'>
                      <tr>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Unit
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Title
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Date
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-200'>
                      {recentMaintenance.map((request) => (
                        <tr key={request._id}>
                          <td className='px-6 py-4 font-medium text-gray-900'>
                            {request.unitId?.unitNumber || 'N/A'}
                          </td>
                          <td className='px-6 py-4'>
                            <div className='font-medium text-gray-900'>
                              {request.title}
                            </div>
                            <div className='text-sm text-gray-500 truncate max-w-xs'>
                              {request.description}
                            </div>
                          </td>
                          <td className='px-6 py-4 text-gray-500'>
                            {new Date(request.createdAt).toLocaleDateString()}
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${getMaintenanceStatusColor(
                                request.status
                              )}`}
                            >
                              {request.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className='bg-white rounded-lg shadow p-6'>
              <h3 className='text-lg font-medium mb-4'>Quick Actions</h3>
              <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4'>
                <button
                  onClick={() => {
                    setActiveTab('tenants')
                    setTimeout(() => setShowNewTenant(true), 100)
                  }}
                  className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
                >
                  <div className='p-2 rounded-full bg-blue-100 inline-block'>
                    <svg
                      className='w-6 h-6 text-blue-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
                      />
                    </svg>
                  </div>
                  <div className='mt-2 font-medium'>Add New Tenant</div>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('payments')
                    setTimeout(() => setShowRecordPayment(true), 100)
                  }}
                  className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
                >
                  <div className='p-2 rounded-full bg-green-100 inline-block'>
                    <svg
                      className='w-6 h-6 text-green-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                      />
                    </svg>
                  </div>
                  <div className='mt-2 font-medium'>Record Payment</div>
                </button>

                <button
                  onClick={() => setActiveTab('units')}
                  className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
                >
                  <div className='p-2 rounded-full bg-purple-100 inline-block'>
                    <svg
                      className='w-6 h-6 text-purple-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
                      />
                    </svg>
                  </div>
                  <div className='mt-2 font-medium'>View Units</div>
                </button>

                <button
                  onClick={() => setActiveTab('maintenance')}
                  className='p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center cursor-pointer'
                >
                  <div className='p-2 rounded-full bg-yellow-100 inline-block'>
                    <svg
                      className='w-6 h-6 text-yellow-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
                      />
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                      />
                    </svg>
                  </div>
                  <div className='mt-2 font-medium'>Maintenance</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tenants Tab */}
        {activeTab === 'tenants' && (
          <div className='bg-white shadow rounded-lg'>
            <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
              <div>
                <h3 className='text-lg font-medium leading-6 text-gray-900'>
                  Tenant Management
                </h3>
                <p className='mt-1 text-sm text-gray-500'>
                  Manage building tenants and their details
                </p>
              </div>
              <button
                onClick={() => setShowNewTenant(true)}
                className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
              >
                + Add Tenant
              </button>
            </div>

            {/* New Tenant Form */}
            {showNewTenant && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <h4 className='text-md font-medium mb-4'>Add New Tenant</h4>
                <form onSubmit={handleCreateTenant} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Full Name *
                      </label>
                      <input
                        type='text'
                        value={newTenant.name}
                        onChange={(e) =>
                          setNewTenant({ ...newTenant, name: e.target.value })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Contact Number *
                      </label>
                      <input
                        type='tel'
                        value={newTenant.contact}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            contact: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Email
                      </label>
                      <input
                        type='email'
                        value={newTenant.email}
                        onChange={(e) =>
                          setNewTenant({ ...newTenant, email: e.target.value })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Emergency Contact
                      </label>
                      <input
                        type='tel'
                        value={newTenant.emergencyContact}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            emergencyContact: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        ID Type
                      </label>
                      <select
                        value={newTenant.idProofType}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            idProofType: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        <option value='Aadhar'>Aadhar Card</option>
                        <option value='PAN'>PAN Card</option>
                        <option value='Passport'>Passport</option>
                        <option value='Driving License'>Driving License</option>
                        <option value='Voter ID'>Voter ID</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        ID Number
                      </label>
                      <input
                        type='text'
                        value={newTenant.idProofNumber}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            idProofNumber: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Occupation
                      </label>
                      <input
                        type='text'
                        value={newTenant.occupation}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            occupation: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Select Unit *
                      </label>
                      <select
                        value={newTenant.unitId}
                        onChange={(e) => handleUnitChange(e.target.value)}
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      >
                        <option value=''>Choose a unit</option>
                        {availableUnits.map((unit) => (
                          <option key={unit._id} value={unit._id}>
                            {unit.unitNumber} - Floor {unit.floor} - {unit.type}{' '}
                            - ₹{unit.rentAmount}/month
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Monthly Rent *
                      </label>
                      <input
                        type='number'
                        value={newTenant.rentAmount}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            rentAmount: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                        min='0'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Lease Start Date *
                      </label>
                      <input
                        type='date'
                        value={newTenant.leaseStart}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            leaseStart: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Lease End Date (Optional)
                      </label>
                      <input
                        type='date'
                        value={newTenant.leaseEnd}
                        onChange={(e) =>
                          setNewTenant({
                            ...newTenant,
                            leaseEnd: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                  </div>
                  <div className='flex space-x-2'>
                    <button
                      type='submit'
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Add Tenant
                    </button>
                    <button
                      type='button'
                      onClick={() => setShowNewTenant(false)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Edit Tenant Form */}
            {editingTenant && (
              <div className='px-6 py-4 bg-blue-50 border-t'>
                <h4 className='text-md font-medium mb-4'>
                  Edit Tenant: {editingTenant.name}
                </h4>
                <form onSubmit={handleUpdateTenant} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Full Name *
                      </label>
                      <input
                        type='text'
                        value={editTenantForm.name}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            name: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Contact Number *
                      </label>
                      <input
                        type='tel'
                        value={editTenantForm.contact}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            contact: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Email
                      </label>
                      <input
                        type='email'
                        value={editTenantForm.email}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            email: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Emergency Contact
                      </label>
                      <input
                        type='tel'
                        value={editTenantForm.emergencyContact}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            emergencyContact: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        ID Type
                      </label>
                      <select
                        value={editTenantForm.idProofType}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            idProofType: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        <option value='Aadhar'>Aadhar Card</option>
                        <option value='PAN'>PAN Card</option>
                        <option value='Passport'>Passport</option>
                        <option value='Driving License'>Driving License</option>
                        <option value='Voter ID'>Voter ID</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        ID Number
                      </label>
                      <input
                        type='text'
                        value={editTenantForm.idProofNumber}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            idProofNumber: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Occupation
                      </label>
                      <input
                        type='text'
                        value={editTenantForm.occupation}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            occupation: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Monthly Rent *
                      </label>
                      <input
                        type='number'
                        value={editTenantForm.rentAmount}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            rentAmount: parseInt(e.target.value) || 0,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                        min='0'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Lease Start Date *
                      </label>
                      <input
                        type='date'
                        value={editTenantForm.leaseStart}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            leaseStart: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Lease End Date
                      </label>
                      <input
                        type='date'
                        value={editTenantForm.leaseEnd}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            leaseEnd: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Status
                      </label>
                      <select
                        value={editTenantForm.status}
                        onChange={(e) =>
                          setEditTenantForm({
                            ...editTenantForm,
                            status: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        <option value='active'>Active</option>
                        <option value='inactive'>Inactive</option>
                        <option value='moved-out'>Moved Out</option>
                      </select>
                    </div>
                  </div>
                  <div className='flex space-x-2'>
                    <button
                      type='submit'
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Update Tenant
                    </button>
                    <button
                      type='button'
                      onClick={() => setEditingTenant(null)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tenants List */}
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Name
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Contact
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Unit
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Rent Amount
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Lease Start
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Status
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {tenants.map((tenant) => (
                    <tr key={tenant._id}>
                      <td className='px-6 py-4'>
                        <div className='font-medium text-gray-900'>
                          {tenant.name}
                        </div>
                        {tenant.email && (
                          <div className='text-sm text-gray-500'>
                            {tenant.email}
                          </div>
                        )}
                      </td>
                      <td className='px-6 py-4'>
                        <div className='text-gray-900'>{tenant.contact}</div>
                        {tenant.emergencyContact && (
                          <div className='text-sm text-gray-500'>
                            Emergency: {tenant.emergencyContact}
                          </div>
                        )}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {tenant.unitId?.unitNumber || 'N/A'}
                      </td>
                      <td className='px-6 py-4 text-gray-900'>
                        ₹{tenant.rentAmount.toLocaleString()}/month
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {new Date(tenant.leaseStart).toLocaleDateString()}
                      </td>
                      <td className='px-6 py-4'>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${getTenantStatusColor(
                            tenant.status
                          )}`}
                        >
                          {tenant.status.toUpperCase()}
                        </span>
                      </td>
                      <td className='px-6 py-4'>
                        <div className='flex space-x-2'>
                          <button
                            onClick={() => handleEditTenant(tenant)}
                            className='text-blue-600 hover:text-blue-900'
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteTenant(tenant._id)}
                            className='text-red-600 hover:text-red-900'
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Units Tab */}
        {activeTab === 'units' && (
          <div className='bg-white shadow rounded-lg'>
            <div className='px-4 py-5 sm:px-6'>
              <h3 className='text-lg font-medium leading-6 text-gray-900'>
                Unit Management
              </h3>
              <p className='mt-1 text-sm text-gray-500'>
                View all units in your building
              </p>
            </div>
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Unit Number
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Floor
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Type
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Rent Amount
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Status
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Tenant
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {units.map((unit) => (
                    <tr key={unit._id}>
                      <td className='px-6 py-4 font-medium text-gray-900'>
                        {unit.unitNumber}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {unit.floor === 0 ? 'Ground' : `${unit.floor}`}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>{unit.type}</td>
                      <td className='px-6 py-4 text-gray-900'>
                        ₹{unit.rentAmount.toLocaleString()}
                      </td>
                      <td className='px-6 py-4'>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${getUnitStatusColor(
                            unit.status
                          )}`}
                        >
                          {unit.status.replace('-', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {unit.tenantId ? unit.tenantId.name : 'Vacant'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className='bg-white shadow rounded-lg'>
            <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
              <div>
                <h3 className='text-lg font-medium leading-6 text-gray-900'>
                  Payment Management
                </h3>
                <p className='mt-1 text-sm text-gray-500'>
                  View and record rent payments
                </p>
              </div>
              <button
                onClick={() => setShowRecordPayment(true)}
                className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
              >
                + Record Payment
              </button>
            </div>

            {showRecordPayment && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <h4 className='text-md font-medium mb-4'>Record Payment</h4>
                <form onSubmit={handleRecordPayment} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Select Tenant *
                      </label>
                      <select
                        value={recordPaymentData.tenantId}
                        onChange={(e) => {
                          setRecordPaymentData({
                            ...recordPaymentData,
                            tenantId: e.target.value,
                          })
                          setSelectedTenantForPayment(e.target.value)
                        }}
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      >
                        <option value=''>Select Tenant</option>
                        {tenants.map((tenant) => (
                          <option key={tenant._id} value={tenant._id}>
                            {tenant.name} - {tenant.unitId?.unitNumber}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Amount *
                      </label>
                      <input
                        type='number'
                        value={recordPaymentData.amount}
                        onChange={(e) =>
                          setRecordPaymentData({
                            ...recordPaymentData,
                            amount: parseInt(e.target.value) || 0,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                        min='1'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Payment Method *
                      </label>
                      <select
                        value={recordPaymentData.paymentMethod}
                        onChange={(e) =>
                          setRecordPaymentData({
                            ...recordPaymentData,
                            paymentMethod: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      >
                        <option value='cash'>Cash</option>
                        <option value='bank-transfer'>Bank Transfer</option>
                        <option value='online'>Online Payment</option>
                        <option value='cheque'>Cheque</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Receipt Number
                      </label>
                      <input
                        type='text'
                        value={recordPaymentData.receiptNumber}
                        onChange={(e) =>
                          setRecordPaymentData({
                            ...recordPaymentData,
                            receiptNumber: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        placeholder='Optional'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Month
                      </label>
                      <select
                        value={recordPaymentData.month}
                        onChange={(e) =>
                          setRecordPaymentData({
                            ...recordPaymentData,
                            month: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {new Date(2024, i).toLocaleString('default', {
                              month: 'long',
                            })}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Year
                      </label>
                      <input
                        type='number'
                        value={recordPaymentData.year}
                        onChange={(e) =>
                          setRecordPaymentData({
                            ...recordPaymentData,
                            year:
                              parseInt(e.target.value) ||
                              new Date().getFullYear(),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='2020'
                        max='2030'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Payment Date *
                      </label>
                      <input
                        type='date'
                        value={recordPaymentData.paymentDate}
                        onChange={(e) =>
                          setRecordPaymentData({
                            ...recordPaymentData,
                            paymentDate: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                  </div>
                  <div className='flex space-x-2'>
                    <button
                      type='submit'
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Record Payment
                    </button>
                    <button
                      type='button'
                      onClick={() => setShowRecordPayment(false)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Edit Payment Form */}
            {editingPayment && (
              <div className='px-6 py-4 bg-blue-50 border-t'>
                <h4 className='text-md font-medium mb-4'>Edit Payment</h4>
                <form onSubmit={handleUpdatePayment} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Amount *
                      </label>
                      <input
                        type='number'
                        value={editPaymentForm.amount}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            amount: parseInt(e.target.value) || 0,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                        min='0'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Paid Amount *
                      </label>
                      <input
                        type='number'
                        value={editPaymentForm.paidAmount}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            paidAmount: parseInt(e.target.value) || 0,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                        min='0'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Status
                      </label>
                      <select
                        value={editPaymentForm.status}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            status: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        <option value='pending'>Pending</option>
                        <option value='partial'>Partial</option>
                        <option value='paid'>Paid</option>
                        <option value='overdue'>Overdue</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Payment Method
                      </label>
                      <select
                        value={editPaymentForm.paymentMethod}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            paymentMethod: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        <option value='cash'>Cash</option>
                        <option value='bank-transfer'>Bank Transfer</option>
                        <option value='online'>Online Payment</option>
                        <option value='cheque'>Cheque</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Receipt Number
                      </label>
                      <input
                        type='text'
                        value={editPaymentForm.receiptNumber}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            receiptNumber: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Payment Date
                      </label>
                      <input
                        type='date'
                        value={editPaymentForm.paymentDate}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            paymentDate: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Month
                      </label>
                      <select
                        value={editPaymentForm.month}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            month: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {new Date(2024, i).toLocaleString('default', {
                              month: 'long',
                            })}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Year
                      </label>
                      <input
                        type='number'
                        value={editPaymentForm.year}
                        onChange={(e) =>
                          setEditPaymentForm({
                            ...editPaymentForm,
                            year:
                              parseInt(e.target.value) ||
                              new Date().getFullYear(),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='2020'
                        max='2030'
                      />
                    </div>
                  </div>
                  <div className='flex space-x-2'>
                    <button
                      type='submit'
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Update Payment
                    </button>
                    <button
                      type='button'
                      onClick={() => setEditingPayment(null)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Payments List */}
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Tenant
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Unit
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Month
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Amount
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Paid Amount
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Status
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Due Date
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {allPayments.map((payment) => (
                    <tr key={payment._id}>
                      <td className='px-6 py-4'>
                        <div className='font-medium text-gray-900'>
                          {payment.tenantId.name}
                        </div>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {payment.tenantId.unitId?.unitNumber || 'N/A'}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {new Date(2024, payment.month - 1).toLocaleString(
                          'default',
                          { month: 'long' }
                        )}{' '}
                        {payment.year}
                      </td>
                      <td className='px-6 py-4 text-gray-900'>
                        ₹{payment.amount.toLocaleString()}
                      </td>
                      <td className='px-6 py-4 text-gray-900'>
                        ₹{payment.paidAmount.toLocaleString()}
                      </td>
                      <td className='px-6 py-4'>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                            payment.status
                          )}`}
                        >
                          {payment.status.toUpperCase()}
                        </span>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {new Date(payment.dueDate).toLocaleDateString()}
                      </td>
                      <td className='px-6 py-4'>
                        <div className='flex space-x-2'>
                          <button
                            onClick={() => handleEditPayment(payment)}
                            className='text-blue-600 hover:text-blue-900'
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeletePayment(payment._id)}
                            className='text-red-600 hover:text-red-900'
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === 'maintenance' && (
          <div className='space-y-6'>
            <div className='bg-white shadow rounded-lg'>
              <div className='px-6 py-4 border-b flex justify-between items-center'>
                <div>
                  <h3 className='text-lg font-medium'>Request Maintenance</h3>
                  <p className='text-sm text-gray-500'>
                    Submit maintenance requests to admin
                  </p>
                </div>
                <button
                  onClick={() => setShowNewMaintenance(!showNewMaintenance)}
                  className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                >
                  {showNewMaintenance ? 'Cancel' : '+ New Request'}
                </button>
              </div>

              {showNewMaintenance && (
                <div className='px-6 py-4 bg-gray-50 border-t'>
                  <h4 className='text-md font-medium mb-4'>
                    New Maintenance Request
                  </h4>
                  <form
                    onSubmit={handleCreateMaintenance}
                    className='space-y-4'
                  >
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div className='md:col-span-2'>
                        <label className='block text-sm font-medium text-gray-700'>
                          Title *
                        </label>
                        <input
                          type='text'
                          value={newMaintenance.title}
                          onChange={(e) =>
                            setNewMaintenance({
                              ...newMaintenance,
                              title: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                          placeholder='e.g., Elevator not working, Roof leakage, etc.'
                          required
                        />
                      </div>
                      <div className='md:col-span-2'>
                        <label className='block text-sm font-medium text-gray-700'>
                          Description *
                        </label>
                        <textarea
                          value={newMaintenance.description}
                          onChange={(e) =>
                            setNewMaintenance({
                              ...newMaintenance,
                              description: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                          rows={3}
                          placeholder='Describe the issue in detail...'
                          required
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700'>
                          Unit (Optional)
                        </label>
                        <select
                          value={newMaintenance.unitId}
                          onChange={(e) =>
                            setNewMaintenance({
                              ...newMaintenance,
                              unitId: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        >
                          <option value=''>Select Unit (if specific)</option>
                          <option value=''>Building-wide issue</option>
                          {units.map((unit) => (
                            <option key={unit._id} value={unit._id}>
                              {unit.unitNumber} - {unit.type}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700'>
                          Priority
                        </label>
                        <select
                          value={newMaintenance.priority}
                          onChange={(e) =>
                            setNewMaintenance({
                              ...newMaintenance,
                              priority: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        >
                          <option value='low'>Low</option>
                          <option value='medium'>Medium</option>
                          <option value='high'>High</option>
                          <option value='urgent'>Urgent</option>
                        </select>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700'>
                          Estimated Cost (₹)
                        </label>
                        <input
                          type='number'
                          value={newMaintenance.estimatedCost}
                          onChange={(e) =>
                            setNewMaintenance({
                              ...newMaintenance,
                              estimatedCost: parseInt(e.target.value) || 0,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                          min='0'
                          placeholder='Optional'
                        />
                      </div>
                      <div className='md:col-span-2'>
                        <label className='block text-sm font-medium text-gray-700'>
                          Additional Notes (Optional)
                        </label>
                        <textarea
                          value={newMaintenance.managerNotes}
                          onChange={(e) =>
                            setNewMaintenance({
                              ...newMaintenance,
                              managerNotes: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                          rows={2}
                          placeholder='Any additional information for admin...'
                        />
                      </div>
                    </div>
                    <div className='flex space-x-2'>
                      <button
                        type='submit'
                        className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
                      >
                        Submit Request
                      </button>
                      <button
                        type='button'
                        onClick={() => setShowNewMaintenance(false)}
                        className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Edit Maintenance Form */}
            {editingMaintenance && (
              <div className='bg-white shadow rounded-lg'>
                <div className='px-6 py-4 bg-blue-50 border-b'>
                  <h4 className='text-md font-medium mb-4'>
                    Edit Maintenance Request: {editingMaintenance.title}
                  </h4>
                  <form
                    onSubmit={handleUpdateMaintenance}
                    className='space-y-4'
                  >
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700'>
                          Status
                        </label>
                        <select
                          value={editMaintenanceForm.status}
                          onChange={(e) =>
                            setEditMaintenanceForm({
                              ...editMaintenanceForm,
                              status: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        >
                          <option value='pending'>Pending</option>
                          <option value='in-progress'>In Progress</option>
                          <option value='completed'>Completed</option>
                          <option value='cancelled'>Cancelled</option>
                        </select>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700'>
                          Priority
                        </label>
                        <select
                          value={editMaintenanceForm.priority}
                          onChange={(e) =>
                            setEditMaintenanceForm({
                              ...editMaintenanceForm,
                              priority: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        >
                          <option value='low'>Low</option>
                          <option value='medium'>Medium</option>
                          <option value='high'>High</option>
                          <option value='urgent'>Urgent</option>
                        </select>
                      </div>
                      <div className='md:col-span-2'>
                        <label className='block text-sm font-medium text-gray-700'>
                          Remarks
                        </label>
                        <textarea
                          value={editMaintenanceForm.remarks}
                          onChange={(e) =>
                            setEditMaintenanceForm({
                              ...editMaintenanceForm,
                              remarks: e.target.value,
                            })
                          }
                          className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                          rows={3}
                          placeholder='Add any remarks or notes...'
                        />
                      </div>
                    </div>
                    <div className='flex space-x-2'>
                      <button
                        type='submit'
                        className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                      >
                        Update Request
                      </button>
                      <button
                        type='button'
                        onClick={() => setEditingMaintenance(null)}
                        className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Maintenance Requests List */}
            <div className='bg-white shadow rounded-lg'>
              <div className='px-6 py-4 border-b'>
                <h3 className='text-lg font-medium'>
                  All Maintenance Requests
                </h3>
                <p className='text-sm text-gray-500'>
                  Manage maintenance requests
                </p>
              </div>
              <div className='overflow-x-auto'>
                {allMaintenance.length === 0 ? (
                  <div className='px-6 py-8 text-center text-gray-500'>
                    <p>No maintenance requests found.</p>
                  </div>
                ) : (
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-gray-50'>
                      <tr>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Title
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Unit
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Priority
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Status
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Date
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className='bg-white divide-y divide-gray-200'>
                      {allMaintenance.map((request) => (
                        <tr key={request._id}>
                          <td className='px-6 py-4'>
                            <div className='font-medium text-gray-900'>
                              {request.title}
                            </div>
                            <div className='text-sm text-gray-500 truncate max-w-xs'>
                              {request.description}
                            </div>
                          </td>
                          <td className='px-6 py-4 text-gray-500'>
                            {request.unitId?.unitNumber || 'Building-wide'}
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                request.priority === 'urgent'
                                  ? 'bg-red-100 text-red-800'
                                  : request.priority === 'high'
                                  ? 'bg-orange-100 text-orange-800'
                                  : request.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {request.priority.toUpperCase()}
                            </span>
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${getMaintenanceStatusColor(
                                request.status
                              )}`}
                            >
                              {request.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className='px-6 py-4 text-gray-500'>
                            {new Date(request.createdAt).toLocaleDateString()}
                          </td>
                          <td className='px-6 py-4'>
                            <div className='flex space-x-2'>
                              <button
                                onClick={() => handleEditMaintenance(request)}
                                className='text-blue-600 hover:text-blue-900'
                              >
                                Edit
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateMaintenanceStatus(
                                    request._id,
                                    request.status === 'completed'
                                      ? 'pending'
                                      : 'completed'
                                  )
                                }
                                className={`${
                                  request.status === 'completed'
                                    ? 'text-yellow-600 hover:text-yellow-900'
                                    : 'text-green-600 hover:text-green-900'
                                }`}
                              >
                                {request.status === 'completed'
                                  ? 'Re-open'
                                  : 'Complete'}
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteMaintenance(request._id)
                                }
                                className='text-red-600 hover:text-red-900'
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* My Maintenance Requests */}
            <div className='bg-white shadow rounded-lg'>
              <div className='px-6 py-4 border-b'>
                <h3 className='text-lg font-medium'>My Maintenance Requests</h3>
                <p className='text-sm text-gray-500'>
                  Requests submitted by you to admin
                </p>
              </div>
              <div className='overflow-x-auto'>
                {managerMaintenanceRequests.length === 0 ? (
                  <div className='px-6 py-8 text-center text-gray-500'>
                    <p>No maintenance requests submitted yet.</p>
                    <p className='text-sm mt-1'>
                      Use the form above to submit your first request.
                    </p>
                  </div>
                ) : (
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-gray-50'>
                      <tr>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Title
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Unit
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Priority
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Status
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Date
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                          Admin Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className='bg-white divide-y divide-gray-200'>
                      {managerMaintenanceRequests.map((request) => (
                        <tr key={request._id}>
                          <td className='px-6 py-4'>
                            <div className='font-medium text-gray-900'>
                              {request.title}
                            </div>
                            <div className='text-sm text-gray-500 truncate max-w-xs'>
                              {request.description}
                            </div>
                            {request.managerNotes && (
                              <div className='text-sm text-gray-400 mt-1'>
                                <span className='font-medium'>Notes:</span>{' '}
                                {request.managerNotes}
                              </div>
                            )}
                          </td>
                          <td className='px-6 py-4 text-gray-500'>
                            {request.unitId?.unitNumber || 'Building-wide'}
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                request.priority === 'urgent'
                                  ? 'bg-red-100 text-red-800'
                                  : request.priority === 'high'
                                  ? 'bg-orange-100 text-orange-800'
                                  : request.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {request.priority.toUpperCase()}
                            </span>
                            {request.estimatedCost &&
                              request.estimatedCost > 0 && (
                                <div className='text-sm text-gray-500 mt-1'>
                                  ₹{request.estimatedCost.toLocaleString()}
                                </div>
                              )}
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${getMaintenanceStatusColor(
                                request.status
                              )}`}
                            >
                              {request.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className='px-6 py-4 text-gray-500'>
                            {new Date(request.createdAt).toLocaleDateString()}
                          </td>
                          <td className='px-6 py-4'>
                            <span className='text-sm text-gray-500'>
                              {request.requestedBy === 'manager'
                                ? 'Sent to Admin'
                                : 'From Tenant'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
