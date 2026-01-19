export type CallStatus = 'completed' | 'in_progress' | 'missed' | 'escalated' | 'transferred';

export interface ChatMessage {
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: string;
}

export interface ExtractedData {
  intent?: string;
  sentiment?: string;
  keywords?: string[];
  resolution?: string;
  followUpRequired?: boolean;
}

export interface CallMetadata {
  region?: string;
  language?: string;
  channel?: string;
  priority?: 'low' | 'medium' | 'high';
  ticketCreated?: boolean;
  ticketId?: string;
}

export interface Call {
  organizationId: string;
  callId: string;
  callerId: string;
  agentId: string;
  targetNumber: string;
  time: string;
  callDuration: number; // in seconds
  status: CallStatus;
  escalated: boolean;
  metadata: CallMetadata;
  chatHistory: ChatMessage[];
  extractedData: ExtractedData;
}

export interface DashboardMetrics {
  callsToday: number;
  callsThisMonth: number;
  totalCalls: number;
  concurrentCalls: number;
  escalatedCalls: number;
  ticketsCreated: number;
}

export interface CallsOverTime {
  date: string;
  calls: number;
}

export interface CallStatusDistribution {
  status: CallStatus;
  count: number;
  percentage: number;
}

export interface DailyComparison {
  label: string;
  today: number;
  yesterday: number;
}
