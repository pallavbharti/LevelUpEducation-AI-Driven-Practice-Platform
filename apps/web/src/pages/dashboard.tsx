import * as React from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Loader2 } from 'lucide-react'

import { useAuth } from '@/state/auth'
import { progress as progressApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

function formatDayLabel(iso: string) {
  return iso.slice(5)
}

type ProgressData = {
  totalTopics: number
  totalAttempted: number
  totalCorrect: number
  accuracy: number
  xp: number
  level: number
  xpIntoLevel: number
  subjectBreakdown: Record<string, { attempted: number; correct: number }>
}

export function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [progressData, setProgressData] = React.useState<ProgressData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Fetch real progress data from backend
  React.useEffect(() => {
    if (authLoading) return
    
    if (!isAuthenticated) {
      setError('Please login to view your dashboard')
      setLoading(false)
      return
    }

    const fetchProgress = async () => {
      try {
        setLoading(true)
        const data = await progressApi.getAll()
        
        // Calculate stats from backend data
        const totalCorrect = data.summary.totalCorrect
        const xp = totalCorrect * 10 // 10 XP per correct answer
        const level = Math.floor(xp / 100) + 1
        const xpIntoLevel = xp % 100
        
        // Calculate subject breakdown
        const subjectBreakdown: Record<string, { attempted: number; correct: number }> = {}
        data.progress.forEach((p) => {
          const subject = p.topic?.module?.subject || 'Other'
          if (!subjectBreakdown[subject]) {
            subjectBreakdown[subject] = { attempted: 0, correct: 0 }
          }
          subjectBreakdown[subject].attempted += p.questionsAttempted
          subjectBreakdown[subject].correct += p.questionsCorrect
        })
        
        setProgressData({
          ...data.summary,
          xp,
          level,
          xpIntoLevel,
          subjectBreakdown,
        })
        setError(null)
      } catch (err) {
        console.error('Failed to fetch progress:', err)
        setError('Failed to load progress data')
      } finally {
        setLoading(false)
      }
    }

    fetchProgress()
  }, [isAuthenticated, authLoading])

  // Generate chart data (mock for now since we don't track daily XP in backend yet)
  const chartData = React.useMemo(() => {
    if (!progressData) return []
    
    // Generate last 14 days with current XP distributed
    const days = []
    const today = new Date()
    const xpPerDay = Math.floor(progressData.xp / 14) || 0
    
    for (let i = 13; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dayLabel = formatDayLabel(date.toISOString())
      
      // Simulate gradual XP growth
      const dayXp = i === 0 ? progressData.xp : Math.floor((progressData.xp / 14) * (14 - i))
      days.push({ day: dayLabel, xp: dayXp })
    }
    
    return days
  }, [progressData])

  // Loading state
  if (authLoading || loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted">Loading your progress...</p>
        </div>
      </main>
    )
  }

  // Error state
  if (error) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <p className="text-red-400">{error}</p>
          {!isAuthenticated && (
            <a href="/login" className="mt-3 inline-block text-sm text-primary hover:underline">
              Go to Login
            </a>
          )}
        </div>
      </main>
    )
  }

  // No data state
  if (!progressData || progressData.totalCorrect === 0) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="mb-5">
          <div className="text-xs text-muted">Dashboard</div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">Progress overview</h1>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted mb-3">No progress yet!</p>
            <p className="text-sm text-muted mb-6">Start solving problems to see your stats here.</p>
            <a 
              href="/learn" 
              className="inline-block rounded-xl bg-primary px-6 py-2 text-sm font-medium text-bg hover:bg-primary/90"
            >
              Start Learning
            </a>
          </CardContent>
        </Card>
      </main>
    )
  }

  const { xp, level, xpIntoLevel, totalCorrect, totalAttempted, accuracy, subjectBreakdown } = progressData

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="mb-5">
        <div className="text-xs text-muted">Dashboard</div>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">Progress overview</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle>Solved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalCorrect}</div>
            <div className="mt-2 text-xs text-muted">
              {totalAttempted} total attempted
            </div>
            <div className="mt-2">
              <Progress value={accuracy} />
            </div>
            <div className="mt-1 text-xs text-muted text-right">{accuracy}% accuracy</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>XP</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{xp}</div>
            <div className="mt-3 text-xs text-muted">
              Level {level} · {xpIntoLevel}/100 to next level
            </div>
            <div className="mt-2">
              <Progress value={xpIntoLevel} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Topics Practiced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{progressData.totalTopics}</div>
            <div className="mt-2 text-sm text-muted">Different topics explored</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(subjectBreakdown).map(([subject, stats]) => {
              const percentage = stats.attempted > 0 
                ? Math.round((stats.correct / stats.attempted) * 100) 
                : 0
              return (
                <div key={subject}>
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="capitalize">{subject}</span>
                    <span>{percentage}%</span>
                  </div>
                  <div className="mt-2">
                    <Progress value={percentage} />
                  </div>
                  <div className="mt-1 text-[10px] text-muted">
                    {stats.correct}/{stats.attempted} correct
                  </div>
                </div>
              )
            })}
            {Object.keys(subjectBreakdown).length === 0 && (
              <div className="text-sm text-muted">No subject data yet</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>XP over time</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="xpFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fac31d" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#fac31d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="day" stroke="rgba(245,245,245,0.45)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(245,245,245,0.45)" tickLine={false} axisLine={false} width={28} />
                <Tooltip
                  contentStyle={{
                    background: '#282828',
                    border: '1px solid #3c3c3c',
                    borderRadius: 12,
                    color: '#f5f5f5',
                  }}
                  labelStyle={{ color: '#949494' }}
                />
                <Area type="monotone" dataKey="xp" stroke="#fac31d" fill="url(#xpFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="recent">
              <TabsList>
                <TabsTrigger value="recent">Recent</TabsTrigger>
                <TabsTrigger value="milestones">Milestones</TabsTrigger>
              </TabsList>
              <TabsContent value="recent">
                <ul className="space-y-2">
                  {totalCorrect >= 1 && (
                    <li className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
                      ✓ First problem solved! (+10 XP)
                    </li>
                  )}
                  {totalCorrect >= 5 && (
                    <li className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
                      ✓ 5 problems solved! (+50 XP total)
                    </li>
                  )}
                  {totalCorrect >= 10 && (
                    <li className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
                      ✓ 10 problems solved! Reached Level {Math.floor((totalCorrect * 10) / 100) + 1}
                    </li>
                  )}
                  {totalCorrect === 0 && (
                    <li className="rounded-xl border border-border bg-bg/30 px-3 py-2 text-sm text-muted">
                      Solve your first problem to unlock achievements!
                    </li>
                  )}
                </ul>
              </TabsContent>
              <TabsContent value="milestones">
                <ul className="space-y-2">
                  <li className="rounded-xl border border-border bg-bg/30 px-3 py-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Level up every 100 XP</span>
                      <span className="text-xs text-muted">Level {level}</span>
                    </div>
                  </li>
                  <li className="rounded-xl border border-border bg-bg/30 px-3 py-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Solve 50 problems</span>
                      <span className="text-xs text-muted">{totalCorrect}/50</span>
                    </div>
                  </li>
                  <li className="rounded-xl border border-border bg-bg/30 px-3 py-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Reach 80% accuracy</span>
                      <span className="text-xs text-muted">{accuracy}%</span>
                    </div>
                  </li>
                </ul>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}


