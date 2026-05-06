import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/state/auth'

export function AuthCallbackPage() {
  const navigate = useNavigate()
  const { setTokens } = useAuth()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const accessToken = params.get('accessToken')
    const refreshToken = params.get('refreshToken')

    if (accessToken && refreshToken) {
      // Store tokens
      setTokens({ accessToken, refreshToken })
      
      // Redirect to learn page
      navigate('/learn', { replace: true })
    } else {
      // No tokens, redirect to login with error
      navigate('/login?error=oauth_failed', { replace: true })
    }
  }, [navigate, setTokens])

  return (
    <main className="min-h-[calc(100vh-56px)] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted">Completing sign in...</p>
      </div>
    </main>
  )
}
