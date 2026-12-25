'use client';
import React, { useState } from 'react';
import { Mic2, ExternalLink } from 'lucide-react';
import MerchantOverview, { MerchantNav, type MerchantControls } from './MerchantOverview';
import RecoveryWorkflow from './RecoveryWorkflow';
import AutomationsCenter from './AutomationsCenter';
import CustomerPaymentExperience from './CustomerPaymentExperience';
import BankGatewayPage from './BankGatewayPage';
import WebhookDemoWidget from './WebhookDemoWidget';
import MerchantDigitalTwin from './MerchantDigitalTwin';
import RevenueCopilot from './RevenueCopilot';
import RevenueInsights from './RevenueInsights';
import RecoveryOpportunities from './RecoveryOpportunities';
import RecoverySimulator from './RecoverySimulator';
import AtRiskTable from './AtRiskTable';
import LiveActivityFeed from './LiveActivityFeed';
import { CustomerIntelligence } from './CustomerIntelligence';
import RelayVoiceAgent from './RelayVoiceAgent';
import type { CustomerProfile, DashboardData } from '../types';

interface Props extends MerchantControls {
  dashboard?: DashboardData;
}

export default function MerchantShell({ dashboard, ...controls }: Props) {
  const [activeTab, setActiveTab] = useState<'overview' | 'recovery' | 'customers' | 'recoveries' | 'automations' | 'agent' | 'performance' | 'settings' | 'bank_demo'>('overview');
  const [selectedProfile, setSelectedProfile] = useState<CustomerProfile | undefined>();
  const [paySessionId, setPaySessionId] = useState<string>('');

  const go = (id: typeof activeTab) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="rl-console">
      <MerchantNav active={activeTab} go={go} controls={controls} bankDemo={() => go('bank_demo')} />
      {activeTab === 'overview' && (
        <MerchantOverview dashboard={dashboard} controls={controls} go={go} />
      )}
      <div className="rl-width rl-tools" hidden={activeTab === 'overview'}>
      {/* ── 2. RECOVERY INTELLIGENCE ────────────────────────────────────── */}
      {activeTab === 'recovery' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <RecoveryWorkflow
            onOpenCustomerPayment={(sid) => {
              setPaySessionId(sid);
              go('recoveries');
            }}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <RecoveryOpportunities opportunities={dashboard?.recommendations || []} />
            <RecoverySimulator />
          </div>
        </div>
      )}

      {/* ── 3. CUSTOMERS ────────────────────────────────────────────────── */}
      {activeTab === 'customers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <CustomerIntelligence onProfile={(p) => setSelectedProfile(p)} />
          {selectedProfile && (
            <RecoveryWorkflow
              onOpenCustomerPayment={(sid) => {
                setPaySessionId(sid);
                go('recoveries');
              }}
            />
          )}
        </div>
      )}

      {/* ── 4. RECOVERIES / CHECKOUT DEMO ───────────────────────────────── */}
      {activeTab === 'recoveries' && (
        <div>
          <CustomerPaymentExperience sessionId={paySessionId} />
        </div>
      )}

      {/* ── 5. AUTOMATIONS ──────────────────────────────────────────────── */}
      {activeTab === 'automations' && (
        <div>
          <AutomationsCenter />
        </div>
      )}

      {/* ── AI VOICE AGENT STUDIO ───────────────────────────────────────── */}
      {activeTab === 'agent' && (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 sm:gap-6 min-h-[70vh] overflow-x-hidden">
          <div>
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0', marginBottom: '16px' }} className="sm:p-6">
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                ElevenLabs Conversational AI
              </span>
              <h2 style={{ fontSize: 'clamp(18px, 3.5vw, 22px)', fontWeight: 800, color: '#0f172a', margin: '4px 0 8px' }}>
                Voice Recovery Agent Studio
              </h2>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                Relay uses autonomous ElevenLabs voice agents to reach out to customers immediately upon high-value transaction failure, troubleshoot the decline reason, and execute instant payment method fallbacks.
              </p>

              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>Agent Tooling Capabilities</h4>
                  <ul style={{ fontSize: '11px', color: '#64748b', margin: 0, paddingLeft: '16px', lineHeight: 1.6 }}>
                    <li><code>open_payment_method_selector</code>: Dynamically switches the customer to UPI / Alternate Card</li>
                    <li><code>open_customer_payment_flow</code>: Completes and verifies the pending transaction in real time</li>
                    <li>Adaptive decline explanation for Insufficient Funds, 3DS Auth Timeouts, and Expired Cards</li>
                  </ul>
                </div>

                <div style={{ background: '#eff6ff', padding: '14px', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#1e40af', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mic2 size={14} /> Test Live Conversation
                  </div>
                  <div style={{ fontSize: '11px', color: '#1e3a8a', lineHeight: 1.5 }}>
                    Click <strong>Start Voice Recovery Agent</strong> to simulate a real customer recovery dialogue.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <RelayVoiceAgent
              variant="inline"
              customerContext={{
                customer_id: 'CUST_94821',
                customer_name: 'Aditya Sharma',
                amount: 3499.00,
                failure_reason: 'Card Limit Exceeded / Bank Timeout',
                recovery_session_id: 'REC_DEMO_01',
              }}
              onSelectMethod={(m) => alert(`Agent triggered method switch to: ${m}`)}
              onPayNow={() => alert('Agent triggered instant payment authorization!')}
            />
          </div>
        </div>
      )}

      {/* ── BANK GATEWAY DEMO STUDIO ─────────────────────────────────── */}
      {activeTab === 'bank_demo' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px 24px', border: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#dc2626', background: '#fee2e2', padding: '2px 8px', borderRadius: '999px', textTransform: 'uppercase' }}>
                  Bank-Side Architecture
                </span>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Issuing Bank Access Control Server (ACS) Simulator</span>
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>
                Authentic Bank Gateway Interface
              </h2>
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0, maxWidth: '680px' }}>
                Experience how Tier-1 banks (HSBC Global Gateway, DBS IDEAL, HDFC SmartHub, Chase Paymentech) execute 3DS 2.2 Strong Customer Authentication and fire cryptographic approval webhooks back to Relay.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <a
                href="/bank/gateway"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 18px',
                  background: '#0f172a',
                  color: '#ffffff',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={14} /> Open Standalone Bank Portal
              </a>
              <a
                href="/pay"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 18px',
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  color: '#334155',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Open Customer Checkout
              </a>
            </div>
          </div>

          <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
            <BankGatewayPage initialSessionId={paySessionId} />
          </div>
        </div>
      )}

      {/* ── 6. PERFORMANCE / DIGITAL TWIN ───────────────────────────────── */}
      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          <div>
            <MerchantDigitalTwin dashboard={dashboard} />
            <div style={{ marginTop: '24px' }}>
              <AtRiskTable rows={[]} />
            </div>
          </div>
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <RevenueCopilot />
            <RevenueInsights dashboard={dashboard} />
            <LiveActivityFeed />
          </aside>
        </div>
      )}

      {/* ── 7. SETTINGS & TESTING ───────────────────────────────────────── */}
      {activeTab === 'settings' && (
        <div style={{ maxWidth: '680px', margin: '0 auto', width: '100%' }}>
          <WebhookDemoWidget
            onWebhookReceived={() => {
              controls.onRefreshData?.();
            }}
          />
        </div>
      )}
      </div>
    </div>
  );
}
