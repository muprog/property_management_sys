// 'use client'

// import { useState, useRef } from 'react'
// import api from './lib/api'

// export default function Home() {
//   const [isLogin, setIsLogin] = useState(true)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState('')
//   const formRef = useRef<HTMLFormElement>(null)

//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault()
//     setLoading(true)
//     setError('')
//     setSuccess('')

//     const formData = new FormData(e.currentTarget)
//     const data = Object.fromEntries(formData)

//     try {
//       if (isLogin) {
//         // LOGIN - redirect to dashboard
//         const response = await api.post('/login', {
//           username: data.username,
//           password: data.password,
//         })

//         if (response.data.success) {
//           setSuccess('Login successful!')

//           // Save token and user
//           localStorage.setItem('token', response.data.token)
//           localStorage.setItem('user', JSON.stringify(response.data.user))

//           // Redirect to dashboard after 1 second
//           setTimeout(() => {
//             if (response.data.user.role === 'admin') {
//               window.location.href = '/admin'
//             } else {
//               window.location.href = '/manager'
//             }
//           }, 1000)
//         }
//       } else {
//         // REGISTER - just show success and switch to login
//         const response = await api.post('/register', {
//           name: data.name,
//           username: data.username,
//           password: data.password,
//           role: data.role,
//         })

//         if (response.data.success) {
//           setSuccess('Registration successful! Please login.')

//           // Clear the form immediately
//           if (formRef.current) {
//             formRef.current.reset()
//           }

//           // Switch to login after 2 seconds
//           setTimeout(() => {
//             setIsLogin(true)
//             setSuccess('')
//           }, 2000)
//         }
//       }
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Something went wrong')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className='min-h-screen flex items-center justify-center bg-gray-100'>
//       <div className='bg-white p-8 rounded-lg shadow-md w-96'>
//         <h2 className='text-2xl font-bold mb-6 text-center'>
//           {isLogin ? 'Login' : 'Register'}
//         </h2>

//         {error && (
//           <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4'>
//             {error}
//           </div>
//         )}

//         {success && (
//           <div className='bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4'>
//             {success}
//           </div>
//         )}

//         <form ref={formRef} onSubmit={handleSubmit}>
//           {!isLogin && (
//             <>
//               <div className='mb-4'>
//                 <label className='block text-gray-700 text-sm font-bold mb-2'>
//                   Full Name
//                 </label>
//                 <input
//                   name='name'
//                   type='text'
//                   className='w-full px-3 py-2 border border-gray-300 rounded'
//                   required={!isLogin}
//                 />
//               </div>

//               <div className='mb-4'>
//                 <label className='block text-gray-700 text-sm font-bold mb-2'>
//                   Role
//                 </label>
//                 <select
//                   name='role'
//                   className='w-full px-3 py-2 border border-gray-300 rounded'
//                   required={!isLogin}
//                 >
//                   <option value=''>Select Role</option>
//                   <option value='admin'>Admin</option>
//                   <option value='manager'>Manager</option>
//                 </select>
//               </div>
//             </>
//           )}

//           <div className='mb-4'>
//             <label className='block text-gray-700 text-sm font-bold mb-2'>
//               Username
//             </label>
//             <input
//               name='username'
//               type='text'
//               className='w-full px-3 py-2 border border-gray-300 rounded'
//               required
//             />
//           </div>

//           <div className='mb-6'>
//             <label className='block text-gray-700 text-sm font-bold mb-2'>
//               Password
//             </label>
//             <input
//               name='password'
//               type='password'
//               className='w-full px-3 py-2 border border-gray-300 rounded'
//               required
//             />
//           </div>

//           <button
//             type='submit'
//             disabled={loading}
//             className='w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50'
//           >
//             {loading ? 'Processing...' : isLogin ? 'Login' : 'Register'}
//           </button>
//         </form>

//         <div className='mt-4 text-center'>
//           <button
//             onClick={() => {
//               setIsLogin(!isLogin)
//               setError('')
//               setSuccess('')
//               // Clear form when switching
//               if (formRef.current) {
//                 formRef.current.reset()
//               }
//             }}
//             className='text-blue-500 hover:text-blue-700'
//           >
//             {isLogin ? 'No account? Register' : 'Have account? Login'}
//           </button>
//         </div>
//       </div>
//     </div>
//   )
// }

// app/page.tsx - LOGIN ONLY
'use client'

import { useState, useRef } from 'react'
import api from './lib/api'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  // Email validation function
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = Object.fromEntries(formData)
    const email = data.email as string
    const password = data.password as string

    // Validate email format
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    try {
      // Login request
      const response = await api.post('/login', {
        username: email.toLowerCase(), // Using email as username
        password: password,
      })

      if (response.data.success) {
        // Save token and user
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(response.data.user))

        // Redirect based on role
        if (response.data.user.role === 'admin') {
          window.location.href = '/admin'
        } else {
          window.location.href = '/manager'
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <div className='bg-white p-8 rounded-lg shadow-md w-96'>
        <h2 className='text-2xl font-bold mb-6 text-center'>
          Admin/Manager Login
        </h2>

        {error && (
          <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4'>
            {error}
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit}>
          <div className='mb-4'>
            <label className='block text-gray-700 text-sm font-bold mb-2'>
              Email
            </label>
            <input
              name='email'
              type='email'
              placeholder='you@example.com'
              className='w-full px-3 py-2 border border-gray-300 rounded'
              required
            />
          </div>

          <div className='mb-6'>
            <label className='block text-gray-700 text-sm font-bold mb-2'>
              Password
            </label>
            <input
              name='password'
              type='password'
              className='w-full px-3 py-2 border border-gray-300 rounded'
              required
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50'
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className='mt-4 text-center text-gray-500 text-sm'>
          <p>Contact admin to create an account</p>
        </div>
      </div>
    </div>
  )
}
