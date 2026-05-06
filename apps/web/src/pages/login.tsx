import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LogIn, UserPlus, AlertCircle, Loader2, Github } from 'lucide-react'

import { useAuth } from '@/state/auth'
import { ApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export function LoginPage() {
  const navigate = useNavigate()
  const { login, register, isAuthenticated } = useAuth()

  const [mode, setMode] = React.useState<'login' | 'register'>('login')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [name, setName] = React.useState('')
  const [error, setError] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) navigate('/learn', { replace: true })
  }, [isAuthenticated, navigate])

  // Check for OAuth errors in URL
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const oauthError = params.get('error')
    
    if (oauthError === 'oauth_failed') {
      setError('GitHub authentication failed. Please try again.')
    } else if (oauthError === 'no_email') {
      setError('No verified email found in your GitHub account.')
    }
  }, [])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        if (!name.trim()) {
          setError('Name is required')
          setLoading(false)
          return
        }
        await register(email, password, name)
      }
      navigate('/learn', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGithubLogin = () => {
    window.location.href = `${API_URL}/api/auth/github`
  }

  const toggleMode = () => {
    setMode(m => (m === 'login' ? 'register' : 'login'))
    setError('')
  }

  return (
    <main className="min-h-[calc(100vh-56px)] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <Card className="border-border/60 bg-card/80 backdrop-blur">
          <CardHeader className="pb-4 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15">
              {mode === 'login' ? (
                <LogIn className="h-6 w-6 text-primary" />
              ) : (
                <UserPlus className="h-6 w-6 text-primary" />
              )}
            </div>
            <CardTitle className="text-xl">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </CardTitle>
            <p className="text-sm text-muted mt-1">
              {mode === 'login'
                ? 'Sign in to continue your learning journey'
                : 'Join LevelUpEducation and start practicing'}
            </p>
          </CardHeader>
          <CardContent>
            {/* GitHub OAuth Button */}
            <Button
              type="button"
              variant="outline"
              className="w-full mb-4"
              onClick={handleGithubLogin}
            >
              <Github className="mr-2 h-4 w-4" />
              Continue with GitHub
            </Button>

            <div className="relative mb-4">
              <Separator />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted">
                or
              </span>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <AnimatePresence mode="wait">
                {mode === 'register' && (
                  <motion.div
                    key="name"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="space-y-1.5 pb-1">
                      <label htmlFor="name" className="text-xs font-medium text-muted">
                        Full Name
                      </label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-medium text-muted">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-xs font-medium text-muted">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder={mode === 'register' ? 'Min 6 characters' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={mode === 'register' ? 6 : undefined}
                />
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
                >
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}

              <Button
                type="submit"
                variant="premium"
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                  </>
                ) : (
                  mode === 'login' ? 'Sign In' : 'Create Account'
                )}
              </Button>
            </form>

            <div className="mt-5 text-center text-sm text-muted">
              {mode === 'login' ? (
                <>
                  Don't have an account?{' '}
                  <button onClick={toggleMode} className="text-primary hover:underline font-medium">
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button onClick={toggleMode} className="text-primary hover:underline font-medium">
                    Sign in
                  </button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Demo credentials hint */}
        <div className="mt-4 rounded-xl border border-border/40 bg-card/40 p-3 text-center text-xs text-muted">
          <span className="font-medium text-text/60">Demo accounts:</span>{' '}
          admin@studyy.com / admin123 or student@studyy.com / student123
        </div>
      </motion.div>
    </main>
  )
}
