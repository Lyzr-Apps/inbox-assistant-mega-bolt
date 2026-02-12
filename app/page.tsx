'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Mail, CheckSquare, RefreshCw, Clock, User, FileText, AlertCircle, CheckCircle2 } from 'lucide-react'

const AGENT_ID = '698dbbf0b4f61a374a07c316'

const THEME_VARS = {
  '--background': '35 29% 95%',
  '--foreground': '30 22% 14%',
  '--card': '35 29% 92%',
  '--primary': '27 61% 26%',
  '--primary-foreground': '35 29% 98%',
  '--accent': '43 75% 38%',
  '--border': '27 61% 26%',
  '--muted': '35 15% 85%',
  '--muted-foreground': '30 20% 45%'
} as React.CSSProperties

interface EmailSummary {
  sender: string
  subject: string
  summary: string
  timestamp: string
}

interface ActionItem {
  task: string
  deadline: string
  source_email: string
}

interface DigestResult {
  email_summaries: EmailSummary[]
  action_items: ActionItem[]
  total_emails: number
  total_actions: number
}

interface DigestResponse {
  response: {
    result: DigestResult
    message?: string
  }
  success: boolean
}

function SampleEmailSummaryCard({ index }: { index: number }) {
  const samples = [
    {
      sender: 'Sarah Chen (sarah.chen@company.com)',
      subject: 'Q1 Marketing Campaign Performance Review',
      summary: 'Sarah shared the Q1 marketing metrics showing a 34% increase in engagement rates. The email campaign outperformed projections by 12%. She recommends expanding the social media budget for Q2.',
      timestamp: '2026-02-12 09:15 AM'
    },
    {
      sender: 'Michael Rodriguez (m.rodriguez@vendor.io)',
      subject: 'Project Timeline Update - Phase 2 Deliverables',
      summary: 'Michael provided an update on the development timeline. Phase 2 is on track for completion by Feb 28th. He flagged a potential dependency issue with the API integration that needs attention.',
      timestamp: '2026-02-12 08:42 AM'
    },
    {
      sender: 'LinkedIn Notifications (notifications@linkedin.com)',
      subject: 'Your weekly network update',
      summary: 'Weekly summary of connections and profile views. 3 people viewed your profile this week. 2 new connection requests pending. Recommended post: "The Future of Remote Work" by Industry Expert.',
      timestamp: '2026-02-12 07:30 AM'
    }
  ]

  const sample = samples[index % samples.length]

  return (
    <Card className="p-4 bg-card border-border hover:shadow-md transition-all duration-300">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <User className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="text-sm font-medium text-foreground tracking-wide truncate">{sample.sender}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
            <Clock className="w-3 h-3" />
            <span>{sample.timestamp}</span>
          </div>
        </div>

        <h3 className="text-base font-serif font-semibold text-foreground leading-relaxed">
          {sample.subject}
        </h3>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {sample.summary}
        </p>
      </div>
    </Card>
  )
}

