'use client'

import React, { useState, useCallback } from 'react'
import Sidebar from '@/components/socialpilot/Sidebar'
import Header from '@/components/socialpilot/Header'
import DashboardTab from '@/components/socialpilot/DashboardTab'
import TrendResearchTab from '@/components/socialpilot/TrendResearchTab'
import ContentStudioTab from '@/components/socialpilot/ContentStudioTab'
import PublishTab from '@/components/socialpilot/PublishTab'
import EngagementTab from '@/components/socialpilot/EngagementTab'
import AnalyticsTab from '@/components/socialpilot/AnalyticsTab'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { TabId } from '@/components/socialpilot/Sidebar'

// Agent definitions for status display
const AGENTS = [
  { id: '69a16ce56571fcb7931b5757', name: 'Trend Research', purpose: 'Discovers trending topics and content angles' },
  { id: '69a16ce6e64a6ab5efd55c6d', name: 'Content Creation', purpose: 'Generates post variations with hooks and hashtags' },
  { id: '69a16d0f095ad0316e3ee70b', name: 'Publishing', purpose: 'Posts content to Twitter/X' },
  { id: '69a16d10c630aea0386cccd6', name: 'Engagement', purpose: 'Monitors mentions, replies, and drafts responses' },
  { id: '69a16d11c630aea0386cccd8', name: 'Analytics', purpose: 'Generates performance reports and recommendations' },
]

// Publish queue item type
interface PublishQueueItem {
  caption: string
  hashtags: string[]
  characterCount: number
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-serif font-bold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm font-sans">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-sans"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [topicFromTrends, setTopicFromTrends] = useState('')
  const [publishQueue, setPublishQueue] = useState<PublishQueueItem[]>([])

  const handleUseTopic = useCallback((topic: string) => {
    setTopicFromTrends(topic)
    setActiveTab('content')
  }, [])

  const handleClearTopic = useCallback(() => {
    setTopicFromTrends('')
  }, [])

  const handleAddToPublishQueue = useCallback((item: PublishQueueItem) => {
    setPublishQueue(prev => [...prev, item])
  }, [])

  const handleUpdateQueue = useCallback((queue: PublishQueueItem[]) => {
    setPublishQueue(queue)
  }, [])

  const handleSetActiveAgent = useCallback((id: string | null) => {
    setActiveAgentId(id)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <Header
            activeTab={activeTab}
            sampleMode={sampleMode}
            onSampleModeChange={setSampleMode}
            activeAgentId={activeAgentId}
          />

          <main className="flex-1 overflow-y-auto">
            {activeTab === 'dashboard' && (
              <DashboardTab sampleMode={sampleMode} onTabChange={setActiveTab} />
            )}
            {activeTab === 'trends' && (
              <TrendResearchTab
                sampleMode={sampleMode}
                onUseTopic={handleUseTopic}
                onSetActiveAgent={handleSetActiveAgent}
              />
            )}
            {activeTab === 'content' && (
              <ContentStudioTab
                sampleMode={sampleMode}
                topicFromTrends={topicFromTrends}
                onClearTopic={handleClearTopic}
                publishQueue={publishQueue}
                onAddToPublishQueue={handleAddToPublishQueue}
                onSetActiveAgent={handleSetActiveAgent}
              />
            )}
            {activeTab === 'publish' && (
              <PublishTab
                sampleMode={sampleMode}
                publishQueue={publishQueue}
                onUpdateQueue={handleUpdateQueue}
                onSetActiveAgent={handleSetActiveAgent}
              />
            )}
            {activeTab === 'engagement' && (
              <EngagementTab
                sampleMode={sampleMode}
                onSetActiveAgent={handleSetActiveAgent}
              />
            )}
            {activeTab === 'analytics' && (
              <AnalyticsTab
                sampleMode={sampleMode}
                onSetActiveAgent={handleSetActiveAgent}
              />
            )}

            {/* Agent Status Footer */}
            <div className="border-t border-border bg-card px-8 py-4">
              <div className="flex items-center gap-2 mb-3">
                <h4 className="text-xs font-sans font-medium text-foreground uppercase tracking-wide">AI Agents</h4>
              </div>
              <div className="flex flex-wrap gap-3">
                {AGENTS.map(agent => (
                  <Card key={agent.id} className={`border border-border ${activeAgentId === agent.id ? 'border-foreground' : ''}`}>
                    <CardContent className="px-3 py-2 flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                      <div>
                        <p className="text-xs font-sans font-medium leading-tight">{agent.name}</p>
                        <p className="text-xs font-sans text-muted-foreground leading-tight">{agent.purpose}</p>
                      </div>
                      {activeAgentId === agent.id && (
                        <Badge variant="outline" className="text-xs font-sans ml-1 animate-pulse">Active</Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
