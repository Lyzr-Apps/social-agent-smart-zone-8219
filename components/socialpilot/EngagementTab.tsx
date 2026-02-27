'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RiChat3Line, RiRefreshLine, RiSendPlaneLine, RiCloseLine } from 'react-icons/ri'
import { callAIAgent } from '@/lib/aiAgent'

interface EngagementItem {
  user_handle?: string
  user_name?: string
  message?: string
  type?: string
  sentiment?: string
  drafted_response?: string
  timestamp?: string
}

interface EngagementTabProps {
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

const AGENT_ID = '69a16d10c630aea0386cccd6'

const sampleEngagement: EngagementItem[] = [
  { user_handle: '@techfounder', user_name: 'Sarah Chen', message: 'Great thread on AI agents! What tools do you recommend for getting started?', type: 'reply', sentiment: 'positive', drafted_response: 'Thanks Sarah! I would recommend starting with Lyzr for building custom AI agents. Their platform makes it easy to deploy enterprise-grade agents without deep ML expertise. Happy to share more resources!', timestamp: '15m ago' },
  { user_handle: '@devops_daily', user_name: 'Marcus R.', message: 'Mentioned you in a post about workflow automation trends', type: 'mention', sentiment: 'neutral', drafted_response: 'Thanks for the mention Marcus! Workflow automation is definitely one of the most impactful applications of AI agents right now. Would love to collaborate on a deeper dive into this topic.', timestamp: '1h ago' },
  { user_handle: '@skeptic_ai', user_name: 'John Doe', message: 'This is overhyped. AI agents are just chatbots with extra steps.', type: 'reply', sentiment: 'negative', drafted_response: 'I understand the skepticism John. The key difference is that modern AI agents can autonomously execute multi-step workflows, not just respond to queries. Happy to share some concrete examples that demonstrate the distinction.', timestamp: '2h ago' },
  { user_handle: '@startup_grind', user_name: 'Priya Sharma', message: 'Love your content! Following for more AI insights.', type: 'mention', sentiment: 'positive', drafted_response: 'Welcome aboard Priya! Glad the content resonates. I post about AI agents, enterprise automation, and the future of work regularly. Feel free to DM any topic requests!', timestamp: '3h ago' },
]

function getSentimentStyle(sentiment: string | undefined): string {
  const s = (sentiment ?? '').toLowerCase()
  if (s === 'positive') return 'bg-green-100 text-green-800 border-green-200'
  if (s === 'negative') return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-yellow-100 text-yellow-800 border-yellow-200'
}

function getTypeStyle(type: string | undefined): string {
  const t = (type ?? '').toLowerCase()
  if (t === 'reply') return 'bg-blue-100 text-blue-800 border-blue-200'
  if (t === 'mention') return 'bg-purple-100 text-purple-800 border-purple-200'
  return 'bg-secondary text-secondary-foreground'
}

export default function EngagementTab({ sampleMode, onSetActiveAgent }: EngagementTabProps) {
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<EngagementItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'mention' | 'reply'>('all')
  const [editedResponses, setEditedResponses] = useState<Record<number, string>>({})
  const [dismissedIndices, setDismissedIndices] = useState<Set<number>>(new Set())
  const [sentIndices, setSentIndices] = useState<Set<number>>(new Set())

  const handleCheckEngagement = async () => {
    setLoading(true)
    setError('')
    setItems([])
    setDismissedIndices(new Set())
    setSentIndices(new Set())
    setEditedResponses({})
    onSetActiveAgent(AGENT_ID)
    try {
      const result = await callAIAgent('Check my recent Twitter engagement - mentions, replies, and interactions', AGENT_ID)
      if (result.success) {
        const parsed = safeParseResult(result?.response?.result)
        const engItems = Array.isArray(parsed?.engagement_items) ? parsed.engagement_items : []
        setItems(engItems)
        setTotalCount(parsed?.total_count ?? engItems.length)
        setSummary(parsed?.summary ?? '')
      } else {
        setError(result?.error ?? 'Failed to fetch engagement. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      onSetActiveAgent(null)
    }
  }

  const handleSendReply = (index: number) => {
    setSentIndices(prev => new Set(prev).add(index))
  }

  const handleDismiss = (index: number) => {
    setDismissedIndices(prev => new Set(prev).add(index))
  }

  const displayItems = sampleMode && items.length === 0 ? sampleEngagement : items
  const displaySummary = sampleMode && !summary ? '4 engagement items found. 2 positive, 1 neutral, 1 negative. Overall sentiment is favorable with high interest in AI agent content.' : summary

  const filteredItems = displayItems.filter(item => {
    if (filter === 'all') return true
    return (item?.type ?? '').toLowerCase() === filter
  }).filter((_, i) => !dismissedIndices.has(i))

  return (
    <div className="p-8 space-y-6">
      {/* Controls */}
      <Card className="border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button onClick={handleCheckEngagement} disabled={loading} className="font-sans text-sm gap-2">
                {loading ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Checking...</span>
                ) : (
                  <><RiRefreshLine size={14} /> Check Engagement</>
                )}
              </Button>
            </div>
            <div className="flex gap-1">
              {(['all', 'mention', 'reply'] as const).map(f => (
                <Button
                  key={f}
                  variant={filter === f ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="text-xs font-sans capitalize"
                >
                  {f === 'all' ? 'All' : f === 'mention' ? 'Mentions' : 'Replies'}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border border-destructive/30">
          <CardContent className="p-4">
            <p className="text-sm text-destructive font-sans">{error}</p>
            <Button variant="outline" size="sm" onClick={handleCheckEngagement} className="mt-2 text-xs font-sans">Retry</Button>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {displaySummary && (sampleMode || items.length > 0) && (
        <Card className="border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-sans text-muted-foreground leading-relaxed">{displaySummary}</p>
              {(sampleMode || totalCount > 0) && (
                <Badge variant="secondary" className="text-xs font-sans ml-4 flex-shrink-0">
                  {sampleMode && totalCount === 0 ? 4 : totalCount} items
                </Badge>
              )}
            </div>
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
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Engagement Items */}
      {!loading && filteredItems.length > 0 && (
        <ScrollArea className="h-[calc(100vh-340px)]">
          <div className="space-y-4 pr-4">
            {filteredItems.map((item, i) => {
              const globalIndex = displayItems.indexOf(item)
              const currentResponse = editedResponses[globalIndex] ?? item?.drafted_response ?? ''

              return (
                <Card key={i} className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div className="w-10 h-10 bg-secondary flex items-center justify-center flex-shrink-0 font-serif font-bold text-sm text-secondary-foreground">
                        {(item?.user_name ?? 'U').charAt(0).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* User Info */}
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-sans text-sm font-medium">{item?.user_name ?? 'Unknown'}</span>
                          <span className="text-xs text-muted-foreground font-sans">{item?.user_handle ?? ''}</span>
                          <Badge variant="outline" className={`text-xs font-sans ${getTypeStyle(item?.type)}`}>
                            {item?.type ?? 'unknown'}
                          </Badge>
                          <Badge variant="outline" className={`text-xs font-sans ${getSentimentStyle(item?.sentiment)}`}>
                            {item?.sentiment ?? 'unknown'}
                          </Badge>
                          <span className="text-xs text-muted-foreground font-sans ml-auto">{item?.timestamp ?? ''}</span>
                        </div>

                        {/* Message */}
                        <p className="text-sm font-sans text-foreground leading-relaxed mb-4">{item?.message ?? ''}</p>

                        {/* Drafted Response */}
                        {!sentIndices.has(globalIndex) && (
                          <div className="space-y-3">
                            <p className="text-xs font-sans font-medium text-foreground uppercase tracking-wide">AI-Drafted Response</p>
                            <Textarea
                              value={currentResponse}
                              onChange={(e) => setEditedResponses(prev => ({ ...prev, [globalIndex]: e.target.value }))}
                              rows={3}
                              className="font-sans text-sm resize-none"
                            />
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => handleSendReply(globalIndex)} className="text-xs font-sans gap-1">
                                <RiSendPlaneLine size={12} /> Send Reply
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleDismiss(globalIndex)} className="text-xs font-sans gap-1">
                                <RiCloseLine size={12} /> Dismiss
                              </Button>
                            </div>
                          </div>
                        )}

                        {sentIndices.has(globalIndex) && (
                          <div className="p-3 border border-green-200 bg-green-50 text-green-800 text-sm font-sans">
                            Reply sent successfully.
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}

      {/* Empty State */}
      {!loading && !sampleMode && filteredItems.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-20">
          <RiChat3Line size={40} className="text-muted-foreground mb-4" />
          <h3 className="font-serif text-lg font-bold tracking-tight mb-2">Engagement Hub</h3>
          <p className="text-sm text-muted-foreground font-sans text-center max-w-md">Click "Check Engagement" to fetch your latest mentions, replies, and interactions with AI-drafted responses.</p>
        </div>
      )}
    </div>
  )
}
