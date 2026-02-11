'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<any>(null)
  const [building, setBuilding] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    checkAuth()
    loadBuilding()
  }, [router])

  const checkAuth = () => {
    const userStr = localStorage.getItem('user')
    const token = localStorage.getItem('token')

    if (!token || !userStr) {
      router.push('/')
      return
    }

    const userData = JSON.parse(userStr)

    if (userData.role !== 'manager') {
      router.push('/')
      return
    }

    setUser(userData)
  }

  const loadBuilding = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:5000/manager/building', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setBuilding(data.building)
        }
      }
    } catch (error) {
      console.error('Failed to load building:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-100 overflow-x-hidden'>
      {/* Navigation */}
      <nav className='bg-white shadow'>
        <div className='max-w-full mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between h-16'>
            <div className='flex items-center'>
              <h1 className='text-xl font-bold truncate'>Manager Dashboard</h1>
              {building && (
                <span className='ml-4 text-sm text-gray-600 hidden md:inline truncate max-w-xs'>
                  {building.name} • {building.address}
                </span>
              )}
            </div>

            <div className='flex items-center space-x-4'>
              <span className='text-gray-700 hidden sm:inline truncate max-w-xs'>
                Welcome, {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className='bg-red-500 text-white px-3 py-1 sm:px-4 sm:py-2 rounded hover:bg-red-600 text-sm sm:text-base'
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar and Main Content */}
      <div className='flex flex-col md:flex-row'>
        {/* Sidebar - Hidden on mobile, shown on medium screens and up */}
        <div className='hidden md:block w-full md:w-64 bg-white shadow'>
          <nav className='mt-6'>
            <Link
              href='/manager'
              className={`block py-3 px-6 hover:bg-gray-100 truncate ${
                pathname === '/manager'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700'
              }`}
            >
              Dashboard
            </Link>
          </nav>
        </div>

        <div className='md:hidden bg-white p-4 shadow'>
          <div className='flex space-x-2 overflow-x-auto'>
            <Link
              href='/manager'
              className={`px-4 py-2 rounded whitespace-nowrap text-sm ${
                pathname === '/manager'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              Dashboard
            </Link>
          </div>
        </div>

        {/* Main Content Area */}
        <main className='flex-1 p-4 sm:p-6 overflow-x-auto'>
          <div className='max-w-full'>{children}</div>
        </main>
      </div>
    </div>
  )
}
