'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RiBarChartLine, RiEyeLine, RiHeartLine, RiRepeatLine, RiChat3Line, RiArrowUpLine, RiTrophyLine } from 'react-icons/ri'
import { callAIAgent } from '@/lib/aiAgent'

interface TopPerformer {
  tweet_text?: string
  likes?: number
  retweets?: number
  replies?: number
  impressions?: number
}

interface OverallMetrics {
  total_posts?: number
  avg_likes?: number
  avg_retweets?: number
  avg_replies?: number
  engagement_rate?: string | number
}

interface AnalyticsTabProps {
  sampleMode: boolean
  onSetActiveAgent: (id: string | null) => void
}

function safeParseResult(result: any): any {
  if (!result) return {}
  if (typeof result === 'string') {
    try { return JSON.parse(result) } catch { return { text: result } }
  }
  if (typeof result === 'object' && result.text && typeof result.text === 'string') {
    try { return JSON.parse(result.text) } catch { return result }
  }
  return result
}

const AGENT_ID = '69a16d11c630aea0386cccd8'

const sampleTopPerformers: TopPerformer[] = [
  { tweet_text: 'Hot take: Remote work is not the future. Async work is. Here is why...', likes: 891, retweets: 312, replies: 67, impressions: 45200 },
  { tweet_text: 'Thread: 5 underrated tools every founder needs in 2025...', likes: 567, retweets: 203, replies: 43, impressions: 32100 },
  { tweet_text: 'AI is reshaping how we think about productivity. A deep dive...', likes: 342, retweets: 89, replies: 28, impressions: 18900 },
]

const sampleMetrics: OverallMetrics = {
  total_posts: 42,
  avg_likes: 284,
  avg_retweets: 97,
  avg_replies: 31,
  engagement_rate: '4.7%',
}

const sampleRecommendations = [
  'Post more threads — they get 3.2x higher engagement than single tweets.',
  'Optimal posting times: 9AM and 6PM EST show highest impression rates.',
  'AI-related content outperforms other topics by 45%. Double down on this niche.',
  'Reply to comments within 30 minutes for 2x higher follower conversion.',
  'Use 2-3 hashtags per post — more than 5 decreases engagement by 17%.',
]

const samplePatterns = 'Engagement peaks on Tuesday and Thursday mornings. Thread-style posts consistently outperform single tweets by 3.2x in impressions. AI and technology content drives the most retweets, while personal insights generate the most replies. Evening posts (6-8 PM EST) have the highest reply rate, while morning posts (8-10 AM EST) get more impressions.'

