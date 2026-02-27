'use client'

import React from 'react'
import { RiTwitterXLine, RiNotification3Line } from 'react-icons/ri'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import type { TabId } from './Sidebar'

interface HeaderProps {
  activeTab: TabId
  sampleMode: boolean
  onSampleModeChange: (v: boolean) => void
  activeAgentId: string | null
}

const tabTitles: Record<TabId, string> = {
  dashboard: 'Dashboard',
  trends: 'Trend Research',
  content: 'Content Studio',
  publish: 'Publish',
  engagement: 'Engagement Hub',
  analytics: 'Analytics',
}

export default function Header({ activeTab, sampleMode, onSampleModeChange, activeAgentId }: HeaderProps) {
  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="font-serif text-lg font-bold tracking-tight text-foreground">{tabTitles[activeTab]}</h2>
        {activeAgentId && (
          <Badge variant="outline" className="text-xs font-sans animate-pulse">Processing...</Badge>
        )}
      </div>
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={onSampleModeChange} />
          <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-sans cursor-pointer">Sample Data</Label>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <RiNotification3Line size={16} />
        </div>
        <div className="flex items-center gap-2 border border-border px-3 py-1.5">
          <RiTwitterXLine size={14} />
          <span className="text-xs font-sans text-muted-foreground">@connected</span>
          <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
        </div>
      </div>
    </header>
  )
}
