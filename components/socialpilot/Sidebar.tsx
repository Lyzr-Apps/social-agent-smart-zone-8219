'use client'

import React from 'react'
import { RiDashboardLine, RiFireLine, RiEditLine, RiSendPlaneLine, RiChat3Line, RiBarChartLine } from 'react-icons/ri'

export type TabId = 'dashboard' | 'trends' | 'content' | 'publish' | 'engagement' | 'analytics'

interface SidebarProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine size={18} /> },
  { id: 'trends', label: 'Trend Research', icon: <RiFireLine size={18} /> },
  { id: 'content', label: 'Content Studio', icon: <RiEditLine size={18} /> },
  { id: 'publish', label: 'Publish', icon: <RiSendPlaneLine size={18} /> },
  { id: 'engagement', label: 'Engagement Hub', icon: <RiChat3Line size={18} /> },
  { id: 'analytics', label: 'Analytics', icon: <RiBarChartLine size={18} /> },
]

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="w-60 min-h-screen border-r border-border bg-card flex flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="font-serif text-xl font-bold tracking-tight text-foreground leading-tight">SocialPilot</h1>
        <p className="text-xs text-muted-foreground mt-1 font-sans tracking-tight">AI Social Media Manager</p>
      </div>
      <nav className="flex-1 py-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-sans transition-colors text-left ${activeTab === item.id ? 'bg-primary text-primary-foreground font-medium' : 'text-foreground hover:bg-secondary'}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-6 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-xs text-muted-foreground font-sans">System Online</span>
        </div>
      </div>
    </aside>
  )
}
