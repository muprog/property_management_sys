'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import api from '../../../lib/api'

interface Unit {
  _id: string
  unitNumber: string
  floor: number
  type: string
  rentAmount: number
}

export default function AddTenantPage() {
  const router = useRouter()
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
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

  useEffect(() => {
    checkAuth()
    loadAvailableUnits()
  }, [])

  const checkAuth = () => {
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      router.push('/')
      return
    }

    const user = JSON.parse(userStr)
    if (user.role !== 'manager') {
      router.push('/')
    }
  }

  const loadAvailableUnits = async () => {
    try {
      const response = await api.get('/manager/units/available')
      if (response.data.success) {
        setUnits(response.data.units)
      }
    } catch (error) {
      console.error('Failed to load units:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Create FormData for file upload
      const formDataToSend = new FormData()
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '' && value !== null) {
          formDataToSend.append(key, value.toString())
        }
      })

      const response = await api.post('/manager/tenants', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      if (response.data.success) {
        alert('Tenant added successfully!')
        router.push('/manager/tenants')
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to add tenant')
    } finally {
      setLoading(false)
    }
  }

  const handleUnitChange = (unitId: string) => {
    const selectedUnit = units.find((unit) => unit._id === unitId)
    setFormData({
      ...formData,
      unitId,
      rentAmount: selectedUnit?.rentAmount || 0,
    })
  }

  return (
    <div className='max-w-4xl mx-auto'>
      <div className='bg-white shadow rounded-lg'>
        <div className='px-6 py-4 border-b'>
          <h2 className='text-2xl font-bold'>Add New Tenant</h2>
          <p className='text-gray-600'>
            Fill in tenant details and assign a unit
          </p>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-6'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            {/* Personal Information */}
            <div className='space-y-4'>
              <h3 className='text-lg font-medium'>Personal Information</h3>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Full Name *
                </label>
                <input
                  type='text'
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Contact Number *
                </label>
                <input
                  type='tel'
                  value={formData.contact}
                  onChange={(e) =>
                    setFormData({ ...formData, contact: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Emergency Contact
                </label>
                <input
                  type='tel'
                  value={formData.emergencyContact}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContact: e.target.value,
                    })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                />
              </div>
            </div>

            {/* ID & Occupation */}
            <div className='space-y-4'>
              <h3 className='text-lg font-medium'>ID & Occupation</h3>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  ID Type
                </label>
                <select
                  value={formData.idProofType}
                  onChange={(e) =>
                    setFormData({ ...formData, idProofType: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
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
                  value={formData.idProofNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, idProofNumber: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Occupation
                </label>
                <input
                  type='text'
                  value={formData.occupation}
                  onChange={(e) =>
                    setFormData({ ...formData, occupation: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                  placeholder='e.g., Software Engineer'
                />
              </div>
            </div>
          </div>

          {/* Unit Assignment */}
          <div className='border-t pt-6'>
            <h3 className='text-lg font-medium mb-4'>Unit Assignment</h3>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Select Unit *
                </label>
                <select
                  value={formData.unitId}
                  onChange={(e) => handleUnitChange(e.target.value)}
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                  required
                >
                  <option value=''>Choose a unit</option>
                  {units.map((unit) => (
                    <option key={unit._id} value={unit._id}>
                      {unit.unitNumber} - Floor {unit.floor} - {unit.type} - ₹
                      {unit.rentAmount}/month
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
                  value={formData.rentAmount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      rentAmount: parseInt(e.target.value),
                    })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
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
                  value={formData.leaseStart}
                  onChange={(e) =>
                    setFormData({ ...formData, leaseStart: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Lease End Date (Optional)
                </label>
                <input
                  type='date'
                  value={formData.leaseEnd}
                  onChange={(e) =>
                    setFormData({ ...formData, leaseEnd: e.target.value })
                  }
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                />
              </div>
            </div>
          </div>

          {/* Agreement Upload */}
          <div className='border-t pt-6'>
            <h3 className='text-lg font-medium mb-4'>Agreement Document</h3>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Upload Agreement (Optional)
              </label>
              <input
                type='file'
                className='mt-1 block w-full'
                accept='.pdf,.doc,.docx,.jpg,.jpeg,.png'
              />
              <p className='mt-1 text-sm text-gray-500'>
                PDF, DOC, or Image files only
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div className='flex justify-end space-x-3 border-t pt-6'>
            <button
              type='button'
              onClick={() => router.back()}
              className='px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              className='px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50'
            >
              {loading ? 'Adding Tenant...' : 'Add Tenant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
