'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RiEditLine, RiSendPlaneLine, RiHashtag, RiCheckLine, RiCloseLine } from 'react-icons/ri'
import { callAIAgent } from '@/lib/aiAgent'

interface PostVariation {
  variation_number?: number
  hook?: string
  caption?: string
  hashtags?: string[]
  character_count?: number
}

interface PublishQueueItem {
  caption: string
  hashtags: string[]
  characterCount: number
}

interface ContentStudioTabProps {
  sampleMode: boolean
  topicFromTrends: string
  onClearTopic: () => void
  publishQueue: PublishQueueItem[]
  onAddToPublishQueue: (item: PublishQueueItem) => void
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

const AGENT_ID = '69a16ce6e64a6ab5efd55c6d'

const samplePosts: PostVariation[] = [
  { variation_number: 1, hook: 'AI agents are not replacing workers. They are replacing workflows.', caption: 'AI agents are not replacing workers. They are replacing workflows.\n\nHere is what most people miss about enterprise AI adoption:\n\n1. Agents handle repetitive decisions\n2. Humans focus on strategy\n3. The combination is 10x more productive\n\nThe companies that get this right will dominate the next decade.', hashtags: ['#AIAgents', '#Enterprise', '#Productivity'], character_count: 248 },
  { variation_number: 2, hook: 'Hot take: Your company does not need more employees. It needs better AI agents.', caption: 'Hot take: Your company does not need more employees. It needs better AI agents.\n\nI have seen teams of 5 outperform teams of 50 by deploying AI agents for:\n\n- Customer support triage\n- Data analysis and reporting\n- Content scheduling and optimization\n\nThe future of work is human + AI collaboration.', hashtags: ['#FutureOfWork', '#AIAgents', '#Automation'], character_count: 271 },
  { variation_number: 3, hook: 'Stop building AI tools. Start building AI teammates.', caption: 'Stop building AI tools. Start building AI teammates.\n\nThe difference?\n\nTools wait for instructions.\nTeammates anticipate needs.\n\nThe best AI agents in 2025 do not just execute tasks — they proactively identify opportunities and flag risks before you even ask.\n\nThat is the real paradigm shift.', hashtags: ['#AI', '#Innovation', '#TechTrends'], character_count: 265 },
]

function getCharCountColor(count: number | undefined): string {
  const c = count ?? 0
  if (c <= 240) return 'bg-green-100 text-green-800 border-green-200'
  if (c <= 270) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  return 'bg-red-100 text-red-800 border-red-200'
}

export default function ContentStudioTab({ sampleMode, topicFromTrends, onClearTopic, publishQueue, onAddToPublishQueue, onSetActiveAgent }: ContentStudioTabProps) {
  const [topic, setTopic] = useState(topicFromTrends)
  const [loading, setLoading] = useState(false)
  const [posts, setPosts] = useState<PostVariation[]>([])
  const [topicUsed, setTopicUsed] = useState('')
  const [tone, setTone] = useState('')
  const [error, setError] = useState('')
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editedCaption, setEditedCaption] = useState('')
  const [sentIndices, setSentIndices] = useState<Set<number>>(new Set())

  React.useEffect(() => {
    if (topicFromTrends) {
      setTopic(topicFromTrends)
    }
  }, [topicFromTrends])

