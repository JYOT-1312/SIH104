/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { ForgotPassword } from './pages/ForgotPassword';
import { Header } from './components/Header';
import { PanIndiaMultilingualLab } from './components/PanIndiaMultilingualLab';
import { AudioUploadAnalysisLab } from './components/AudioUploadAnalysisLab';
import { LiveCallInterceptor } from './components/LiveCallInterceptor';
import { LiveMicTestingLab } from './components/LiveMicTestingLab';
import { VoiceDnaVault } from './components/VoiceDnaVault';
import { FraudGraphNetwork } from './components/FraudGraphNetwork';
import { ForensicCertificates } from './components/ForensicCertificates';
import { ArchitectureBlueprint } from './components/ArchitectureBlueprint';
import { RuralEdgeArchitecture } from './components/RuralEdgeArchitecture';
import { EmailAlertSettingsModal } from './components/EmailAlertSettingsModal';
import { ToastNotification } from './components/ToastNotification';
import { AttackScenarioId } from './types/index';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'multilingual_lab' | 'rural_edge' | 'upload_analysis' | 'interceptor' | 'mic_lab' | 'voice_dna' | 'fraud_graph' | 'forensics' | 'blueprint'>('multilingual_lab');
  const [currentLanguage, setCurrentLanguage] = useState<string>('en');
  const [forensicScenarioId, setForensicScenarioId] = useState<AttackScenarioId>('digital_arrest_cbi');
  const [isEmailSettingsOpen, setIsEmailSettingsOpen] = useState(false);
  const [systemHealth, setSystemHealth] = useState({
    status: 'OPERATIONAL',
    averageLatencyMs: 38.4,
    activeCallsCount: 4,
    threatsMitigatedToday: 182,
  });

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data.status) {
          setSystemHealth({
            status: data.status,
            averageLatencyMs: data.averageLatencyMs || 38.4,
            activeCallsCount: 4,
            threatsMitigatedToday: 182,
          });
        }
      })
      .catch(console.error);

    const handleOpenEmailSettings = () => {
      setIsEmailSettingsOpen(true);
    };
    window.addEventListener('voiceshield:open_email_settings', handleOpenEmailSettings);
    return () => {
      window.removeEventListener('voiceshield:open_email_settings', handleOpenEmailSettings);
    };
  }, []);

  const handleExportForensics = (scenarioId: AttackScenarioId) => {
    setForensicScenarioId(scenarioId);
    setActiveTab('forensics');
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200 relative overflow-x-hidden">
      {/* Subtle Stitch Ambient Background Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-blue-600/10 via-indigo-600/5 to-transparent blur-3xl opacity-70"></div>
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-cyan-600/5 blur-[120px] rounded-full opacity-40"></div>
        <div className="absolute top-2/3 -right-40 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full opacity-40"></div>
      </div>

      {/* Header with Navigation & Live Telemetry Status */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemHealth={systemHealth}
        currentLanguage={currentLanguage}
        onLanguageChange={(lang) => setCurrentLanguage(lang)}
        onOpenEmailSettings={() => setIsEmailSettingsOpen(true)}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 relative z-10">
        {activeTab === 'multilingual_lab' && (
          <PanIndiaMultilingualLab onOpenEmailSettings={() => setIsEmailSettingsOpen(true)} />
        )}

        {activeTab === 'upload_analysis' && (
          <AudioUploadAnalysisLab onOpenEmailSettings={() => setIsEmailSettingsOpen(true)} />
        )}

        {activeTab === 'interceptor' && (
          <LiveCallInterceptor onExportForensics={handleExportForensics} />
        )}

        {activeTab === 'mic_lab' && (
          <LiveMicTestingLab />
        )}

        {activeTab === 'voice_dna' && (
          <VoiceDnaVault />
        )}

        {activeTab === 'fraud_graph' && (
          <FraudGraphNetwork />
        )}

        {activeTab === 'forensics' && (
          <ForensicCertificates initialScenarioId={forensicScenarioId} />
        )}

        {activeTab === 'blueprint' && (
          <ArchitectureBlueprint />
        )}

        {activeTab === 'rural_edge' && (
          <RuralEdgeArchitecture />
        )}
      </main>

      {/* Toast Notification Container for Real-Time Alert Confirmations */}
      <ToastNotification />

      {/* Email Alert Settings Modal */}
      <EmailAlertSettingsModal
        isOpen={isEmailSettingsOpen}
        onClose={() => setIsEmailSettingsOpen(false)}
      />

      {/* Footer / Geometric Telemetry Bar */}
      <footer className="h-11 bg-[#080C14] border-t border-white/[0.08] flex items-center justify-between px-6 text-[11px] font-mono text-slate-400 relative z-10">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-300">&copy; 2026 VOICESHIELD AI</span>
        </div>
        <div className="flex items-center gap-6">
          <span className="hidden sm:inline text-slate-500">REGION: <span className="text-slate-300">ASIA-SOUTH-1 (PAN-INDIA)</span></span>
          <span className="hidden md:inline text-slate-500">CLUSTER: <span className="text-slate-300">SHIELD-ALPHA-042</span></span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-emerald-400 font-bold text-[10px] tracking-wider">22-LANG TUNNEL ACTIVE</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}

