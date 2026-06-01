export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'USER' | 'BOT' | 'AGENT' | 'SYSTEM';
  content: string;
  faqId?: string;
  confidence?: number;
  createdAt: string;
}

export interface Session {
  sessionId: string;
  token: string;
  expiresAt: string;
  wsUrl: string;
  config: WidgetConfig;
}

export interface WidgetConfig {
  theme?: {
    primaryColor?: string;
    fontFamily?: string;
    logoUrl?: string;
    widgetPosition?: 'bottom-right' | 'bottom-left';
  };
  welcomeMessage?: string;
  features?: {
    fileAttachments?: boolean;
    csatEnabled?: boolean;
    escalationEnabled?: boolean;
  };
}

export interface Faq {
  id: string;
  tenantId: string;
  question: string;
  answer: string;
  keywords: string[];
  category: string;
  confidenceThreshold: number | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EscalationStatus {
  state: 'PENDING_AGENT' | 'AGENT_ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'TIMEOUT';
  queuePosition?: number;
  eta?: string;
  agentName?: string;
}

export interface AnalyticsSummary {
  totalSessions: number;
  activeSessions: number;
  deflectionRate: number;
  averageCsat: number;
  escalationCount: number;
  totalMessages: number;
}

export interface CsatPayload {
  sessionId: string;
  rating: number;
  feedback?: string;
}

export interface TenantPayload {
  name: string;
  domain: string;
  adminEmail: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';