export default function AnalyticsTab({ sampleMode, onSetActiveAgent }: AnalyticsTabProps) {
  const [dateRange, setDateRange] = useState('')
  const [loading, setLoading] = useState(false)
  const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([])
  const [overallMetrics, setOverallMetrics] = useState<OverallMetrics | null>(null)
  const [engagementPatterns, setEngagementPatterns] = useState('')
  const [recommendations, setRecommendations] = useState<string[]>([])
  const [reportSummary, setReportSummary] = useState('')
  const [error, setError] = useState('')

  const handleGenerateReport = async () => {
    setLoading(true)
    setError('')
    setTopPerformers([])
    setOverallMetrics(null)
    setEngagementPatterns('')
    setRecommendations([])
    setReportSummary('')
    onSetActiveAgent(AGENT_ID)
    try {
      const msg = dateRange ? `Generate analytics report for: ${dateRange}` : 'Generate analytics report for the last 7 days'
      const result = await callAIAgent(msg, AGENT_ID)
      if (result.success) {
        const parsed = safeParseResult(result?.response?.result)
        setTopPerformers(Array.isArray(parsed?.top_performers) ? parsed.top_performers : [])
        setOverallMetrics(parsed?.overall_metrics ?? null)
        setEngagementPatterns(parsed?.engagement_patterns ?? '')
        setRecommendations(Array.isArray(parsed?.recommendations) ? parsed.recommendations : [])
        setReportSummary(parsed?.report_summary ?? '')
      } else {
        setError(result?.error ?? 'Failed to generate report. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      onSetActiveAgent(null)
    }
  }

  const displayPerformers = sampleMode && topPerformers.length === 0 ? sampleTopPerformers : topPerformers
  const displayMetrics = sampleMode && !overallMetrics ? sampleMetrics : overallMetrics
  const displayPatterns = sampleMode && !engagementPatterns ? samplePatterns : engagementPatterns
  const displayRecs = sampleMode && recommendations.length === 0 ? sampleRecommendations : recommendations
  const displayReport = sampleMode && !reportSummary ? 'Your Twitter account showed strong performance this week with a 4.7% engagement rate, up from 3.9% last week. Thread-format posts continue to be your top performers. Consider increasing posting frequency from 6 to 8 posts per week to capitalize on growing follower engagement.' : reportSummary

  const hasData = sampleMode || topPerformers.length > 0 || overallMetrics || engagementPatterns || recommendations.length > 0

  return (
    <div className="p-8 space-y-6">
      {/* Controls */}
      <Card className="border border-border">
        <CardContent className="p-6">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <Label className="text-xs font-sans font-medium mb-2 block">Date Range</Label>
              <Input
                placeholder="e.g. last 7 days, this month, Jan 1 - Jan 31"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="font-sans text-sm"
              />
            </div>
            <Button onClick={handleGenerateReport} disabled={loading} className="font-sans text-sm gap-2">
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Generating...</span>
              ) : (
                <><RiBarChartLine size={14} /> Generate Report</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border border-destructive/30">
          <CardContent className="p-4">
            <p className="text-sm text-destructive font-sans">{error}</p>
            <Button variant="outline" size="sm" onClick={handleGenerateReport} className="mt-2 text-xs font-sans">Retry</Button>
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[0,1,2,3].map(i => (
              <Card key={i} className="border border-border">
                <CardContent className="p-6 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="border border-border">
            <CardContent className="p-6 space-y-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && hasData && (
        <ScrollArea className="h-[calc(100vh-250px)]">
          <div className="space-y-6 pr-4">
            {/* Overall Metrics */}
            {displayMetrics && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                      <RiBarChartLine size={14} />
                      <span className="text-xs font-sans">Total Posts</span>
                    </div>
                    <p className="text-2xl font-serif font-bold tracking-tight">{displayMetrics?.total_posts ?? '—'}</p>
                  </CardContent>
                </Card>
                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                      <RiHeartLine size={14} />
                      <span className="text-xs font-sans">Avg Likes</span>
                    </div>
                    <p className="text-2xl font-serif font-bold tracking-tight">{displayMetrics?.avg_likes ?? '—'}</p>
                  </CardContent>
                </Card>
                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                      <RiRepeatLine size={14} />
                      <span className="text-xs font-sans">Avg Retweets</span>
                    </div>
                    <p className="text-2xl font-serif font-bold tracking-tight">{displayMetrics?.avg_retweets ?? '—'}</p>
                  </CardContent>
                </Card>
                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                      <RiChat3Line size={14} />
                      <span className="text-xs font-sans">Avg Replies</span>
                    </div>
                    <p className="text-2xl font-serif font-bold tracking-tight">{displayMetrics?.avg_replies ?? '—'}</p>
                  </CardContent>
                </Card>
                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                      <RiArrowUpLine size={14} />
                      <span className="text-xs font-sans">Engagement Rate</span>
                    </div>
                    <p className="text-2xl font-serif font-bold tracking-tight">{displayMetrics?.engagement_rate ?? '—'}</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Top Performers */}
            {displayPerformers.length > 0 && (
              <Card className="border border-border">
                <CardHeader className="p-6 pb-4">
                  <CardTitle className="font-serif text-base font-bold tracking-tight flex items-center gap-2">
                    <RiTrophyLine size={16} /> Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <div className="space-y-4">
                    {displayPerformers.map((post, i) => (
                      <div key={i} className="border border-border p-4">
                        <p className="text-sm font-sans text-foreground leading-relaxed mb-3">{post?.tweet_text ?? ''}</p>
                        <div className="flex flex-wrap gap-4">
                          <div className="flex items-center gap-1 text-xs font-sans text-muted-foreground">
                            <RiHeartLine size={12} /> {post?.likes ?? 0}
                          </div>
                          <div className="flex items-center gap-1 text-xs font-sans text-muted-foreground">
                            <RiRepeatLine size={12} /> {post?.retweets ?? 0}
                          </div>
                          <div className="flex items-center gap-1 text-xs font-sans text-muted-foreground">
                            <RiChat3Line size={12} /> {post?.replies ?? 0}
                          </div>
                          <div className="flex items-center gap-1 text-xs font-sans text-muted-foreground">
                            <RiEyeLine size={12} /> {(post?.impressions ?? 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Engagement Patterns */}
            {displayPatterns && (
              <Card className="border border-border">
                <CardHeader className="p-6 pb-4">
                  <CardTitle className="font-serif text-base font-bold tracking-tight">Engagement Patterns</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <p className="text-sm font-sans text-muted-foreground leading-relaxed">{displayPatterns}</p>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            {displayRecs.length > 0 && (
              <Card className="border border-border">
                <CardHeader className="p-6 pb-4">
                  <CardTitle className="font-serif text-base font-bold tracking-tight">Recommendations</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <ul className="space-y-3">
                    {displayRecs.map((rec, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm font-sans text-muted-foreground leading-relaxed">
                        <span className="w-5 h-5 bg-secondary flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">{i + 1}</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Report Summary */}
            {displayReport && (
              <Card className="border border-border">
                <CardHeader className="p-6 pb-4">
                  <CardTitle className="font-serif text-base font-bold tracking-tight">Report Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <p className="text-sm font-sans text-muted-foreground leading-relaxed">{displayReport}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      )}

      {/* Empty State */}
      {!loading && !sampleMode && !hasData && !error && (
        <div className="flex flex-col items-center justify-center py-20">
          <RiBarChartLine size={40} className="text-muted-foreground mb-4" />
          <h3 className="font-serif text-lg font-bold tracking-tight mb-2">Analytics Dashboard</h3>
          <p className="text-sm text-muted-foreground font-sans text-center max-w-md">Generate a comprehensive analytics report to see your top performing content, engagement patterns, and recommendations.</p>
        </div>
      )}
    </div>
  )
}
