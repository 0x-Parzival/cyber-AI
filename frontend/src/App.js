import { useState, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import { Shield, Activity, AlertTriangle, FileText, Network, Settings, BookOpen, Eye, Play, CheckCircle, XCircle, Clock, ChevronRight, Server, Database, Lock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [rules, setRules] = useState([]);
  const [logSources, setLogSources] = useState([]);
  const [playbooks, setPlaybooks] = useState([]);
  const [connectors, setConnectors] = useState([]);
  const [assets, setAssets] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch dashboard stats
  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (e) {
      console.error("Error fetching stats:", e);
    }
  };

  // Fetch alerts
  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${API}/alerts?limit=50`);
      setAlerts(response.data);
    } catch (e) {
      console.error("Error fetching alerts:", e);
    }
  };

  // Fetch rules
  const fetchRules = async () => {
    try {
      const response = await axios.get(`${API}/rules`);
      setRules(response.data);
    } catch (e) {
      console.error("Error fetching rules:", e);
    }
  };

  // Fetch log sources
  const fetchLogSources = async () => {
    try {
      const response = await axios.get(`${API}/log-sources`);
      setLogSources(response.data);
    } catch (e) {
      console.error("Error fetching log sources:", e);
    }
  };

  // Fetch playbooks
  const fetchPlaybooks = async () => {
    try {
      const response = await axios.get(`${API}/playbooks`);
      setPlaybooks(response.data);
    } catch (e) {
      console.error("Error fetching playbooks:", e);
    }
  };

  // Fetch connectors
  const fetchConnectors = async () => {
    try {
      const response = await axios.get(`${API}/connectors`);
      setConnectors(response.data);
    } catch (e) {
      console.error("Error fetching connectors:", e);
    }
  };

  // Fetch assets
  const fetchAssets = async () => {
    try {
      const response = await axios.get(`${API}/assets`);
      setAssets(response.data);
    } catch (e) {
      console.error("Error fetching assets:", e);
    }
  };

  // Generate sample alerts
  const generateSampleAlerts = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/simulate/generate-alerts`);
      toast.success("Sample alerts generated successfully");
      fetchAlerts();
      fetchStats();
    } catch (e) {
      toast.error("Failed to generate alerts");
    } finally {
      setLoading(false);
    }
  };

  // Update alert status
  const updateAlertStatus = async (alertId, status) => {
    try {
      await axios.patch(`${API}/alerts/${alertId}`, { status });
      toast.success(`Alert status updated to ${status}`);
      fetchAlerts();
    } catch (e) {
      toast.error("Failed to update alert status");
    }
  };

  // Create detection rule
  const createRule = async (ruleData) => {
    try {
      await axios.post(`${API}/rules`, ruleData);
      toast.success("Detection rule created successfully");
      fetchRules();
    } catch (e) {
      toast.error("Failed to create rule");
    }
  };

  // Create log source
  const createLogSource = async (sourceData) => {
    try {
      await axios.post(`${API}/log-sources`, sourceData);
      toast.success("Log source added successfully");
      fetchLogSources();
    } catch (e) {
      toast.error("Failed to add log source");
    }
  };

  // Create connector
  const createConnector = async (connectorData) => {
    try {
      await axios.post(`${API}/connectors`, connectorData);
      toast.success("Connector created successfully");
      fetchConnectors();
    } catch (e) {
      toast.error("Failed to create connector");
    }
  };

  useEffect(() => {
    fetchStats();
    fetchAlerts();
    fetchRules();
    fetchLogSources();
    fetchPlaybooks();
    fetchConnectors();
    fetchAssets();

    // Auto-refresh alerts every 10 seconds
    const interval = setInterval(() => {
      fetchAlerts();
      fetchStats();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "critical": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-blue-500";
      case "info": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  const getSeverityTextColor = (severity) => {
    switch (severity) {
      case "critical": return "text-red-600";
      case "high": return "text-orange-600";
      case "medium": return "text-yellow-600";
      case "low": return "text-blue-600";
      case "info": return "text-gray-600";
      default: return "text-gray-600";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "new": return <Clock className="w-4 h-4" />;
      case "investigating": return <Eye className="w-4 h-4" />;
      case "contained": return <Lock className="w-4 h-4" />;
      case "resolved": return <CheckCircle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-teal-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3" data-testid="header-logo">
              <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2.5 rounded-xl shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>CYBER-SENTINEL-IDS</h1>
                <p className="text-xs text-slate-600">Intrusion Detection & Response Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                <Activity className="w-3 h-3 mr-1" />
                System Active
              </Badge>
              <Button 
                onClick={generateSampleAlerts} 
                disabled={loading}
                variant="outline"
                size="sm"
                data-testid="generate-alerts-btn"
                className="hover:bg-cyan-50 hover:text-cyan-700 hover:border-cyan-300"
              >
                <Play className="w-4 h-4 mr-2" />
                Generate Sample Alerts
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/70 backdrop-blur-sm p-1.5 rounded-xl shadow-sm border border-slate-200">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white rounded-lg" data-testid="tab-dashboard">
              <Activity className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="alerts" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white rounded-lg" data-testid="tab-alerts">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Alerts
            </TabsTrigger>
            <TabsTrigger value="rules" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white rounded-lg" data-testid="tab-rules">
              <FileText className="w-4 h-4 mr-2" />
              Detection Rules
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white rounded-lg" data-testid="tab-logs">
              <Database className="w-4 h-4 mr-2" />
              Log Sources
            </TabsTrigger>
            <TabsTrigger value="playbooks" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white rounded-lg" data-testid="tab-playbooks">
              <BookOpen className="w-4 h-4 mr-2" />
              Playbooks
            </TabsTrigger>
            <TabsTrigger value="architecture" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white rounded-lg" data-testid="tab-architecture">
              <Network className="w-4 h-4 mr-2" />
              Architecture
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6" data-testid="dashboard-content">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white/70 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all duration-300" data-testid="stat-total-alerts">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">Total Alerts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-slate-900">{stats?.total_alerts || 0}</div>
                  <p className="text-xs text-slate-500 mt-2">Last 24 hours</p>
                </CardContent>
              </Card>

              <Card className="bg-white/70 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all duration-300" data-testid="stat-critical-alerts">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">Critical Alerts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">{stats?.critical_alerts || 0}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="destructive" className="text-xs">Requires Attention</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/70 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all duration-300" data-testid="stat-active-rules">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">Active Rules</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-cyan-600">{stats?.active_rules || 0}</div>
                  <p className="text-xs text-slate-500 mt-2">Detection engines running</p>
                </CardContent>
              </Card>

              <Card className="bg-white/70 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all duration-300" data-testid="stat-log-sources">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">Log Sources</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-teal-600">{stats?.log_sources || 0}</div>
                  <p className="text-xs text-slate-500 mt-2">Active data ingestion</p>
                </CardContent>
              </Card>
            </div>

            {/* Alert Severity Breakdown */}
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Alert Severity Distribution</CardTitle>
                <CardDescription>Current threat landscape overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-2xl font-bold text-red-600">{stats?.critical_alerts || 0}</div>
                    <div className="text-xs text-red-700 mt-1 uppercase font-semibold">Critical</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="text-2xl font-bold text-orange-600">{stats?.high_alerts || 0}</div>
                    <div className="text-xs text-orange-700 mt-1 uppercase font-semibold">High</div>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="text-2xl font-bold text-yellow-600">{stats?.medium_alerts || 0}</div>
                    <div className="text-xs text-yellow-700 mt-1 uppercase font-semibold">Medium</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-2xl font-bold text-blue-600">{stats?.low_alerts || 0}</div>
                    <div className="text-xs text-blue-700 mt-1 uppercase font-semibold">Low</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-2xl font-bold text-slate-600">{(stats?.total_alerts || 0) - (stats?.critical_alerts || 0) - (stats?.high_alerts || 0) - (stats?.medium_alerts || 0) - (stats?.low_alerts || 0)}</div>
                    <div className="text-xs text-slate-700 mt-1 uppercase font-semibold">Info</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Alerts Preview */}
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Recent Alerts</CardTitle>
                    <CardDescription>Latest security events detected</CardDescription>
                  </div>
                  <Button 
                    onClick={() => setActiveTab("alerts")} 
                    variant="outline" 
                    size="sm"
                    className="hover:bg-cyan-50 hover:text-cyan-700"
                  >
                    View All <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {alerts.slice(0, 5).map((alert) => (
                      <div 
                        key={alert.id} 
                        className="p-4 bg-white rounded-lg border border-slate-200 hover:shadow-md transition-all duration-200 cursor-pointer"
                        onClick={() => setSelectedAlert(alert)}
                        data-testid={`alert-card-${alert.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={`${getSeverityColor(alert.severity)} text-white`}>
                                {alert.severity.toUpperCase()}
                              </Badge>
                              <span className="text-xs text-slate-500">
                                {new Date(alert.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <h4 className="font-semibold text-slate-900 mb-1">{alert.title}</h4>
                            <p className="text-sm text-slate-600">{alert.description}</p>
                            {alert.source_ip && (
                              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                                <span>Source: <span className="font-mono text-slate-700">{alert.source_ip}</span></span>
                                {alert.dest_ip && (
                                  <span>Dest: <span className="font-mono text-slate-700">{alert.dest_ip}</span></span>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(alert.status)}
                            <span className="text-xs text-slate-600 capitalize">{alert.status}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-6" data-testid="alerts-content">
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Alert Management</CardTitle>
                    <CardDescription>Monitor and respond to security events</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Select defaultValue="all">
                      <SelectTrigger className="w-[150px]" data-testid="filter-severity">
                        <SelectValue placeholder="Filter by severity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Severities</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {alerts.map((alert) => (
                      <div 
                        key={alert.id} 
                        className="p-5 bg-white rounded-lg border border-slate-200 hover:shadow-lg transition-all duration-200"
                        data-testid={`alert-detail-${alert.id}`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${getSeverityColor(alert.severity)}`}></div>
                            <Badge className={`${getSeverityColor(alert.severity)} text-white`}>
                              {alert.severity.toUpperCase()}
                            </Badge>
                            <span className="text-xs text-slate-500">
                              {new Date(alert.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              Confidence: {(alert.confidence * 100).toFixed(0)}%
                            </Badge>
                          </div>
                        </div>
                        
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">{alert.title}</h3>
                        <p className="text-sm text-slate-600 mb-3">{alert.description}</p>
                        
                        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                          {alert.source_ip && (
                            <div>
                              <span className="text-slate-500">Source IP:</span>
                              <span className="ml-2 font-mono text-slate-900">{alert.source_ip}</span>
                            </div>
                          )}
                          {alert.dest_ip && (
                            <div>
                              <span className="text-slate-500">Destination IP:</span>
                              <span className="ml-2 font-mono text-slate-900">{alert.dest_ip}</span>
                            </div>
                          )}
                          <div>
                            <span className="text-slate-500">Event Type:</span>
                            <span className="ml-2 font-semibold text-slate-900">{alert.event_type}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Status:</span>
                            <span className="ml-2 capitalize text-slate-900">{alert.status}</span>
                          </div>
                        </div>
                        
                        {alert.tags && alert.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {alert.tags.map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        
                        <Separator className="my-3" />
                        
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateAlertStatus(alert.id, "investigating")}
                            disabled={alert.status === "investigating"}
                            data-testid={`btn-investigate-${alert.id}`}
                            className="hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Investigate
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateAlertStatus(alert.id, "contained")}
                            disabled={alert.status === "contained"}
                            data-testid={`btn-contain-${alert.id}`}
                            className="hover:bg-orange-50 hover:text-orange-700"
                          >
                            <Lock className="w-4 h-4 mr-2" />
                            Contain
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateAlertStatus(alert.id, "resolved")}
                            disabled={alert.status === "resolved"}
                            data-testid={`btn-resolve-${alert.id}`}
                            className="hover:bg-green-50 hover:text-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Resolve
                          </Button>
                        </div>
                      </div>
                    ))}
                    {alerts.length === 0 && (
                      <div className="text-center py-12 text-slate-500">
                        <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No alerts found. Generate sample alerts to get started.</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Detection Rules Tab */}
          <TabsContent value="rules" className="space-y-6" data-testid="rules-content">
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Detection Rules</CardTitle>
                    <CardDescription>Manage Sigma, YARA, and custom detection rules</CardDescription>
                  </div>
                  <CreateRuleDialog onCreate={createRule} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rules.map((rule) => (
                    <div key={rule.id} className="p-4 bg-white rounded-lg border border-slate-200" data-testid={`rule-card-${rule.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-slate-900">{rule.name}</h4>
                            <Badge variant="outline" className="text-xs">{rule.rule_type.toUpperCase()}</Badge>
                            <Badge className={`${getSeverityColor(rule.severity)} text-white text-xs`}>
                              {rule.severity.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{rule.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {rule.tags.map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                        <Switch checked={rule.enabled} />
                      </div>
                    </div>
                  ))}
                  {rules.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No detection rules configured yet.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Log Sources Tab */}
          <TabsContent value="logs" className="space-y-6" data-testid="logs-content">
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Log Source Management</CardTitle>
                    <CardDescription>Configure data ingestion from various sources</CardDescription>
                  </div>
                  <CreateLogSourceDialog onCreate={createLogSource} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {logSources.map((source) => (
                    <Card key={source.id} className="bg-gradient-to-br from-white to-slate-50" data-testid={`log-source-${source.id}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">{source.name}</CardTitle>
                          <Badge variant={source.status === "active" ? "default" : "secondary"} className="text-xs">
                            {source.status}
                          </Badge>
                        </div>
                        <CardDescription className="text-xs uppercase font-semibold">{source.source_type}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-slate-600">Events Ingested:</span>
                            <span className="font-semibold">{source.events_ingested.toLocaleString()}</span>
                          </div>
                          {source.last_ingested && (
                            <div className="text-xs text-slate-500">
                              Last: {new Date(source.last_ingested).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {logSources.length === 0 && (
                    <div className="col-span-3 text-center py-12 text-slate-500">
                      <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No log sources configured yet.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Playbooks Tab */}
          <TabsContent value="playbooks" className="space-y-6" data-testid="playbooks-content">
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Response Playbooks</CardTitle>
                <CardDescription>Automated response procedures with human approval workflows</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-6 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border border-cyan-200">
                    <div className="flex items-start gap-4">
                      <div className="bg-cyan-500 p-3 rounded-lg">
                        <Zap className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 mb-2">Credential Compromise Response</h4>
                        <p className="text-sm text-slate-600 mb-3">Automated response for detected credential theft or abuse</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Revoke compromised API keys</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Force password reset for affected accounts</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Notify security team via PagerDuty</span>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Requires Approval</Badge>
                          <Badge variant="secondary" className="text-xs">Auto-Execute: OFF</Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg border border-orange-200">
                    <div className="flex items-start gap-4">
                      <div className="bg-orange-500 p-3 rounded-lg">
                        <Lock className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 mb-2">Container Isolation</h4>
                        <p className="text-sm text-slate-600 mb-3">Isolate compromised containers from the network</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Remove network policies from compromised pods</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Capture forensic snapshot</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Create incident ticket in ServiceNow</span>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Requires Approval</Badge>
                          <Badge variant="secondary" className="text-xs">Confidence Threshold: 0.85</Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                    <div className="flex items-start gap-4">
                      <div className="bg-purple-500 p-3 rounded-lg">
                        <Server className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 mb-2">Web Shell Detection Response</h4>
                        <p className="text-sm text-slate-600 mb-3">Remove malicious files and block attacker IP</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Quarantine malicious file</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Update firewall rules to block source IP</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>Collect evidence and create timeline</span>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Requires Approval</Badge>
                          <Badge variant="secondary" className="text-xs">Multi-Signal Required</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Architecture Tab */}
          <TabsContent value="architecture" className="space-y-6" data-testid="architecture-content">
            <Card className="bg-white/70 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Architecture Overview</CardTitle>
                <CardDescription>System design and third-party integration documentation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Architecture Diagram */}
                <div className="bg-gradient-to-br from-slate-100 to-blue-100 p-8 rounded-xl border border-slate-300">
                  <h3 className="text-lg font-semibold mb-4 text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>System Architecture</h3>
                  <div className="space-y-4">
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                      <h4 className="font-semibold text-cyan-700 mb-3">1. Data Ingestion Layer</h4>
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-cyan-500" />
                          <span><strong>Sources:</strong> Pcap files, NetFlow/IPFIX, Syslogs, WAF logs, EDR telemetry, Cloud audit logs (CloudTrail/Activity)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-cyan-500" />
                          <span><strong>Connectors:</strong> Read-only access via S3/Blob Storage, Elastic APIs, Kafka consumers</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-cyan-500" />
                          <span><strong>Normalization:</strong> Convert to canonical schema with observables and metadata</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm">
                      <h4 className="font-semibold text-teal-700 mb-3">2. Detection Engine</h4>
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-teal-500" />
                          <span><strong>Signature-Based:</strong> Suricata/Snort rules, Sigma rules for SIEM events</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-teal-500" />
                          <span><strong>ML Models:</strong> Autoencoders for anomaly detection, transformers for sequence analysis</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-teal-500" />
                          <span><strong>Graph Analysis:</strong> Graph neural networks for lateral movement detection</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-teal-500" />
                          <span><strong>Risk Scoring:</strong> Composite confidence score (0-1) with evidence attribution</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm">
                      <h4 className="font-semibold text-orange-700 mb-3">3. Response Orchestration</h4>
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-orange-500" />
                          <span><strong>SOAR Integration:</strong> StackStorm, Splunk SOAR, or custom orchestration</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-orange-500" />
                          <span><strong>Human Approval:</strong> Configurable confidence threshold with approval workflow</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-orange-500" />
                          <span><strong>Actions:</strong> Firewall rules, API key revocation, container isolation, incident tickets</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-orange-500" />
                          <span><strong>Audit Trail:</strong> Immutable logging of all decisions and actions</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm">
                      <h4 className="font-semibold text-purple-700 mb-3">4. Storage & Search</h4>
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-purple-500" />
                          <span><strong>Backends:</strong> ElasticSearch/OpenSearch, Splunk, BigQuery, TimescaleDB</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-purple-500" />
                          <span><strong>Evidence Store:</strong> S3/Blob Storage for raw logs, pcaps, and forensic snapshots</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-purple-500" />
                          <span><strong>Retention:</strong> Configurable policies based on compliance requirements</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Third-Party Connectors */}
                <Card className="bg-gradient-to-br from-white to-teal-50">
                  <CardHeader>
                    <CardTitle className="text-base">Third-Party Connector Templates</CardTitle>
                    <CardDescription>Pre-configured integration examples</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CreateConnectorDialog onCreate={createConnector} />
                    <div className="mt-4 space-y-3">
                      {connectors.map((connector) => (
                        <div key={connector.id} className="p-4 bg-white rounded-lg border border-slate-200" data-testid={`connector-${connector.id}`}>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="font-semibold text-slate-900">{connector.name}</h5>
                              <p className="text-xs text-slate-600 uppercase mt-1">{connector.connector_type}</p>
                            </div>
                            <Badge variant={connector.status === "connected" ? "default" : "secondary"}>
                              {connector.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Deployment Guide */}
                <Card className="bg-gradient-to-br from-white to-blue-50">
                  <CardHeader>
                    <CardTitle className="text-base">Deployment Guide</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-cyan-500 text-white rounded-full flex items-center justify-center font-bold">1</div>
                        <div>
                          <h5 className="font-semibold text-slate-900">Sandbox Environment</h5>
                          <p className="text-sm text-slate-600">Deploy in isolated testbed with synthetic data for validation</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-cyan-500 text-white rounded-full flex items-center justify-center font-bold">2</div>
                        <div>
                          <h5 className="font-semibold text-slate-900">Staging with Read-Only Access</h5>
                          <p className="text-sm text-slate-600">Connect to production data sources in observe-only mode</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-cyan-500 text-white rounded-full flex items-center justify-center font-bold">3</div>
                        <div>
                          <h5 className="font-semibold text-slate-900">Tuning & False Positive Reduction</h5>
                          <p className="text-sm text-slate-600">Adjust detection thresholds and rule pruning based on baseline</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-cyan-500 text-white rounded-full flex items-center justify-center font-bold">4</div>
                        <div>
                          <h5 className="font-semibold text-slate-900">Production with Approval Workflows</h5>
                          <p className="text-sm text-slate-600">Enable automated responses with human approval gates</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Safety & Compliance */}
                <Card className="bg-gradient-to-br from-green-50 to-teal-50 border-green-200">
                  <CardHeader>
                    <CardTitle className="text-base text-green-900">Safety, Ethics & Legal Compliance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700"><strong>Authorization:</strong> Operate only in explicitly authorized environments with signed approval</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700"><strong>Defensive Only:</strong> No exploit generation or offensive actions against third parties</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700"><strong>Immutable Audit Trail:</strong> Every action logged with evidence, timestamps, and rationale</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700"><strong>Privacy Controls:</strong> PII redaction, data retention policies, regional compliance (GDPR, HIPAA)</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700"><strong>Least Privilege:</strong> Minimal scopes for all connectors and API integrations</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Create Rule Dialog Component
function CreateRuleDialog({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    rule_type: "sigma",
    severity: "medium",
    rule_content: "",
    enabled: true,
    tags: []
  });

  const handleSubmit = () => {
    onCreate(formData);
    setOpen(false);
    setFormData({
      name: "",
      description: "",
      rule_type: "sigma",
      severity: "medium",
      rule_content: "",
      enabled: true,
      tags: []
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" data-testid="create-rule-btn">
          Create Rule
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Detection Rule</DialogTitle>
          <DialogDescription>Add a new Sigma, YARA, or custom detection rule</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="rule-name">Rule Name</Label>
            <Input 
              id="rule-name" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Suspicious PowerShell Activity"
              data-testid="input-rule-name"
            />
          </div>
          <div>
            <Label htmlFor="rule-description">Description</Label>
            <Textarea 
              id="rule-description" 
              value={formData.description} 
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Detects encoded PowerShell commands that may indicate malicious activity"
              data-testid="input-rule-description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="rule-type">Rule Type</Label>
              <Select value={formData.rule_type} onValueChange={(value) => setFormData({...formData, rule_type: value})}>
                <SelectTrigger data-testid="select-rule-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sigma">Sigma</SelectItem>
                  <SelectItem value="yara">YARA</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="severity">Severity</Label>
              <Select value={formData.severity} onValueChange={(value) => setFormData({...formData, severity: value})}>
                <SelectTrigger data-testid="select-rule-severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="rule-content">Rule Content</Label>
            <Textarea 
              id="rule-content" 
              value={formData.rule_content} 
              onChange={(e) => setFormData({...formData, rule_content: e.target.value})}
              placeholder="Enter rule definition (Sigma YAML, YARA rule, or custom logic)"
              className="font-mono text-xs h-32"
              data-testid="input-rule-content"
            />
          </div>
          <Button onClick={handleSubmit} className="w-full bg-cyan-500 hover:bg-cyan-600" data-testid="submit-rule-btn">
            Create Rule
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Create Log Source Dialog Component
function CreateLogSourceDialog({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    source_type: "syslog",
    config: {}
  });

  const handleSubmit = () => {
    onCreate(formData);
    setOpen(false);
    setFormData({
      name: "",
      source_type: "syslog",
      config: {}
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" data-testid="create-log-source-btn">
          Add Log Source
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Log Source</DialogTitle>
          <DialogDescription>Configure a new data ingestion source</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="source-name">Source Name</Label>
            <Input 
              id="source-name" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Production Web Servers"
              data-testid="input-source-name"
            />
          </div>
          <div>
            <Label htmlFor="source-type">Source Type</Label>
            <Select value={formData.source_type} onValueChange={(value) => setFormData({...formData, source_type: value})}>
              <SelectTrigger data-testid="select-source-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pcap">Packet Capture (PCAP)</SelectItem>
                <SelectItem value="netflow">NetFlow/IPFIX</SelectItem>
                <SelectItem value="syslog">Syslog</SelectItem>
                <SelectItem value="waf">WAF Logs</SelectItem>
                <SelectItem value="edr">EDR Telemetry</SelectItem>
                <SelectItem value="cloud_trail">Cloud Audit Logs</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSubmit} className="w-full bg-cyan-500 hover:bg-cyan-600" data-testid="submit-log-source-btn">
            Add Source
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Create Connector Dialog Component
function CreateConnectorDialog({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    connector_type: "elasticsearch",
    config: {}
  });

  const handleSubmit = () => {
    onCreate(formData);
    setOpen(false);
    setFormData({
      name: "",
      connector_type: "elasticsearch",
      config: {}
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" data-testid="create-connector-btn">
          Add Connector
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Third-Party Connector</DialogTitle>
          <DialogDescription>Configure integration with external services</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="connector-name">Connector Name</Label>
            <Input 
              id="connector-name" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Production Elasticsearch"
              data-testid="input-connector-name"
            />
          </div>
          <div>
            <Label htmlFor="connector-type">Connector Type</Label>
            <Select value={formData.connector_type} onValueChange={(value) => setFormData({...formData, connector_type: value})}>
              <SelectTrigger data-testid="select-connector-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="elasticsearch">ElasticSearch</SelectItem>
                <SelectItem value="splunk">Splunk</SelectItem>
                <SelectItem value="s3">AWS S3</SelectItem>
                <SelectItem value="kafka">Apache Kafka</SelectItem>
                <SelectItem value="soar">SOAR Platform</SelectItem>
                <SelectItem value="bigquery">Google BigQuery</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSubmit} className="w-full bg-cyan-500 hover:bg-cyan-600" data-testid="submit-connector-btn">
            Add Connector
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default App;