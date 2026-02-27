'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RiSearchLine, RiArrowRightLine, RiHashtag } from 'react-icons/ri'
import { callAIAgent } from '@/lib/aiAgent'

interface TrendItem {
  topic?: string
  relevance_score?: number | string
  why_trending?: string
  content_angles?: string[]
  hashtags?: string[]
}

interface TrendResearchTabProps {
  sampleMode: boolean
  onUseTopic: (topic: string) => void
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

const AGENT_ID = '69a16ce56571fcb7931b5757'

const sampleTrends: TrendItem[] = [
  { topic: 'AI Agents in Enterprise', relevance_score: 95, why_trending: 'Major tech companies announcing AI agent platforms this week. Enterprise adoption accelerating.', content_angles: ['How AI agents reduce operational costs', 'Enterprise vs consumer AI agents', 'The future of autonomous workflows'], hashtags: ['#AIAgents', '#Enterprise', '#AI2025'] },
  { topic: 'Creator Economy Shift', relevance_score: 82, why_trending: 'New monetization models emerging. Platforms competing for creator loyalty with better revenue splits.', content_angles: ['Why creators are leaving legacy platforms', 'New revenue models for 2025', 'Building a sustainable creator business'], hashtags: ['#CreatorEconomy', '#ContentCreation', '#Monetization'] },
  { topic: 'Remote Work Policy Reversals', relevance_score: 78, why_trending: 'Fortune 500 companies issuing return-to-office mandates. Backlash from tech workers intensifying.', content_angles: ['Data on remote vs in-office productivity', 'Companies doubling down on remote', 'The async work compromise'], hashtags: ['#RemoteWork', '#FutureOfWork', '#RTO'] },
]

function getScoreColor(score: number | string | undefined): string {
  const n = typeof score === 'string' ? parseFloat(score) : (score ?? 0)
  if (n >= 80) return 'bg-green-100 text-green-800 border-green-200'
  if (n >= 50) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  return 'bg-secondary text-secondary-foreground'
}

export default function TrendResearchTab({ sampleMode, onUseTopic, onSetActiveAgent }: TrendResearchTabProps) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [trends, setTrends] = useState<TrendItem[]>([])
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')

  const handleResearch = async () => {
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setTrends([])
    setSummary('')
    onSetActiveAgent(AGENT_ID)
    try {
      const result = await callAIAgent(`Research trending topics in: ${query}`, AGENT_ID)
      if (result.success) {
        const parsed = safeParseResult(result?.response?.result)
        const t = Array.isArray(parsed?.trends) ? parsed.trends : []
        setTrends(t)
        setSummary(parsed?.summary ?? '')
      } else {
        setError(result?.error ?? 'Failed to fetch trends. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      onSetActiveAgent(null)
    }
  }

  const displayTrends = sampleMode && trends.length === 0 ? sampleTrends : trends
  const displaySummary = sampleMode && !summary ? 'Three major trends identified in technology and work culture. AI Agents lead with highest relevance, followed by creator economy dynamics and remote work policy shifts.' : summary

  return (
    <div className="p-8 space-y-6">
      {/* Search Bar */}
      <Card className="border border-border">
        <CardContent className="p-6">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <RiSearchLine size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Enter a niche, industry, or topic to research..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleResearch() }}
                className="pl-10 font-sans text-sm"
              />
            </div>
            <Button onClick={handleResearch} disabled={loading || !query.trim()} className="font-sans text-sm gap-2">
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Researching...</span>
              ) : (
                <>Research Trends</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border border-destructive/30">
          <CardContent className="p-4">
            <p className="text-sm text-destructive font-sans">{error}</p>
            <Button variant="outline" size="sm" onClick={handleResearch} className="mt-2 text-xs font-sans">Retry</Button>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {displaySummary && (
        <Card className="border border-border">
          <CardContent className="p-6">
            <p className="text-sm font-sans text-muted-foreground leading-relaxed">{displaySummary}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="space-y-4">
          {[0,1,2].map(i => (
            <Card key={i} className="border border-border">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-2 mt-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-18" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Trend Cards */}
      {!loading && displayTrends.length > 0 && (
        <ScrollArea className="h-[calc(100vh-320px)]">
          <div className="space-y-4 pr-4">
            {displayTrends.map((trend, i) => (
              <Card key={i} className="border border-border">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-serif text-lg font-bold tracking-tight">{trend?.topic ?? 'Unknown Topic'}</h3>
                    <Badge variant="outline" className={`text-xs font-sans ${getScoreColor(trend?.relevance_score)}`}>
                      {trend?.relevance_score ?? '—'}/100
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground font-sans leading-relaxed mb-4">{trend?.why_trending ?? ''}</p>

                  {Array.isArray(trend?.content_angles) && trend.content_angles.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-sans font-medium text-foreground mb-2 uppercase tracking-wide">Content Angles</p>
                      <ul className="space-y-1">
                        {trend.content_angles.map((angle, j) => (
                          <li key={j} className="text-sm text-muted-foreground font-sans flex items-start gap-2">
                            <span className="text-foreground mt-1.5 w-1 h-1 rounded-full bg-foreground flex-shrink-0" />
                            {angle}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(trend?.hashtags) && trend.hashtags.map((tag, j) => (
                        <Badge key={j} variant="secondary" className="text-xs font-sans gap-1">
                          <RiHashtag size={10} />
                          {tag?.replace?.('#', '') ?? tag}
                        </Badge>
                      ))}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => onUseTopic(trend?.topic ?? '')} className="text-xs font-sans gap-1">
                      Use as Topic <RiArrowRightLine size={12} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Empty State */}
      {!loading && !sampleMode && displayTrends.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-20">
          <RiSearchLine size={40} className="text-muted-foreground mb-4" />
          <h3 className="font-serif text-lg font-bold tracking-tight mb-2">Discover What is Trending</h3>
          <p className="text-sm text-muted-foreground font-sans text-center max-w-md">Enter a niche or topic above to research current trends, content angles, and relevant hashtags.</p>
        </div>
      )}
    </div>
  )
}
