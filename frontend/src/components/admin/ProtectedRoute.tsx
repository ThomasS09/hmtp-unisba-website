import { ReactNode, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getMe } from '../../services/api'

interface ProtectedRouteProps {
  children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const token = localStorage.getItem('token')
  // Token di localStorage bisa sudah dicabut/daluwarsa; /me yang memutuskan.
  // Interceptor axios mengarahkan ke /admin/login saat 401.
  const [cek, setCek] = useState<'menunggu' | 'ok' | 'gagal'>('menunggu')

  useEffect(() => {
    if (!token) return
    let hidup = true
    getMe()
      .then(({ user }) => {
        // Profil di localStorage ikut disegarkan dari server.
        localStorage.setItem('admin_user', JSON.stringify(user))
        if (hidup) setCek('ok')
      })
      .catch(() => {
        if (hidup) setCek('gagal')
      })
    return () => {
      hidup = false
    }
  }, [token])

  if (!token || cek === 'gagal') {
    return <Navigate to="/admin/login" replace />
  }
  if (cek === 'menunggu') {
    return <div className="min-h-screen bg-[#0d0d0d]" aria-busy="true" />
  }
  return <>{children}</>
}
