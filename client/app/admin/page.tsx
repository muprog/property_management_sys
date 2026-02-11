'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import api from '../lib/api'

interface Manager {
  _id: string
  name: string
  email: string
  isActive: boolean
  createdAt: string
  phone: string
  buildingId?: string
  building?: {
    _id: string
    name: string
    address: string
  }
}

interface MaintenanceRequest {
  _id: string
  title: string
  description: string
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  reportedBy: {
    _id: string
    name: string
    email: string
  }
  createdAt: string
}

interface Building {
  _id: string
  name: string
  address: string
  totalFloors: number
  unitsPerFloor: number
  rentDueDate: number
  totalUnits: number
}

interface Unit {
  _id: string
  unitNumber: string
  floor: number
  type: '1BHK' | '2BHK' | 'Studio'
  rentAmount: number
  status: 'vacant' | 'occupied' | 'under-maintenance'
  buildingId: string
  building?: {
    _id: string
    name: string
  }
}

export default function AdminDashboard() {
  const router = useRouter()
  const [managers, setManagers] = useState<Manager[]>([])
  const [requests, setRequests] = useState<MaintenanceRequest[]>([])
  const [buildings, setBuildings] = useState<Building[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<
    'managers' | 'requests' | 'buildings' | 'units'
  >('managers')

  // New Manager Form
  const [showNewManager, setShowNewManager] = useState(false)
  const [newManager, setNewManager] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  })

  // New Building Form
  const [showNewBuilding, setShowNewBuilding] = useState(false)
  const [newBuilding, setNewBuilding] = useState({
    name: '',
    address: '',
    totalFloors: 3,
    unitsPerFloor: 4,
    rentDueDate: 5,
  })

  // New Unit Form
  const [showNewUnit, setShowNewUnit] = useState(false)
  const [newUnit, setNewUnit] = useState({
    unitNumber: '',
    floor: 0,
    type: '1BHK' as '1BHK' | '2BHK' | 'Studio',
    rentAmount: 0,
    buildingId: '',
  })

  // Building Assignment
  const [assignBuilding, setAssignBuilding] = useState<string | null>(null)
  const [selectedBuildingId, setSelectedBuildingId] = useState('')

  const [newPassword, setNewPassword] = useState('')
  const [showChangePassword, setShowChangePassword] = useState<string | null>(
    null
  )

  useEffect(() => {
    checkAuth()
    loadData()
  }, [])

  const checkAuth = () => {
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      router.push('/')
      return
    }

    const user = JSON.parse(userStr)
    if (user.role !== 'admin') {
      router.push('/manager')
    }
  }

  const loadData = async () => {
    try {
      setLoading(true)

      // Load managers
      const managersRes = await api.get('/admin/managers')
      if (managersRes.data.success) {
        setManagers(managersRes.data.managers)
      }

      // Load maintenance requests
      const requestsRes = await api.get('/admin/maintenance-requests')
      if (requestsRes.data.success) {
        setRequests(requestsRes.data.requests)
      }

      // Load buildings
      const buildingsRes = await api.get('/admin/buildings')
      if (buildingsRes.data.success) {
        setBuildings(buildingsRes.data.buildings)
      }

      // Load units with building info
      const unitsRes = await api.get('/admin/units')
      if (unitsRes.data.success) {
        // Get units and match building names
        const unitsData = unitsRes.data.units.map((unit: Unit) => {
          const building = buildingsRes.data.buildings.find(
            (b: Building) => b._id === unit.buildingId
          )
          return {
            ...unit,
            building: building
              ? { _id: building._id, name: building.name }
              : undefined,
          }
        })
        setUnits(unitsData)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Create New Manager
  const handleCreateManager = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await api.post('/admin/managers', newManager)
      if (response.data.success) {
        alert('Manager created successfully!')
        setManagers([...managers, response.data.manager])
        setShowNewManager(false)
        setNewManager({ name: '', email: '', password: '', phone: '' })
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create manager')
    }
  }

  // Create New Building
  const handleCreateBuilding = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await api.post('/admin/buildings', newBuilding)
      if (response.data.success) {
        alert('Building created successfully!')
        setBuildings([...buildings, response.data.building])
        setShowNewBuilding(false)
        setNewBuilding({
          name: '',
          address: '',
          totalFloors: 3,
          unitsPerFloor: 4,
          rentDueDate: 5,
        })
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create building')
    }
  }

  // Create New Unit
  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await api.post('/admin/units', newUnit)
      if (response.data.success) {
        alert('Unit created successfully!')
        // Find building name for the new unit
        const building = buildings.find((b) => b._id === newUnit.buildingId)
        const unitWithBuilding = {
          ...response.data.unit,
          building: building
            ? { _id: building._id, name: building.name }
            : undefined,
        }
        setUnits([...units, unitWithBuilding])
        setShowNewUnit(false)
        setNewUnit({
          unitNumber: '',
          floor: 0,
          type: '1BHK',
          rentAmount: 0,
          buildingId: '',
        })
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create unit')
    }
  }

  const handleToggleStatus = async (managerId: string) => {
    try {
      const response = await api.patch(
        `/admin/managers/${managerId}/toggle-status`
      )
      if (response.data.success) {
        setManagers((prev) =>
          prev.map((manager) =>
            manager._id === managerId
              ? { ...manager, isActive: !manager.isActive }
              : manager
          )
        )
      }
    } catch (error) {
      console.error('Failed to toggle status:', error)
    }
  }

  const handleChangePassword = async (managerId: string) => {
    if (!newPassword || newPassword.length < 6) {
      alert('Password must be at least 6 characters')
      return
    }

    try {
      const response = await api.patch(
        `/admin/managers/${managerId}/change-password`,
        {
          newPassword,
        }
      )

      if (response.data.success) {
        alert('Password changed successfully')
        setShowChangePassword(null)
        setNewPassword('')
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to change password')
    }
  }

  // Assign Building to Manager
  const handleAssignBuilding = async (managerId: string) => {
    try {
      const response = await api.patch(
        `/admin/managers/${managerId}/assign-building`,
        {
          buildingId: selectedBuildingId || null,
        }
      )

      if (response.data.success) {
        alert(response.data.message)
        // Update local state
        setManagers((prev) =>
          prev.map((manager) =>
            manager._id === managerId
              ? {
                  ...manager,
                  buildingId: selectedBuildingId || undefined,
                  building: buildings.find((b) => b._id === selectedBuildingId),
                }
              : manager
          )
        )
        setAssignBuilding(null)
        setSelectedBuildingId('')
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to assign building')
    }
  }

  const handleUpdateRequestStatus = async (
    requestId: string,
    status: string
  ) => {
    try {
      const response = await api.patch(
        `/admin/maintenance-requests/${requestId}/status`,
        {
          status,
        }
      )

      if (response.data.success) {
        setRequests((prev) =>
          prev.map((request) =>
            request._id === requestId
              ? { ...request, status: status as any }
              : request
          )
        )
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  // Helper function to get building name
  const getBuildingName = (unit: Unit) => {
    if (unit.building) {
      return unit.building.name
    }
    // Fallback: find building in buildings list
    const building = buildings.find((b) => b._id === unit.buildingId)
    return building ? building.name : 'Unknown Building'
  }

  if (loading) {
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
                onClick={() => setActiveTab('managers')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'managers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Managers ({managers.length})
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'requests'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Maintenance ({requests.length})
              </button>
              <button
                onClick={() => setActiveTab('buildings')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'buildings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Buildings ({buildings.length})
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
            </nav>
          </div>
        </div>

        {/* Managers Tab */}
        {activeTab === 'managers' && (
          <div className='bg-white shadow rounded-lg'>
            <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
              <div>
                <h3 className='text-lg font-medium leading-6 text-gray-900'>
                  Manager Management
                </h3>
                <p className='mt-1 text-sm text-gray-500'>
                  Create and manage building managers
                </p>
              </div>
              <button
                onClick={() => setShowNewManager(true)}
                className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
              >
                + Add Manager
              </button>
            </div>

            {/* New Manager Form */}
            {showNewManager && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <h4 className='text-md font-medium mb-4'>Create New Manager</h4>
                <form onSubmit={handleCreateManager} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Name
                      </label>
                      <input
                        type='text'
                        value={newManager.name}
                        onChange={(e) =>
                          setNewManager({ ...newManager, name: e.target.value })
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
                        value={newManager.email}
                        onChange={(e) =>
                          setNewManager({
                            ...newManager,
                            email: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Password
                      </label>
                      <input
                        type='password'
                        value={newManager.password}
                        onChange={(e) =>
                          setNewManager({
                            ...newManager,
                            password: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                        minLength={6}
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Phone
                      </label>
                      <input
                        type='tel'
                        value={newManager.phone}
                        onChange={(e) =>
                          setNewManager({
                            ...newManager,
                            phone: e.target.value,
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
                      Create Manager
                    </button>
                    <button
                      type='button'
                      onClick={() => setShowNewManager(false)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Managers List */}
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Name
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Email
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Phone
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Building
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Status
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Joined
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {managers.map((manager) => (
                    <tr key={manager._id}>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='font-medium text-gray-900'>
                          {manager.name}
                        </div>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-gray-500'>
                        {manager.email}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-gray-500'>
                        {manager.phone || '-'}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-gray-500'>
                        {manager.building
                          ? manager.building.name
                          : manager.buildingId
                          ? 'Unknown Building'
                          : 'Not Assigned'}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            manager.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {manager.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-gray-500'>
                        {new Date(manager.createdAt).toLocaleDateString()}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2'>
                        <button
                          onClick={() => handleToggleStatus(manager._id)}
                          className={`px-3 py-1 rounded ${
                            manager.isActive
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {manager.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() =>
                            setShowChangePassword(
                              showChangePassword === manager._id
                                ? null
                                : manager._id
                            )
                          }
                          className='px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200'
                        >
                          Change Password
                        </button>
                        <button
                          onClick={() =>
                            setAssignBuilding(
                              assignBuilding === manager._id
                                ? null
                                : manager._id
                            )
                          }
                          className='px-3 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200'
                        >
                          {manager.buildingId
                            ? 'Change Building'
                            : 'Assign Building'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Building Assignment Form */}
            {assignBuilding && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <div className='max-w-md'>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Assign Building to{' '}
                    {managers.find((m) => m._id === assignBuilding)?.name}
                  </label>
                  <div className='flex space-x-2'>
                    <select
                      value={selectedBuildingId}
                      onChange={(e) => setSelectedBuildingId(e.target.value)}
                      className='flex-1 px-3 py-2 border border-gray-300 rounded'
                    >
                      <option value=''>
                        Select Building (Empty to unassign)
                      </option>
                      {buildings.map((building) => (
                        <option key={building._id} value={building._id}>
                          {building.name} - {building.address}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleAssignBuilding(assignBuilding)}
                      className='px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600'
                    >
                      {selectedBuildingId ? 'Assign' : 'Unassign'}
                    </button>
                    <button
                      onClick={() => {
                        setAssignBuilding(null)
                        setSelectedBuildingId('')
                      }}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                  <p className='mt-1 text-sm text-gray-500'>
                    Select a building to assign or leave empty to unassign
                  </p>
                </div>
              </div>
            )}

            {/* Change Password Form */}
            {showChangePassword && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <div className='max-w-md'>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    New Password for{' '}
                    {managers.find((m) => m._id === showChangePassword)?.name}
                  </label>
                  <div className='flex space-x-2'>
                    <input
                      type='password'
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder='Enter new password'
                      className='flex-1 px-3 py-2 border border-gray-300 rounded'
                    />
                    <button
                      onClick={() => handleChangePassword(showChangePassword)}
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Update
                    </button>
                    <button
                      onClick={() => {
                        setShowChangePassword(null)
                        setNewPassword('')
                      }}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                  <p className='mt-1 text-sm text-gray-500'>
                    Password must be at least 6 characters
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Buildings Tab */}
        {activeTab === 'buildings' && (
          <div className='bg-white shadow rounded-lg'>
            <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
              <div>
                <h3 className='text-lg font-medium leading-6 text-gray-900'>
                  Building Configuration
                </h3>
                <p className='mt-1 text-sm text-gray-500'>
                  Manage building details and configuration
                </p>
              </div>
              <button
                onClick={() => setShowNewBuilding(true)}
                className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
              >
                + Add Building
              </button>
            </div>

            {/* New Building Form */}
            {showNewBuilding && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <h4 className='text-md font-medium mb-4'>
                  Create New Building
                </h4>
                <form onSubmit={handleCreateBuilding} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Building Name
                      </label>
                      <input
                        type='text'
                        value={newBuilding.name}
                        onChange={(e) =>
                          setNewBuilding({
                            ...newBuilding,
                            name: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        placeholder='e.g., Sunshine Apartments'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Address
                      </label>
                      <input
                        type='text'
                        value={newBuilding.address}
                        onChange={(e) =>
                          setNewBuilding({
                            ...newBuilding,
                            address: e.target.value,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        placeholder='Full address'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Total Floors
                      </label>
                      <input
                        type='number'
                        value={newBuilding.totalFloors}
                        onChange={(e) =>
                          setNewBuilding({
                            ...newBuilding,
                            totalFloors: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='1'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Units per Floor
                      </label>
                      <input
                        type='number'
                        value={newBuilding.unitsPerFloor}
                        onChange={(e) =>
                          setNewBuilding({
                            ...newBuilding,
                            unitsPerFloor: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='1'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Rent Due Date
                      </label>
                      <input
                        type='number'
                        value={newBuilding.rentDueDate}
                        onChange={(e) =>
                          setNewBuilding({
                            ...newBuilding,
                            rentDueDate: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='1'
                        max='31'
                        required
                      />
                      <p className='mt-1 text-sm text-gray-500'>
                        Day of month (1-31)
                      </p>
                    </div>
                  </div>
                  <div className='flex space-x-2'>
                    <button
                      type='submit'
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Create Building
                    </button>
                    <button
                      type='button'
                      onClick={() => setShowNewBuilding(false)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Buildings List */}
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Building Name
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Address
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Floors
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Units/Floor
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Total Units
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Due Date
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {buildings.map((building) => (
                    <tr key={building._id}>
                      <td className='px-6 py-4'>
                        <div className='font-medium text-gray-900'>
                          {building.name}
                        </div>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {building.address}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {building.totalFloors}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {building.unitsPerFloor}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {building.totalFloors * building.unitsPerFloor}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {building.rentDueDate}th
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
            <div className='px-4 py-5 sm:px-6 flex justify-between items-center'>
              <div>
                <h3 className='text-lg font-medium leading-6 text-gray-900'>
                  Unit Management
                </h3>
                <p className='mt-1 text-sm text-gray-500'>
                  Manage building units and rent amounts
                </p>
              </div>
              <button
                onClick={() => setShowNewUnit(true)}
                className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600'
              >
                + Add Unit
              </button>
            </div>

            {/* New Unit Form */}
            {showNewUnit && (
              <div className='px-6 py-4 bg-gray-50 border-t'>
                <h4 className='text-md font-medium mb-4'>Create New Unit</h4>
                <form onSubmit={handleCreateUnit} className='space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Unit Number
                      </label>
                      <input
                        type='text'
                        value={newUnit.unitNumber}
                        onChange={(e) =>
                          setNewUnit({ ...newUnit, unitNumber: e.target.value })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        placeholder='e.g., G01, 101, 201'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Floor
                      </label>
                      <input
                        type='number'
                        value={newUnit.floor}
                        onChange={(e) =>
                          setNewUnit({
                            ...newUnit,
                            floor: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='0'
                        placeholder='0 for Ground floor'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Unit Type
                      </label>
                      <select
                        value={newUnit.type}
                        onChange={(e) =>
                          setNewUnit({
                            ...newUnit,
                            type: e.target.value as any,
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      >
                        <option value='1BHK'>1 BHK</option>
                        <option value='2BHK'>2 BHK</option>
                        <option value='Studio'>Studio</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Monthly Rent
                      </label>
                      <input
                        type='number'
                        value={newUnit.rentAmount}
                        onChange={(e) =>
                          setNewUnit({
                            ...newUnit,
                            rentAmount: parseInt(e.target.value),
                          })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        min='0'
                        required
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700'>
                        Building
                      </label>
                      <select
                        value={newUnit.buildingId}
                        onChange={(e) =>
                          setNewUnit({ ...newUnit, buildingId: e.target.value })
                        }
                        className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded'
                        required
                      >
                        <option value=''>Select Building</option>
                        {buildings.map((building) => (
                          <option key={building._id} value={building._id}>
                            {building.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className='flex space-x-2'>
                    <button
                      type='submit'
                      className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                    >
                      Create Unit
                    </button>
                    <button
                      type='button'
                      onClick={() => setShowNewUnit(false)}
                      className='px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Units List */}
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Unit Number
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Floor
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Type
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Building
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Rent Amount
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {units.map((unit) => (
                    <tr key={unit._id}>
                      <td className='px-6 py-4'>
                        <div className='font-medium text-gray-900'>
                          {unit.unitNumber}
                        </div>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {unit.floor === 0 ? 'Ground' : `${unit.floor}`}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>{unit.type}</td>
                      <td className='px-6 py-4 text-gray-500'>
                        {getBuildingName(unit)}
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        ₹{unit.rentAmount.toLocaleString()}
                      </td>
                      <td className='px-6 py-4'>
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            unit.status === 'occupied'
                              ? 'bg-green-100 text-green-800'
                              : unit.status === 'under-maintenance'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {unit.status.replace('-', ' ').toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === 'requests' && (
          <div className='bg-white shadow rounded-lg'>
            <div className='px-4 py-5 sm:px-6'>
              <h3 className='text-lg font-medium leading-6 text-gray-900'>
                Maintenance Requests
              </h3>
              <p className='mt-1 text-sm text-gray-500'>
                View and manage maintenance requests
              </p>
            </div>

            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Title
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Description
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Reported By
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Status
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Date
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white divide-y divide-gray-200'>
                  {requests.map((request) => (
                    <tr key={request._id}>
                      <td className='px-6 py-4'>
                        <div className='font-medium text-gray-900'>
                          {request.title}
                        </div>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {request.description}
                      </td>
                      <td className='px-6 py-4'>
                        <div className='text-gray-900'>
                          {request.reportedBy.name}
                        </div>
                        <div className='text-gray-500 text-sm'>
                          {request.reportedBy.email}
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            request.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : request.status === 'in-progress'
                              ? 'bg-blue-100 text-blue-800'
                              : request.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {request.status.replace('-', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className='px-6 py-4 text-gray-500'>
                        {new Date(request.createdAt).toLocaleDateString()}
                      </td>
                      <td className='px-6 py-4'>
                        <select
                          value={request.status}
                          onChange={(e) =>
                            handleUpdateRequestStatus(
                              request._id,
                              e.target.value
                            )
                          }
                          className='px-2 py-1 border border-gray-300 rounded text-sm'
                        >
                          <option value='pending'>Pending</option>
                          <option value='in-progress'>In Progress</option>
                          <option value='completed'>Completed</option>
                          <option value='cancelled'>Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
