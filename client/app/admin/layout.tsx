'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is admin and logged in
    const userStr = localStorage.getItem('user')
    const token = localStorage.getItem('token')

    if (!token || !userStr) {
      router.push('/')
      return
    }

    const userData = JSON.parse(userStr)

    if (userData.role !== 'admin') {
      router.push('/')
      return
    }

    setUser(userData)
    setLoading(false)
  }, [router])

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
      {' '}
      {/* Add overflow-x-hidden here */}
      {/* Navigation */}
      <nav className='bg-white shadow'>
        <div className='max-w-full mx-auto px-4 sm:px-6 lg:px-8'>
          {' '}
          {/* Changed to max-w-full */}
          <div className='flex justify-between h-16'>
            <div className='flex items-center'>
              <h1 className='text-xl font-bold truncate'>
                Building Management System
              </h1>{' '}
              {/* Added truncate */}
            </div>

            <div className='flex items-center space-x-4'>
              <span className='text-gray-700 hidden sm:inline'>
                Welcome, {user?.name}
              </span>{' '}
              {/* Hide on small screens */}
              <button
                onClick={handleLogout}
                className='bg-red-500 text-white px-3 py-1 sm:px-4 sm:py-2 rounded hover:bg-red-600 text-sm sm:text-base' // Responsive padding
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      {/* Sidebar and Main Content */}
      <div className='flex flex-col md:flex-row'>
        {' '}
        {/* Changed to flex-col on mobile */}
        {/* Sidebar - Hidden on mobile, shown on medium screens and up */}
        <div className='hidden md:block w-full md:w-64 bg-white shadow md:h-[calc(100vh-4rem)]'>
          <nav className='mt-6'>
            <Link
              href='/admin'
              className='block py-3 px-6 text-gray-700 hover:bg-gray-100 truncate'
            >
              Dashboard
            </Link>
            {/* Mobile menu button could be added here */}
          </nav>
        </div>
        {/* Mobile Sidebar Toggle */}
        <div className='md:hidden bg-white p-4 shadow'>
          <div className='flex space-x-4 overflow-x-auto'>
            <Link
              href='/admin'
              className='px-4 py-2 bg-gray-100 rounded text-gray-700 whitespace-nowrap'
            >
              Dashboard
            </Link>
            {/* Add more mobile tabs if needed */}
          </div>
        </div>
        <main className='flex-1 p-4 sm:p-6 overflow-x-auto'>
          {' '}
          <div className='max-w-full'> {children}</div>
        </main>
      </div>
    </div>
  )
}