function SampleActionItem({ index, completed, onToggle }: { index: number; completed: boolean; onToggle: () => void }) {
  const samples = [
    {
      task: 'Review and approve Q2 social media budget proposal',
      deadline: '2026-02-15',
      source_email: 'Q1 Marketing Campaign Performance Review'
    },
    {
      task: 'Address API integration dependency issue before Phase 2 deadline',
      deadline: '2026-02-20',
      source_email: 'Project Timeline Update - Phase 2 Deliverables'
    },
    {
      task: 'Respond to 2 pending LinkedIn connection requests',
      deadline: '2026-02-14',
      source_email: 'Your weekly network update'
    }
  ]

  const item = samples[index % samples.length]

  return (
    <div className={`p-3 rounded-lg border border-border bg-background transition-all duration-300 ${completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={onToggle}
          className="mt-0.5 flex-shrink-0"
        >
          {completed ? (
            <CheckCircle2 className="w-5 h-5 text-accent" />
          ) : (
            <div className="w-5 h-5 rounded border-2 border-primary hover:bg-primary/10 transition-colors" />
          )}
        </button>

        <div className="flex-1 space-y-2">
          <p className={`text-sm font-medium leading-relaxed ${completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
            {item.task}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="bg-muted/50 text-muted-foreground border-border">
              <Clock className="w-3 h-3 mr-1" />
              {item.deadline}
            </Badge>

            <span className="text-muted-foreground truncate">
              From: {item.source_email}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<DigestResponse | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info'>('info')
  const [useSampleData, setUseSampleData] = useState(false)
  const [completedTasks, setCompletedTasks] = useState<Set<number>>(new Set())

  const handleGenerateDigest = async () => {
    setIsLoading(true)
    setStatusMessage('Connecting to Gmail and fetching emails...')
    setStatusType('info')

    try {
      const response = await callAIAgent(
        "Generate today's email digest from my Gmail inbox",
        AGENT_ID
      )

      if (response.success) {
        setResult(response as DigestResponse)
        setStatusMessage('Digest generated successfully!')
        setStatusType('success')
        setCompletedTasks(new Set())
      } else {
        setStatusMessage('Failed to generate digest. Please try again.')
        setStatusType('error')
      }
    } catch (error) {
      setStatusMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`)
      setStatusType('error')
    } finally {
      setIsLoading(false)
    }
  }

  const toggleTaskCompletion = (index: number) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }

  const emailSummaries = useSampleData
    ? [0, 1, 2]
    : (Array.isArray(result?.response?.result?.email_summaries) ? result.response.result.email_summaries : [])

  const actionItems = useSampleData
    ? [0, 1, 2]
    : (Array.isArray(result?.response?.result?.action_items) ? result.response.result.action_items : [])

  const totalEmails = useSampleData ? 3 : (result?.response?.result?.total_emails ?? 0)
  const totalActions = useSampleData ? 3 : (result?.response?.result?.total_actions ?? 0)
  const completedCount = completedTasks.size

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground tracking-wide">
                Email Digest Assistant
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AI-powered email summaries and actionable task extraction from your Gmail inbox
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-sm font-medium text-foreground">Sample Data</span>
                <button
                  onClick={() => setUseSampleData(!useSampleData)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    useSampleData ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-primary-foreground transition-transform ${
                      useSampleData ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </label>

              <Badge variant="outline" className="bg-card text-foreground border-border px-3 py-1">
                <Mail className="w-4 h-4 mr-2" />
                Gmail Connected
              </Badge>
            </div>
          </div>

          {/* Stats Bar */}
          {(totalEmails > 0 || totalActions > 0 || useSampleData) && (
            <div className="flex items-center gap-4 flex-wrap">
              <Badge className="bg-primary text-primary-foreground px-4 py-2 text-sm font-medium tracking-wide">
                <Mail className="w-4 h-4 mr-2" />
                {totalEmails} Emails
              </Badge>

              <Badge className="bg-accent text-primary-foreground px-4 py-2 text-sm font-medium tracking-wide">
                <CheckSquare className="w-4 h-4 mr-2" />
                {totalActions} Action Items
              </Badge>

              {totalActions > 0 && (
                <Badge variant="outline" className="bg-card text-muted-foreground border-border px-4 py-2 text-sm">
                  {completedCount} of {totalActions} completed
                </Badge>
              )}
            </div>
          )}

          {/* Generate Button */}
          <div className="flex items-center gap-4">
            <Button
              onClick={handleGenerateDigest}
              disabled={isLoading}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium tracking-wide px-6 py-2 rounded-lg shadow-md transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Digest...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Generate Today's Digest
                </>
              )}
            </Button>

            {statusMessage && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                statusType === 'success' ? 'bg-accent/10 text-accent' :
                statusType === 'error' ? 'bg-red-100 text-red-800' :
                'bg-muted text-muted-foreground'
              }`}>
                {statusType === 'success' && <CheckCircle2 className="w-4 h-4" />}
                {statusType === 'error' && <AlertCircle className="w-4 h-4" />}
                {statusType === 'info' && <Loader2 className="w-4 h-4 animate-spin" />}
                <span className="text-sm font-medium">{statusMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        {(emailSummaries.length > 0 || actionItems.length > 0) ? (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

            {/* Left Column - Email Summaries (60%) */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-serif font-semibold text-foreground tracking-wide">
                  Email Summaries
                </h2>
              </div>

              <ScrollArea className="h-[calc(100vh-20rem)]">
                <div className="space-y-4 pr-4">
                  {useSampleData ? (
                    emailSummaries.map((_, index) => (
                      <SampleEmailSummaryCard key={index} index={index} />
                    ))
                  ) : (
                    emailSummaries.map((email, index) => (
                      <Card key={index} className="p-4 bg-card border-border hover:shadow-md transition-all duration-300">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <User className="w-4 h-4 text-primary flex-shrink-0" />
                              <span className="text-sm font-medium text-foreground tracking-wide truncate">
                                {email.sender}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
                              <Clock className="w-3 h-3" />
                              <span>{email.timestamp}</span>
                            </div>
                          </div>

                          <h3 className="text-base font-serif font-semibold text-foreground leading-relaxed">
                            {email.subject}
                          </h3>

                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {email.summary}
                          </p>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Right Column - Action Items (40%) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-accent" />
                <h2 className="text-xl font-serif font-semibold text-foreground tracking-wide">
                  Action Items
                </h2>
              </div>

              <ScrollArea className="h-[calc(100vh-20rem)]">
                <div className="space-y-3 pr-4">
                  {useSampleData ? (
                    actionItems.map((_, index) => (
                      <SampleActionItem
                        key={index}
                        index={index}
                        completed={completedTasks.has(index)}
                        onToggle={() => toggleTaskCompletion(index)}
                      />
                    ))
                  ) : (
                    actionItems.map((item, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border border-border bg-background transition-all duration-300 ${
                          completedTasks.has(index) ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleTaskCompletion(index)}
                            className="mt-0.5 flex-shrink-0"
                          >
                            {completedTasks.has(index) ? (
                              <CheckCircle2 className="w-5 h-5 text-accent" />
                            ) : (
                              <div className="w-5 h-5 rounded border-2 border-primary hover:bg-primary/10 transition-colors" />
                            )}
                          </button>

                          <div className="flex-1 space-y-2">
                            <p className={`text-sm font-medium leading-relaxed ${
                              completedTasks.has(index) ? 'line-through text-muted-foreground' : 'text-foreground'
                            }`}>
                              {item.task}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <Badge variant="outline" className="bg-muted/50 text-muted-foreground border-border">
                                <Clock className="w-3 h-3 mr-1" />
                                {item.deadline}
                              </Badge>

                              <span className="text-muted-foreground truncate">
                                From: {item.source_email}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        ) : (
          <Card className="p-12 bg-card border-border text-center">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Mail className="w-8 h-8 text-primary" />
              </div>

              <h3 className="text-xl font-serif font-semibold text-foreground tracking-wide">
                No Digest Generated Yet
              </h3>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Click "Generate Today's Digest" to fetch and analyze your Gmail inbox. The AI will summarize all emails and extract actionable tasks with deadlines.
              </p>

              <p className="text-xs text-muted-foreground">
                Or toggle "Sample Data" above to see how the digest will look.
              </p>
            </div>
          </Card>
        )}

        {/* Agent Info */}
        <Card className="p-4 bg-card border-border">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-sm font-medium text-foreground tracking-wide">
                Powered by Email Digest Agent
              </span>
            </div>

            <div className="text-xs text-muted-foreground font-mono">
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Processing...
                </span>
              ) : (
                <span>Agent ID: {AGENT_ID}</span>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
