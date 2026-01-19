import type {
  Call,
  CallStatus,
  DashboardMetrics,
  CallsOverTime,
  CallStatusDistribution,
  DailyComparison,
} from '../types/call';

// Generate a random call ID
const generateCallId = (): string => {
  return `CALL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
};

// Generate random phone numbers
const generatePhoneNumber = (): string => {
  const areaCode = Math.floor(Math.random() * 900) + 100;
  const prefix = Math.floor(Math.random() * 900) + 100;
  const line = Math.floor(Math.random() * 9000) + 1000;
  return `+1 (${areaCode}) ${prefix}-${line}`;
};

// Generate random agent IDs
const agentIds = ['AGT-001', 'AGT-002', 'AGT-003', 'AGT-004', 'AGT-005', 'AGT-006', 'AGT-007', 'AGT-008'];

// Status weights for realistic distribution
const statusOptions: CallStatus[] = ['completed', 'in_progress', 'missed', 'escalated', 'transferred'];
const statusWeights = [0.65, 0.10, 0.10, 0.08, 0.07];

const getRandomStatus = (): CallStatus => {
  const random = Math.random();
  let cumulative = 0;
  for (let i = 0; i < statusOptions.length; i++) {
    cumulative += statusWeights[i];
    if (random < cumulative) {
      return statusOptions[i];
    }
  }
  return 'completed';
};

// Generate a date within the last 30 days
const generateRecentDate = (daysBack: number = 30): Date => {
  const now = new Date();
  const randomDays = Math.floor(Math.random() * daysBack);
  const randomHours = Math.floor(Math.random() * 24);
  const randomMinutes = Math.floor(Math.random() * 60);
  return new Date(now.getTime() - (randomDays * 24 * 60 * 60 * 1000) - (randomHours * 60 * 60 * 1000) - (randomMinutes * 60 * 1000));
};

// Generate mock chat history
const generateChatHistory = () => {
  const conversations = [
    [
      { role: 'system' as const, content: 'Call connected to AI agent.' },
      { role: 'agent' as const, content: 'Hello, thank you for calling ICP support. How may I assist you today?' },
      { role: 'user' as const, content: 'I need help with my permit application status.' },
      { role: 'agent' as const, content: 'I\'d be happy to help you check your permit application status. Could you please provide your application reference number?' },
      { role: 'user' as const, content: 'Yes, it\'s REF-2024-78543.' },
      { role: 'agent' as const, content: 'Thank you. I can see your application REF-2024-78543 is currently under review. The expected processing time is 5-7 business days.' },
      { role: 'user' as const, content: 'Great, thank you for the information.' },
      { role: 'agent' as const, content: 'You\'re welcome. Is there anything else I can help you with today?' },
      { role: 'user' as const, content: 'No, that\'s all. Thank you.' },
      { role: 'system' as const, content: 'Call ended. Duration: 3 minutes 45 seconds.' },
    ],
    [
      { role: 'system' as const, content: 'Call connected to AI agent.' },
      { role: 'agent' as const, content: 'Good morning, this is ICP customer service. How can I help you?' },
      { role: 'user' as const, content: 'I\'m having trouble logging into my account.' },
      { role: 'agent' as const, content: 'I understand you\'re having login issues. Let me help you with that. Are you seeing any specific error message?' },
      { role: 'user' as const, content: 'It says my password is incorrect but I\'m sure it\'s right.' },
      { role: 'agent' as const, content: 'I can help you reset your password. I\'ll send a reset link to your registered email address. Could you confirm your email?' },
      { role: 'user' as const, content: 'Yes, it\'s john.doe@email.com' },
      { role: 'agent' as const, content: 'Perfect. I\'ve sent the password reset link to john.doe@email.com. Please check your inbox and follow the instructions.' },
      { role: 'system' as const, content: 'Call ended. Duration: 5 minutes 12 seconds.' },
    ],
    [
      { role: 'system' as const, content: 'Call connected to AI agent.' },
      { role: 'agent' as const, content: 'Hello, welcome to ICP support. How may I assist you today?' },
      { role: 'user' as const, content: 'I need to speak with a human representative immediately!' },
      { role: 'agent' as const, content: 'I understand you\'d like to speak with a human agent. Let me transfer you right away. May I ask what this is regarding so I can connect you with the right department?' },
      { role: 'user' as const, content: 'It\'s about a billing dispute.' },
      { role: 'agent' as const, content: 'I\'ll transfer you to our billing department. Please hold while I connect you.' },
      { role: 'system' as const, content: 'Call escalated to human agent. Transfer in progress.' },
    ],
  ];

  const conversation = conversations[Math.floor(Math.random() * conversations.length)];
  const baseTime = generateRecentDate();

  return conversation.map((msg, index) => ({
    ...msg,
    timestamp: new Date(baseTime.getTime() + index * 30000).toISOString(),
  }));
};

// Generate mock extracted data
const generateExtractedData = (status: CallStatus) => {
  const intents = ['inquiry', 'complaint', 'request', 'follow_up', 'general_support'];
  const sentiments = ['positive', 'neutral', 'negative'];
  const keywordsOptions = [
    ['permit', 'application', 'status'],
    ['login', 'password', 'account'],
    ['billing', 'payment', 'invoice'],
    ['service', 'support', 'help'],
    ['appointment', 'schedule', 'booking'],
  ];
  const resolutions = ['resolved', 'pending', 'escalated', 'follow_up_required'];

  return {
    intent: intents[Math.floor(Math.random() * intents.length)],
    sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
    keywords: keywordsOptions[Math.floor(Math.random() * keywordsOptions.length)],
    resolution: status === 'completed' ? 'resolved' : resolutions[Math.floor(Math.random() * resolutions.length)],
    followUpRequired: Math.random() > 0.7,
  };
};

// Generate a single mock call
const generateMockCall = (_index: number): Call => {
  const status = getRandomStatus();
  const callDate = generateRecentDate();
  const isEscalated = status === 'escalated' || Math.random() > 0.9;
  const ticketCreated = Math.random() > 0.7;

  return {
    organizationId: 'ORG-ICP-001',
    callId: generateCallId(),
    callerId: generatePhoneNumber(),
    agentId: agentIds[Math.floor(Math.random() * agentIds.length)],
    targetNumber: '+1 (800) 555-0100',
    time: callDate.toISOString(),
    callDuration: status === 'missed' ? 0 : Math.floor(Math.random() * 600) + 30,
    status,
    escalated: isEscalated,
    metadata: {
      region: ['North', 'South', 'East', 'West', 'Central'][Math.floor(Math.random() * 5)],
      language: Math.random() > 0.2 ? 'English' : 'Spanish',
      channel: 'phone',
      priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
      ticketCreated,
      ticketId: ticketCreated ? `TKT-${Math.floor(Math.random() * 90000) + 10000}` : undefined,
    },
    chatHistory: generateChatHistory(),
    extractedData: generateExtractedData(status),
  };
};

// Generate array of mock calls
export const generateMockCalls = (count: number = 100): Call[] => {
  return Array.from({ length: count }, (_, i) => generateMockCall(i))
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
};

// Pre-generated mock calls for consistent data
export const mockCalls: Call[] = generateMockCalls(150);

// Get calls for today
export const getTodaysCalls = (): Call[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return mockCalls.filter(call => new Date(call.time) >= today);
};

// Get calls for this month
export const getThisMonthsCalls = (): Call[] => {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  return mockCalls.filter(call => new Date(call.time) >= firstDayOfMonth);
};

// Dashboard metrics
export const getDashboardMetrics = (): DashboardMetrics => {
  const todaysCalls = getTodaysCalls();
  const thisMonthsCalls = getThisMonthsCalls();

  return {
    callsToday: todaysCalls.length > 0 ? todaysCalls.length : 47,
    callsThisMonth: thisMonthsCalls.length > 0 ? thisMonthsCalls.length : 1243,
    totalCalls: mockCalls.length + 15847,
    concurrentCalls: Math.floor(Math.random() * 8) + 2,
    escalatedCalls: mockCalls.filter(c => c.escalated).length,
    ticketsCreated: mockCalls.filter(c => c.metadata.ticketCreated).length,
  };
};

// Calls over time (last 14 days)
export const getCallsOverTime = (): CallsOverTime[] => {
  const data: CallsOverTime[] = [];
  const now = new Date();

  for (let i = 13; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Generate realistic call volumes (higher on weekdays)
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseCalls = isWeekend ? 25 : 85;
    const variance = Math.floor(Math.random() * 30) - 15;

    data.push({
      date: dateStr,
      calls: Math.max(10, baseCalls + variance),
    });
  }

  return data;
};

// Call status distribution
export const getCallStatusDistribution = (): CallStatusDistribution[] => {
  const statusCounts: Record<CallStatus, number> = {
    completed: 0,
    in_progress: 0,
    missed: 0,
    escalated: 0,
    transferred: 0,
  };

  mockCalls.forEach(call => {
    statusCounts[call.status]++;
  });

  const total = mockCalls.length;

  return Object.entries(statusCounts).map(([status, count]) => ({
    status: status as CallStatus,
    count,
    percentage: Math.round((count / total) * 100),
  }));
};

// Daily comparison data
export const getDailyComparison = (): DailyComparison[] => {
  return [
    { label: 'Total Calls', today: 47, yesterday: 52 },
    { label: 'Avg Duration', today: 245, yesterday: 232 },
    { label: 'Escalations', today: 4, yesterday: 6 },
    { label: 'Tickets', today: 12, yesterday: 9 },
  ];
};

// Get a single call by ID
export const getCallById = (callId: string): Call | undefined => {
  return mockCalls.find(call => call.callId === callId);
};

// Get all calls with optional filters
export const getCalls = (filters?: {
  status?: CallStatus;
  escalated?: boolean;
  fromDate?: string;
  toDate?: string;
}): Call[] => {
  let filtered = [...mockCalls];

  if (filters?.status) {
    filtered = filtered.filter(call => call.status === filters.status);
  }

  if (filters?.escalated !== undefined) {
    filtered = filtered.filter(call => call.escalated === filters.escalated);
  }

  if (filters?.fromDate) {
    filtered = filtered.filter(call => new Date(call.time) >= new Date(filters.fromDate!));
  }

  if (filters?.toDate) {
    filtered = filtered.filter(call => new Date(call.time) <= new Date(filters.toDate!));
  }

  return filtered;
};
