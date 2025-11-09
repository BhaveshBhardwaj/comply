'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  GitBranch, 
  Network, 
  Search, 
  Upload, 
  Zap,
  Database,
  Brain,
  TrendingUp,
  Sparkles,
  Shield,
  Activity,
  BarChart3,
  RefreshCw,
  Loader2
} from 'lucide-react'

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [testData, setTestData] = useState<any[]>([])
  const [unverifiedReqs, setUnverifiedReqs] = useState<any[]>([])
  const [unimplementedReqs, setUnimplementedReqs] = useState<any[]>([])
  const [failedTests, setFailedTests] = useState<any[]>([])
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [requirements, setRequirements] = useState<any[]>([])
  const [selectedReq, setSelectedReq] = useState('')
  const [report, setReport] = useState('')
  const [connected, setConnected] = useState(false)
  const [stats, setStats] = useState({ total: 0, passed: 0, failed: 0, coverage: 0 })

  // Auto-fetch dashboard data on mount
  useEffect(() => {
    fetchDashboardData()
    checkConnection()
  }, [])

  const checkConnection = async () => {
    try {
      const response = await fetch('/api/dashboard-data')
      setConnected(response.ok)
    } catch {
      setConnected(false)
    }
  }

  // API call handlers (these would connect to your Python backend)
  const loadGoldenSet = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/load-golden-set', { method: 'POST' })
      const data = await response.json()
      alert('Golden Set loaded successfully!')
      await fetchDashboardData()
    } catch (error) {
      console.error('Error loading golden set:', error)
      alert('Error loading golden set')
    }
    setLoading(false)
  }

  const processCustomProject = async (formData: FormData) => {
    setLoading(true)
    try {
      const response = await fetch('/api/process-custom', {
        method: 'POST',
        body: formData
      })
      const data = await response.json()
      alert('Custom project processed successfully!')
      await fetchDashboardData()
    } catch (error) {
      console.error('Error processing project:', error)
      alert('Error processing project')
    }
    setLoading(false)
  }

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard-data')
      const data = await response.json()
      setTestData(data.tests || [])
      setUnverifiedReqs(data.unverifiedReqs || [])
      setUnimplementedReqs(data.unimplementedReqs || [])
      setFailedTests(data.failedTests || [])
      setRequirements(data.requirements || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  const askQuestion = async () => {
    if (!question.trim()) return
    setLoading(true)
    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      })
      const data = await response.json()
      setAnswer(data.answer)
    } catch (error) {
      console.error('Error querying:', error)
      setAnswer('Error processing your question')
    }
    setLoading(false)
  }

  const generateReport = async () => {
    if (!selectedReq) return
    setLoading(true)
    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reqId: selectedReq })
      })
      const data = await response.json()
      setReport(data.report)
    } catch (error) {
      console.error('Error generating report:', error)
      setReport('Error generating report')
    }
    setLoading(false)
  }

  const findSimpleGaps = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/find-simple-gaps', { method: 'POST' })
      const data = await response.json()
      setSuggestions(data.suggestions || [])
    } catch (error) {
      console.error('Error finding gaps:', error)
    }
    setLoading(false)
  }

  const discoverMiningGaps = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/discover-mining-gaps', { method: 'POST' })
      const data = await response.json()
      setSuggestions(data.suggestions || [])
    } catch (error) {
      console.error('Error discovering gaps:', error)
    }
    setLoading(false)
  }

  const approveSuggestion = async (suggestion: any, index: number) => {
    setLoading(true)
    try {
      const response = await fetch('/api/approve-suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestion })
      })
      const data = await response.json()
      if (data.success) {
        setSuggestions(prev => prev.filter((_, i) => i !== index))
        await fetchDashboardData()
        alert('Suggestion applied successfully!')
      }
    } catch (error) {
      console.error('Error approving suggestion:', error)
    }
    setLoading(false)
  }

  const generateGraphVisualization = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/generate-graph', { method: 'POST' })
      const data = await response.json()
      // Open graph in new window or embed
      window.open('/api/view-graph', '_blank')
    } catch (error) {
      console.error('Error generating graph:', error)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl p-2.5 shadow-lg animate-pulse">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Certify AI</h1>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI-Powered Compliance Intelligence
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-green-700">Live</span>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Activity className="h-4 w-4" />
                Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Control Panel */}
        <Card className="mb-8 border-2 border-indigo-100 shadow-xl bg-gradient-to-br from-white to-indigo-50/30">
          <CardHeader>
            <CardTitle className="flex items-center text-xl">
              <div className="p-2 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg mr-3">
                <Zap className="h-5 w-5 text-white" />
              </div>
              Quick Actions
            </CardTitle>
            <CardDescription className="text-base">Load data and manage your compliance project</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Demo Mode */}
              <div className="space-y-4 p-6 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:shadow-lg transition-all duration-300">
                <h3 className="font-semibold text-slate-900 flex items-center text-lg">
                  <FileText className="h-5 w-5 mr-2 text-blue-600" />
                  Demo Mode (Golden Set)
                </h3>
                <p className="text-sm text-slate-600">
                  Uses local golden_set files for a quick demo
                </p>
                <Button 
                  onClick={loadGoldenSet} 
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-6 text-base shadow-lg"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Loading...</>
                  ) : (
                    <>🚀 Load Golden Set Demo</>
                  )}
                </Button>
              </div>

              {/* Custom Project */}
              <div className="space-y-4 p-6 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 hover:shadow-lg transition-all duration-300">
                <h3 className="font-semibold text-slate-900 flex items-center text-lg">
                  <Upload className="h-5 w-5 mr-2 text-purple-600" />
                  Custom Project
                </h3>
                <p className="text-sm text-slate-600">
                  Upload your docs and link a GitHub repo
                </p>
                <Button 
                  variant="outline"
                  className="w-full border-2 border-purple-300 hover:bg-purple-100 font-semibold py-6 text-base"
                  onClick={() => document.getElementById('file-upload-modal')?.classList.remove('hidden')}
                >
                  📤 Upload Files & Process
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="audit" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto">
            <TabsTrigger value="audit">Audit</TabsTrigger>
            <TabsTrigger value="query">Query</TabsTrigger>
            <TabsTrigger value="report">Report</TabsTrigger>
            <TabsTrigger value="ai-engine">AI Engine</TabsTrigger>
            <TabsTrigger value="graph">Graph</TabsTrigger>
          </TabsList>

          {/* Audit Dashboard */}
          <TabsContent value="audit" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <div className="p-2 bg-green-500 rounded-lg mr-2">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                    Test Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-green-700">{testData.length}</div>
                  <p className="text-sm text-green-600 font-medium mt-1">Total tests</p>
                  {testData.length > 0 && (
                    <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                      {testData.slice(0, 5).map((test, i) => (
                        <div key={i} className="text-xs p-2 bg-slate-50 rounded">
                          <div className="font-medium">{test.id}</div>
                          <div className="text-slate-600">{test.status}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2 text-amber-600" />
                    Unverified Reqs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-amber-600">{unverifiedReqs.length}</div>
                  <p className="text-xs text-muted-foreground">Need verification</p>
                  {unverifiedReqs.length > 0 && (
                    <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                      {unverifiedReqs.slice(0, 5).map((req, i) => (
                        <div key={i} className="text-xs p-2 bg-amber-50 rounded">
                          <div className="font-medium">{req.id}</div>
                          <div className="text-slate-600 truncate">{req.text}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <GitBranch className="h-4 w-4 mr-2 text-blue-600" />
                    Unimplemented Reqs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">{unimplementedReqs.length}</div>
                  <p className="text-xs text-muted-foreground">Need implementation</p>
                  {unimplementedReqs.length > 0 && (
                    <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                      {unimplementedReqs.slice(0, 5).map((req, i) => (
                        <div key={i} className="text-xs p-2 bg-blue-50 rounded">
                          <div className="font-medium">{req.id}</div>
                          <div className="text-slate-600 truncate">{req.text}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2 text-red-600" />
                    Failed Tests
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{failedTests.length}</div>
                  <p className="text-xs text-muted-foreground">Verification failures</p>
                  {failedTests.length > 0 && (
                    <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                      {failedTests.slice(0, 5).map((test, i) => (
                        <div key={i} className="text-xs p-2 bg-red-50 rounded">
                          <div className="font-medium">Test: {test.test_id}</div>
                          <div className="text-slate-600">Req: {test.req_id}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Natural Language Query */}
          <TabsContent value="query">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="h-5 w-5 mr-2 text-primary" />
                  Natural Language Query (GraphRAG)
                </CardTitle>
                <CardDescription>
                  Ask questions about your compliance data in plain English
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="e.g., 'What test verifies requirement 002?' or 'Who implemented req 001?'"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && askQuestion()}
                    className="flex-1"
                  />
                  <Button onClick={askQuestion} disabled={loading || !question.trim()}>
                    {loading ? 'Thinking...' : 'Ask'}
                  </Button>
                </div>
                {answer && (
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <p className="text-sm font-medium text-primary mb-2">Answer:</p>
                    <p className="text-slate-700">{answer}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Generative Report */}
          <TabsContent value="report">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-primary" />
                  Generative Compliance Report
                </CardTitle>
                <CardDescription>
                  Generate a detailed compliance summary for any requirement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Requirement:</label>
                  <select
                    className="w-full p-2 border border-input rounded-md bg-background"
                    value={selectedReq}
                    onChange={(e) => setSelectedReq(e.target.value)}
                  >
                    <option value="">Choose a requirement...</option>
                    {requirements.map((req) => (
                      <option key={req.id} value={req.id}>
                        {req.id} - {req.text}
                      </option>
                    ))}
                  </select>
                </div>
                <Button onClick={generateReport} disabled={loading || !selectedReq}>
                  {loading ? 'Generating...' : 'Generate Report'}
                </Button>
                {report && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg prose prose-sm max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: report }} />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Suggestion Engine */}
          <TabsContent value="ai-engine" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <Zap className="h-5 w-5 mr-2 text-amber-600" />
                    Simple Gap Finder
                  </CardTitle>
                  <CardDescription>
                    Find requirements missing test verification
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={findSimpleGaps} disabled={loading} className="w-full">
                    {loading ? 'Searching...' : 'Find & Fix Simple Gaps'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <TrendingUp className="h-5 w-5 mr-2 text-purple-600" />
                    Data Mining Engine
                  </CardTitle>
                  <CardDescription>
                    Discover patterns using Apriori algorithm
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={discoverMiningGaps} disabled={loading} variant="outline" className="w-full">
                    {loading ? 'Mining...' : 'Discover Gaps with Data Mining'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Suggestions Display */}
            {suggestions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>AI Suggestions ({suggestions.length})</CardTitle>
                  <CardDescription>Review and approve suggested fixes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {suggestions.map((suggestion, index) => (
                    <div key={index} className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center space-x-2">
                            <AlertCircle className="h-4 w-4 text-amber-600" />
                            <span className="font-semibold text-sm">Gap Found:</span>
                          </div>
                          <p className="text-sm text-slate-700">
                            Requirement <strong>{suggestion.req_id}</strong> ({suggestion.req_text}) is unverified
                          </p>
                          <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                            <p className="text-sm font-medium text-blue-900 mb-1">AI Suggestion:</p>
                            <p className="text-sm text-blue-800">
                              Create test <strong>{suggestion.test_id}</strong> ({suggestion.test_name}) and link it
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => approveSuggestion(suggestion, index)}
                          disabled={loading}
                          className="ml-4"
                        >
                          ✅ Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Graph Visualization */}
          <TabsContent value="graph">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Network className="h-5 w-5 mr-2 text-primary" />
                  Knowledge Graph Visualization
                </CardTitle>
                <CardDescription>
                  Interactive visualization of your compliance knowledge graph
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={generateGraphVisualization} disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Graph Visualization'}
                </Button>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="text-sm text-slate-600">
                    The graph will open in a new window showing all nodes and relationships in your compliance database.
                  </p>
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-[#FFC72C]"></div>
                      <span>Requirements</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-[#DA291C]"></div>
                      <span>Regulations</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-[#00B2A9]"></div>
                      <span>Tests</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-[#005EB8]"></div>
                      <span>Code Commits</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-[#F58220]"></div>
                      <span>Risks</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
