'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RiSendPlaneLine, RiEditLine, RiCheckLine, RiCloseLine, RiDeleteBinLine, RiHashtag, RiTwitterXLine } from 'react-icons/ri'
import { callAIAgent } from '@/lib/aiAgent'

interface PublishQueueItem {
  caption: string
  hashtags: string[]
  characterCount: number
}

interface PublishTabProps {
  sampleMode: boolean
  publishQueue: PublishQueueItem[]
  onUpdateQueue: (queue: PublishQueueItem[]) => void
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

const AGENT_ID = '69a16d0f095ad0316e3ee70b'

const sampleQueue: PublishQueueItem[] = [
  { caption: 'AI agents are not replacing workers. They are replacing workflows.\n\nHere is what most people miss about enterprise AI adoption:\n\n1. Agents handle repetitive decisions\n2. Humans focus on strategy\n3. The combination is 10x more productive\n\nThe companies that get this right will dominate the next decade.', hashtags: ['#AIAgents', '#Enterprise', '#Productivity'], characterCount: 248 },
  { caption: 'Stop building AI tools. Start building AI teammates.\n\nThe difference?\n\nTools wait for instructions.\nTeammates anticipate needs.\n\nThe best AI agents in 2025 do not just execute tasks — they proactively identify opportunities and flag risks before you even ask.', hashtags: ['#AI', '#Innovation', '#TechTrends'], characterCount: 243 },
]

function getCharCountColor(count: number): string {
  if (count <= 240) return 'bg-green-100 text-green-800 border-green-200'
  if (count <= 270) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  return 'bg-red-100 text-red-800 border-red-200'
}

export default function PublishTab({ sampleMode, publishQueue, onUpdateQueue, onSetActiveAgent }: PublishTabProps) {
  const [publishingIndex, setPublishingIndex] = useState<number | null>(null)
  const [publishResults, setPublishResults] = useState<Record<number, { success: boolean; message: string }>>({})
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editedCaption, setEditedCaption] = useState('')

  const displayQueue = sampleMode && publishQueue.length === 0 ? sampleQueue : publishQueue

  const handlePublish = async (item: PublishQueueItem, index: number) => {
    setPublishingIndex(index)
    onSetActiveAgent(AGENT_ID)
    try {
      const fullContent = `${item.caption}\n\n${item.hashtags.join(' ')}`
      const result = await callAIAgent(`Post this tweet: ${fullContent}`, AGENT_ID)
      if (result.success) {
        const parsed = safeParseResult(result?.response?.result)
        setPublishResults(prev => ({
          ...prev,
          [index]: { success: true, message: parsed?.message ?? parsed?.status ?? 'Published successfully!' },
        }))
      } else {
        setPublishResults(prev => ({
          ...prev,
          [index]: { success: false, message: result?.error ?? 'Failed to publish. Please try again.' },
        }))
      }
    } catch {
      setPublishResults(prev => ({
        ...prev,
        [index]: { success: false, message: 'Network error. Please try again.' },
      }))
    } finally {
      setPublishingIndex(null)
      onSetActiveAgent(null)
    }
  }

  const handleRemove = (index: number) => {
    const newQueue = publishQueue.filter((_, i) => i !== index)
    onUpdateQueue(newQueue)
  }

  const handleStartEdit = (index: number, caption: string) => {
    setEditingIndex(index)
    setEditedCaption(caption)
  }

  const handleSaveEdit = (index: number) => {
    if (sampleMode && publishQueue.length === 0) {
      setEditingIndex(null)
      return
    }
    const newQueue = publishQueue.map((item, i) =>
      i === index ? { ...item, caption: editedCaption, characterCount: editedCaption.length } : item
    )
    onUpdateQueue(newQueue)
    setEditingIndex(null)
  }

  return (
    <div className="p-8 space-y-6">
      <Card className="border border-border">
        <CardHeader className="p-6 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-base font-bold tracking-tight">Publish Queue</CardTitle>
            <Badge variant="secondary" className="text-xs font-sans">{displayQueue.length} post{displayQueue.length !== 1 ? 's' : ''} queued</Badge>
          </div>
        </CardHeader>
      </Card>

      {displayQueue.length === 0 && !sampleMode && (
        <div className="flex flex-col items-center justify-center py-20">
          <RiSendPlaneLine size={40} className="text-muted-foreground mb-4" />
          <h3 className="font-serif text-lg font-bold tracking-tight mb-2">No Posts Queued</h3>
          <p className="text-sm text-muted-foreground font-sans text-center max-w-md">Head to Content Studio to create content and send it here for publishing.</p>
        </div>
      )}

      {displayQueue.length > 0 && (
        <ScrollArea className="h-[calc(100vh-250px)]">
          <div className="space-y-4 pr-4">
            {displayQueue.map((item, i) => (
              <Card key={i} className="border border-border">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <RiTwitterXLine size={14} className="text-muted-foreground" />
                      <span className="text-xs font-sans text-muted-foreground">Post #{i + 1}</span>
                    </div>
                    <Badge variant="outline" className={`text-xs font-sans ${getCharCountColor(item.characterCount)}`}>
                      {item.characterCount} chars
                    </Badge>
                  </div>

                  {editingIndex === i ? (
                    <div className="space-y-3 mb-4">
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
                    <p className="text-sm font-sans text-foreground leading-relaxed whitespace-pre-wrap mb-4">{item.caption}</p>
                  )}

                  <div className="flex flex-wrap gap-2 mb-4">
                    {Array.isArray(item?.hashtags) && item.hashtags.map((tag, j) => (
                      <Badge key={j} variant="secondary" className="text-xs font-sans gap-1">
                        <RiHashtag size={10} />
                        {typeof tag === 'string' ? tag.replace('#', '') : tag}
                      </Badge>
                    ))}
                  </div>

                  {publishResults[i] && (
                    <div className={`p-3 mb-4 border text-sm font-sans ${publishResults[i].success ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
                      {publishResults[i].message}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handlePublish(item, i)}
                      disabled={publishingIndex === i || publishResults[i]?.success}
                      className="text-xs font-sans gap-2"
                    >
                      {publishingIndex === i ? (
                        <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Publishing...</span>
                      ) : publishResults[i]?.success ? (
                        <><RiCheckLine size={12} /> Published</>
                      ) : (
                        <><RiSendPlaneLine size={12} /> Post to Twitter</>
                      )}
                    </Button>
                    {editingIndex !== i && !publishResults[i]?.success && (
                      <Button variant="outline" size="sm" onClick={() => handleStartEdit(i, item.caption)} className="text-xs font-sans gap-1">
                        <RiEditLine size={12} /> Edit
                      </Button>
                    )}
                    {!publishResults[i]?.success && (
                      <Button variant="outline" size="sm" onClick={() => handleRemove(i)} className="text-xs font-sans gap-1 text-destructive hover:text-destructive">
                        <RiDeleteBinLine size={12} /> Remove
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
