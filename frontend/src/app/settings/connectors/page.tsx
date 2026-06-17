'use client';

import React from 'react';
import { 
  Plug, Save, Check, AlertTriangle, Shield, Globe, MessageSquare, 
  Phone, X, Settings, ExternalLink, Mail, CreditCard, Calendar, Zap, Loader2, Play 
} from 'lucide-react';

export default function ConnectorsPage() {
  const [connectorDefs, setConnectorDefs] = React.useState<any[]>([]);
  const [config, setConfig] = React.useState<any>({});
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [message, setMessage] = React.useState({ type: '', text: '' });
  const [testResult, setTestResult] = React.useState<{ success: boolean; message: string } | null>(null);
  const [selectedConnectorId, setSelectedConnectorId] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('centracrm_token');
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

      // 1. Fetch Tenant Configuration
      const configRes = await fetch(`${apiBaseUrl}/tenant/config`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let tenantConfig = {};
      if (configRes.ok) {
        const data = await configRes.json();
        tenantConfig = data.config || {};
        setConfig(tenantConfig);
      }

      // 2. Fetch Connector Definitions
      const defsRes = await fetch(`${apiBaseUrl}/tenant/connector-definitions`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (defsRes.ok) {
        const defs = await defsRes.json();
        setConnectorDefs(defs);
      }
    } catch (error) {
      console.error('Failed to fetch connector details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedConnectorId) return;
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const token = localStorage.getItem('centracrm_token');
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBaseUrl}/tenant/config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ config })
      });
      if (res.ok) {
        setMessage({ type: 'success', text: `${selectedConnectorId} configuration saved successfully!` });
        setSelectedConnectorId(null); // Close modal
        fetchData(); // Refresh to retrieve masked credentials
      } else {
        const data = await res.json();
        setMessage({ type: 'error', text: data.message || 'Failed to save configuration' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error occurred' });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (connId: string) => {
    setTesting(true);
    setTestResult(null);
    try {
      const token = localStorage.getItem('centracrm_token');
      const key = connId.toLowerCase();
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBaseUrl}/tenant/connectors/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ type: connId, config: config[key] })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ success: true, message: data.message || 'Verification successful!' });
      } else {
        setTestResult({ success: false, message: data.message || 'Verification failed.' });
      }
    } catch (error) {
      setTestResult({ success: false, message: 'Network error during verification.' });
    } finally {
      setTesting(false);
    }
  };

  const getConnectorIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'messagesquare': return <MessageSquare size={24} />;
      case 'globe': return <Globe size={24} />;
      case 'mail': return <Mail size={24} />;
      case 'creditcard': return <CreditCard size={24} />;
      case 'calendar': return <Calendar size={24} />;
      case 'phone': return <Phone size={24} />;
      case 'shield': return <Shield size={24} />;
      case 'zap': return <Zap size={24} />;
      default: return <Plug size={24} />;
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-white">
        <Loader2 size={32} className="animate-spin text-primary mb-3" />
        <div className="text-muted-foreground animate-pulse text-sm">Loading connector configurations...</div>
      </div>
    );
  }

  const selectedConn = connectorDefs.find(c => c.id === selectedConnectorId);

  return (
    <div className="p-8 space-y-8 bg-slate-950 min-h-screen text-white">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Plug className="text-primary" size={32} />
            Connectors
          </h1>
          <p className="text-muted-foreground mt-1">Configure communication channels, lead forms, and payment processors for your workspace.</p>
        </div>
      </div>

      {/* Message Banner */}
      {message.text && (
        <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border border-red-500/20 text-red-500'}`}>
          {message.type === 'success' ? <Check size={20} /> : <AlertTriangle size={20} />}
          <span className="text-sm font-medium">{message.text}</span>
        </div>
      )}

      {/* Grid of Connectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {connectorDefs.map((conn) => {
          const key = conn.id.toLowerCase();
          const connConfig = config[key] || {};
          const fields = (conn.fields as any[]) || [];
          const isConfigured = fields.length > 0 && fields.some(f => connConfig[f.name]);
          const statusLabel = isConfigured ? 'Connected' : 'Not Configured';

          return (
            <div
              key={conn.id}
              onClick={() => {
                setSelectedConnectorId(conn.id);
                setTestResult(null);
              }}
              className="glass border border-white/5 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between cursor-pointer hover:border-primary/30 hover:scale-[1.02] hover:shadow-xl"
            >
              <div className="p-6 bg-gradient-to-br from-primary/10 to-transparent">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-lg">
                    {getConnectorIcon(conn.logo || '')}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${isConfigured ? 'bg-emerald-500/20 text-emerald-500' : 'bg-white/10 text-white/50'}`}>
                    {statusLabel}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{conn.name}</h3>
                <p className="text-xs text-muted-foreground capitalize">{conn.category || 'Connector'}</p>
              </div>
              
              <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground hover:text-white transition-colors">
                <span>Configure settings</span>
                <Settings size={14} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Configuration Modal */}
      {selectedConnectorId && selectedConn && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSelectedConnectorId(null)} />
          <div className="relative w-full max-w-lg glass border border-white/10 rounded-3xl shadow-2xl animate-in zoom-in-95 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                  {getConnectorIcon(selectedConn.logo || '')}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{selectedConn.name} Configuration</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Category: {selectedConn.category || 'N/A'}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedConnectorId(null)} className="p-2 hover:bg-white/5 rounded-xl text-muted-foreground">
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Security Note */}
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-start gap-2 text-xs">
                <Shield size={16} className="mt-0.5 flex-shrink-0" />
                <span>Sensitive values are masked with asterisks after saving to preserve security.</span>
              </div>

              {/* Instructions */}
              {selectedConn.instructions && selectedConn.instructions.length > 0 && (
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 text-xs text-slate-300 space-y-2">
                  <p className="font-semibold text-blue-400 flex items-center gap-1">
                    <ExternalLink size={14} /> Setup Instructions:
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 ml-1">
                    {selectedConn.instructions.map((inst: string, idx: number) => {
                      // Custom link parsing for markdown links [text](url)
                      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
                      const parts = [];
                      let lastIdx = 0;
                      let match;
                      while ((match = linkRegex.exec(inst)) !== null) {
                        if (match.index > lastIdx) {
                          parts.push(inst.substring(lastIdx, match.index));
                        }
                        parts.push(
                          <a
                            key={match.index}
                            href={match[2]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:underline font-bold inline-flex items-center gap-0.5"
                          >
                            {match[1]} <ExternalLink size={10} />
                          </a>
                        );
                        lastIdx = linkRegex.lastIndex;
                      }
                      if (lastIdx < inst.length) {
                        parts.push(inst.substring(lastIdx));
                      }
                      
                      return (
                        <li key={idx} className="leading-relaxed">
                          <span className="text-slate-300">{parts.length > 0 ? parts : inst}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              {/* Fields */}
              <div className="space-y-4 pt-2">
                {selectedConn.fields.map((field: any) => {
                  const key = selectedConn.id.toLowerCase();
                  const isSensitive = field.isSensitive;
                  const value = config[key]?.[field.name] || '';

                  return (
                    <div key={field.name}>
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{field.label}</label>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => {
                          const val = e.target.value;
                          setConfig((prev: any) => ({
                            ...prev,
                            [key]: {
                              ...prev[key],
                              [field.name]: val
                            }
                          }));
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 mt-1 text-sm outline-none focus:border-primary/30 transition-all text-white"
                        placeholder={isSensitive && value === '********' ? '********' : field.placeholder}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Test Results */}
              {testResult && (
                <div className={`p-4 rounded-xl flex items-start gap-3 mt-2 text-xs ${testResult.success ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border border-red-500/20 text-red-500'}`}>
                  {testResult.success ? <Check size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                  <div>
                    <p className="font-bold">{testResult.success ? 'Verification Successful' : 'Verification Failed'}</p>
                    <p className="text-[11px] opacity-80 mt-0.5">{testResult.message}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/5 bg-white/[0.02] flex gap-3 shrink-0">
              {['twilio', 'meta', 'smtp', 'razorpay', 'googleads', 'metaleads'].includes(selectedConn.id.toLowerCase()) && (
                <button
                  type="button"
                  onClick={() => handleTest(selectedConn.id)}
                  disabled={testing || saving}
                  className="flex-1 border border-white/10 hover:bg-white/5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 text-slate-300 flex items-center justify-center gap-1.5"
                >
                  {testing ? <Loader2 size={16} className="animate-spin" /> : <Play size={14} />}
                  Test Connection
                </button>
              )}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || testing}
                className="flex-1 bg-primary hover:bg-primary/90 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all disabled:opacity-50 text-white flex items-center justify-center gap-1.5"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Config
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