  const handleGenerate = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError('')
    setPosts([])
    setSentIndices(new Set())
    onSetActiveAgent(AGENT_ID)
    try {
      const result = await callAIAgent(`Create social media content about: ${topic}`, AGENT_ID)
      if (result.success) {
        const parsed = safeParseResult(result?.response?.result)
        const p = Array.isArray(parsed?.posts) ? parsed.posts : []
        setPosts(p)
        setTopicUsed(parsed?.topic_used ?? '')
        setTone(parsed?.tone ?? '')
      } else {
        setError(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      onSetActiveAgent(null)
    }
  }

  const handleStartEdit = (index: number, caption: string) => {
    setEditingIndex(index)
    setEditedCaption(caption)
  }

  const handleSaveEdit = (index: number) => {
    setPosts(prev => prev.map((p, i) => i === index ? { ...p, caption: editedCaption, character_count: editedCaption.length } : p))
    setEditingIndex(null)
  }

  const handleSendToPublish = (post: PostVariation, index: number) => {
    onAddToPublishQueue({
      caption: post?.caption ?? '',
      hashtags: Array.isArray(post?.hashtags) ? post.hashtags : [],
      characterCount: post?.character_count ?? (post?.caption?.length ?? 0),
    })
    setSentIndices(prev => new Set(prev).add(index))
  }

  const displayPosts = sampleMode && posts.length === 0 ? samplePosts : posts
  const displayTopic = sampleMode && !topicUsed ? 'AI Agents in Enterprise' : topicUsed
  const displayTone = sampleMode && !tone ? 'Professional, Thought Leadership' : tone

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Input */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="border border-border">
            <CardHeader className="p-6 pb-4">
              <CardTitle className="font-serif text-base font-bold tracking-tight">Topic</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <div className="relative">
                <Textarea
                  placeholder="Enter a topic or paste a trend to generate content variations..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  rows={5}
                  className="font-sans text-sm resize-none"
                />
                {topicFromTrends && (
                  <button onClick={() => { onClearTopic(); setTopic('') }} className="absolute top-2 right-2 p-1 hover:bg-secondary text-muted-foreground">
                    <RiCloseLine size={14} />
                  </button>
                )}
              </div>
              {topicFromTrends && (
                <p className="text-xs text-muted-foreground font-sans">Pre-filled from Trend Research</p>
              )}
              <Button onClick={handleGenerate} disabled={loading || !topic.trim()} className="w-full font-sans text-sm gap-2">
                {loading ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Generating...</span>
                ) : (
                  <>
                    <RiEditLine size={14} /> Generate Content
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Metadata */}
          {(displayTopic || displayTone) && (sampleMode || posts.length > 0) && (
            <Card className="border border-border">
              <CardContent className="p-6 space-y-3">
                {displayTopic && (
                  <div>
                    <p className="text-xs font-sans font-medium text-foreground uppercase tracking-wide mb-1">Topic Used</p>
                    <p className="text-sm font-sans text-muted-foreground">{displayTopic}</p>
                  </div>
                )}
                {displayTone && (
                  <div>
                    <p className="text-xs font-sans font-medium text-foreground uppercase tracking-wide mb-1">Tone</p>
                    <p className="text-sm font-sans text-muted-foreground">{displayTone}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel - Generated Posts */}
        <div className="lg:col-span-2">
          {error && (
            <Card className="border border-destructive/30 mb-4">
              <CardContent className="p-4">
                <p className="text-sm text-destructive font-sans">{error}</p>
                <Button variant="outline" size="sm" onClick={handleGenerate} className="mt-2 text-xs font-sans">Retry</Button>
              </CardContent>
            </Card>
          )}

          {loading && (
            <div className="space-y-4">
              {[0,1,2].map(i => (
                <Card key={i} className="border border-border">
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <div className="flex gap-2 mt-2">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-5 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!loading && displayPosts.length > 0 && (
            <ScrollArea className="h-[calc(100vh-180px)]">
              <div className="space-y-4 pr-4">
                {displayPosts.map((post, i) => (
                  <Card key={i} className="border border-border">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="outline" className="text-xs font-sans">Variation {post?.variation_number ?? i + 1}</Badge>
                        <Badge variant="outline" className={`text-xs font-sans ${getCharCountColor(post?.character_count)}`}>
                          {post?.character_count ?? '—'} chars
                        </Badge>
                      </div>

                      <p className="font-serif font-bold tracking-tight text-sm mb-3">{post?.hook ?? ''}</p>

                      {editingIndex === i ? (
                        <div className="space-y-3">
                          <Textarea
                            value={editedCaption}
                            onChange={(e) => setEditedCaption(e.target.value)}
                            rows={6}
                            className="font-sans text-sm resize-none"
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleSaveEdit(i)} className="text-xs font-sans gap-1">
                              <RiCheckLine size={12} /> Save
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => setEditingIndex(null)} className="text-xs font-sans gap-1">
                              <RiCloseLine size={12} /> Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm font-sans text-muted-foreground leading-relaxed whitespace-pre-wrap mb-4">{post?.caption ?? ''}</p>
                      )}

                      <div className="flex flex-wrap gap-2 mb-4">
                        {Array.isArray(post?.hashtags) && post.hashtags.map((tag, j) => (
                          <Badge key={j} variant="secondary" className="text-xs font-sans gap-1">
                            <RiHashtag size={10} />
                            {typeof tag === 'string' ? tag.replace('#', '') : tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        {editingIndex !== i && (
                          <Button variant="outline" size="sm" onClick={() => handleStartEdit(i, post?.caption ?? '')} className="text-xs font-sans gap-1">
                            <RiEditLine size={12} /> Edit
                          </Button>
                        )}
                        <Button
                          variant={sentIndices.has(i) ? 'secondary' : 'outline'}
                          size="sm"
                          onClick={() => handleSendToPublish(post, i)}
                          disabled={sentIndices.has(i)}
                          className="text-xs font-sans gap-1"
                        >
                          {sentIndices.has(i) ? (
                            <><RiCheckLine size={12} /> Queued</>
                          ) : (
                            <><RiSendPlaneLine size={12} /> Send to Publish</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}

          {!loading && !sampleMode && displayPosts.length === 0 && !error && (
            <div className="flex flex-col items-center justify-center py-20">
              <RiEditLine size={40} className="text-muted-foreground mb-4" />
              <h3 className="font-serif text-lg font-bold tracking-tight mb-2">Create Compelling Content</h3>
              <p className="text-sm text-muted-foreground font-sans text-center max-w-md">Enter a topic and generate multiple post variations with hooks, captions, and hashtags.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
