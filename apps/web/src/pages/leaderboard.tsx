import { useEffect, useState } from 'react'
import { Trophy, Medal, Award, Crown, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { leaderboard as leaderboardApi, type LeaderboardEntry } from '@/lib/api'
import { useAuth } from '@/state/auth'

export function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [userRank, setUserRank] = useState<LeaderboardEntry | null>(null)
  const [timeframe, setTimeframe] = useState<'all' | 'weekly' | 'monthly'>('all')
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    const loadLeaderboard = async () => {
      setIsLoading(true)
      try {
        const data = await leaderboardApi.get(timeframe)
        setLeaderboard(data.leaderboard)

        // Find the current user's entry in the leaderboard
        if (user) {
          const currentUserEntry = data.leaderboard.find(
            (entry) => entry.id === user.id
          )
          setUserRank(currentUserEntry || null)
        }
      } catch (err) {
        console.error('Failed to load leaderboard:', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadLeaderboard()
  }, [timeframe, user])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />
      default:
        return <Trophy className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case 'Maths':
        return 'bg-blue-100 text-blue-800'
      case 'Science':
        return 'bg-green-100 text-green-800'
      case 'Coding':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <main className="min-h-screen bg-bg p-4">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">🏆 Global Leaderboard</h1>
          <p className="text-muted-foreground">See how you rank among other learners</p>

          {/* Timeframe selector */}
          <div className="mt-4 flex justify-center gap-2">
            <Button
              variant={timeframe === 'all' ? 'premium' : 'outline'}
              size="sm"
              onClick={() => setTimeframe('all')}
            >
              All Time
            </Button>
            <Button
              variant={timeframe === 'weekly' ? 'premium' : 'outline'}
              size="sm"
              onClick={() => setTimeframe('weekly')}
            >
              This Week
            </Button>
            <Button
              variant={timeframe === 'monthly' ? 'premium' : 'outline'}
              size="sm"
              onClick={() => setTimeframe('monthly')}
            >
              This Month
            </Button>
          </div>
        </div>

        {/* User's rank card */}
        {userRank && (
          <Card className="mb-6 border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                Your Rank
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {getRankIcon(userRank.rank)}
                    <span className="text-2xl font-bold">#{userRank.rank}</span>
                  </div>
                  <div>
                    <div className="font-semibold">{userRank.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Level {userRank.level} • {userRank.xp} XP
                    </div>
                  </div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <div>{userRank.solvedProblems} problems solved</div>
                  <div>{userRank.streak} day streak</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle>Top Learners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leaderboard.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    entry.id === 'current-user'
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 min-w-[60px]">
                      {getRankIcon(entry.rank)}
                      <span className="font-bold text-lg">#{entry.rank}</span>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{entry.name}</span>
                        {entry.id === 'current-user' && (
                          <Badge variant="primary" className="text-xs">You</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span>Level {entry.level}</span>
                        <span>{entry.xp} XP</span>
                        <span>{entry.solvedProblems} solved</span>
                        <span>{entry.streak} streak</span>
                      </div>
                    </div>
                  </div>

                  <Badge className={getSubjectColor(entry.subject)}>
                    {entry.subject}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {leaderboard.length}
              </div>
              <div className="text-sm text-muted-foreground">Total Participants</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {Math.max(...leaderboard.map(e => e.xp))}
              </div>
              <div className="text-sm text-muted-foreground">Highest XP</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {Math.max(...leaderboard.map(e => e.streak))}
              </div>
              <div className="text-sm text-muted-foreground">Longest Streak</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}