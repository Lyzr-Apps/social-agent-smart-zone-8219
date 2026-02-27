'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RiArrowUpLine, RiArrowDownLine, RiUserLine, RiHeartLine, RiFileTextLine, RiFireLine, RiSearchLine, RiEditLine, RiBarChartLine, RiChat3Line } from 'react-icons/ri'
import type { TabId } from './Sidebar'

interface DashboardTabProps {
  sampleMode: boolean
  onTabChange: (tab: TabId) => void
}

const sampleMetrics = [
  { label: 'Followers', value: '12,847', change: '+3.2%', up: true, icon: <RiUserLine size={18} /> },
  { label: 'Engagement Rate', value: '4.7%', change: '+0.8%', up: true, icon: <RiHeartLine size={18} /> },
  { label: 'Posts This Week', value: '14', change: '-2', up: false, icon: <RiFileTextLine size={18} /> },
  { label: 'Trending Score', value: '87/100', change: '+12', up: true, icon: <RiFireLine size={18} /> },
]

const samplePosts = [
  { text: 'AI is reshaping how we think about productivity...', likes: 342, retweets: 89, time: '2h ago' },
  { text: 'Thread: 5 underrated tools every founder needs...', likes: 567, retweets: 203, time: '5h ago' },
  { text: 'Hot take: Remote work is not the future. Async work is.', likes: 891, retweets: 312, time: '1d ago' },
]

const sampleActivity = [
  { action: 'Published post', detail: '"AI is reshaping how we..."', time: '2h ago' },
  { action: 'Trend detected', detail: 'AI Agents gaining traction', time: '3h ago' },
  { action: 'Engagement spike', detail: '+45% on thread post', time: '5h ago' },
  { action: 'New follower milestone', detail: 'Reached 12,800 followers', time: '8h ago' },
  { action: 'Analytics report', detail: 'Weekly digest generated', time: '1d ago' },
]

export default function DashboardTab({ sampleMode, onTabChange }: DashboardTabProps) {
  return (
    <div className="p-8 space-y-8">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sampleMode ? sampleMetrics.map((m, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-muted-foreground">{m.icon}</span>
                <Badge variant={m.up ? 'secondary' : 'outline'} className="text-xs font-sans">
                  <span className="flex items-center gap-1">
                    {m.up ? <RiArrowUpLine size={12} /> : <RiArrowDownLine size={12} />}
                    {m.change}
                  </span>
                </Badge>
              </div>
              <p className="text-2xl font-serif font-bold tracking-tight">{m.value}</p>
              <p className="text-xs text-muted-foreground mt-1 font-sans">{m.label}</p>
            </CardContent>
          </Card>
        )) : (
          [0,1,2,3].map((i) => (
            <Card key={i} className="border border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-5 h-5 bg-muted rounded" />
                  <div className="w-12 h-4 bg-muted rounded" />
                </div>
                <div className="w-16 h-7 bg-muted rounded mt-2" />
                <div className="w-20 h-3 bg-muted rounded mt-2" />
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Posts */}
        <div className="lg:col-span-2">
          <Card className="border border-border">
            <CardHeader className="p-6 pb-4">
              <CardTitle className="font-serif text-base font-bold tracking-tight">Recent Posts</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              {sampleMode ? (
                <div className="space-y-4">
                  {samplePosts.map((post, i) => (
                    <div key={i} className="border-b border-border pb-4 last:border-0 last:pb-0">
                      <p className="text-sm font-sans leading-relaxed">{post.text}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-muted-foreground font-sans flex items-center gap-1"><RiHeartLine size={12} /> {post.likes}</span>
                        <span className="text-xs text-muted-foreground font-sans">{post.retweets} retweets</span>
                        <span className="text-xs text-muted-foreground font-sans ml-auto">{post.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground font-sans">No recent posts. Head to Content Studio to create content.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <div>
          <Card className="border border-border">
            <CardHeader className="p-6 pb-4">
              <CardTitle className="font-serif text-base font-bold tracking-tight">Activity Feed</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              {sampleMode ? (
                <div className="space-y-3">
                  {sampleActivity.map((a, i) => (
                    <div key={i} className="flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0">
                      <div className="w-1.5 h-1.5 rounded-full bg-foreground mt-2 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-sans font-medium">{a.action}</p>
                        <p className="text-xs text-muted-foreground font-sans">{a.detail}</p>
                        <p className="text-xs text-muted-foreground font-sans mt-0.5">{a.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground font-sans">No recent activity.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card className="border border-border">
        <CardHeader className="p-6 pb-4">
          <CardTitle className="font-serif text-base font-bold tracking-tight">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => onTabChange('trends')} className="text-xs font-sans gap-2">
              <RiSearchLine size={14} /> Research Trends
            </Button>
            <Button variant="outline" onClick={() => onTabChange('content')} className="text-xs font-sans gap-2">
              <RiEditLine size={14} /> Create Content
            </Button>
            <Button variant="outline" onClick={() => onTabChange('engagement')} className="text-xs font-sans gap-2">
              <RiChat3Line size={14} /> Check Engagement
            </Button>
            <Button variant="outline" onClick={() => onTabChange('analytics')} className="text-xs font-sans gap-2">
              <RiBarChartLine size={14} /> View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
