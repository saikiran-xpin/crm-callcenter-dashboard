import type { Call, CallStatus, ChatMessage, ExtractedData, CallMetadata } from '../types/call';
import type { CallRecord } from './api';

/**
 * Transforms a raw CallRecord from the API into a normalized Call object for the frontend.
 * Handles the flexible schema from the webhook by providing sensible defaults.
 */
export function transformCallRecord(record: CallRecord): Call {
  // Extract time from various possible fields
  const time = record.callStartTime || record.startTime || record.time || record.receivedAt;

  // Extract status, normalizing to expected values
  const rawStatus = record.callStatus || record.status || 'completed';
  const status = normalizeStatus(rawStatus);

  // Extract escalated flag
  const escalated = record.escalated ?? record.escalationFlag ?? false;

  // Extract call ID
  const callId = record.callId || record.interactionId || record._id;

  // Extract metadata with defaults
  const metadata: CallMetadata = {
    region: getStringValue(record.metadata, 'region'),
    language: getStringValue(record.metadata, 'language'),
    channel: getStringValue(record.metadata, 'channel') || getStringValue(record.metadata, 'callType'),
    priority: getStringValue(record.metadata, 'priority') as CallMetadata['priority'],
    ticketCreated: getBooleanValue(record.metadata, 'ticketCreated') ?? record.ticketCreated ?? record.ticketCreatedFlag,
    ticketId: record.ticketId ?? getStringValue(record.metadata, 'ticketId'),
  };

  // Extract chat history - handle both array and string formats
  const chatHistory = parseChatHistory(record.chatHistory);

  // Extract extracted data - handle nested structure from AI analysis
  const extractedData = parseExtractedData(record.extractedData);

  // Get organization ID from multiple possible locations
  const organizationId = (record as Record<string, unknown>).orgId as string
    || getStringValue(record.metadata, 'orgId')
    || getStringValue(record.metadata, 'organizationId')
    || 'N/A';

  // Get caller ID from multiple possible locations
  const callerId = record.callerId
    || getStringValue(record.metadata, 'phoneNumber')
    || record.targetNumber
    || 'Unknown';

  // Get agent name if available
  const agentName = getStringValue(record.metadata, 'agentName');
  const agentId = agentName
    ? `${record.agentId || 'AI Agent'} (${agentName})`
    : (record.agentId || 'AI Agent');

  return {
    organizationId,
    callId,
    callerId,
    agentId,
    targetNumber: record.targetNumber || getStringValue(record.metadata, 'phoneNumber') || 'N/A',
    time,
    callDuration: record.callDuration ?? 0,
    status,
    escalated,
    metadata,
    chatHistory,
    extractedData,
  };
}

/**
 * Parses chat history from either array or string format.
 * String format: "assistant: Hello\nuser: Hi\nassistant: How can I help?"
 */
function parseChatHistory(rawChatHistory: unknown): ChatMessage[] {
  // Handle array format
  if (Array.isArray(rawChatHistory)) {
    return rawChatHistory.map((msg: { role: string; content: string; timestamp?: string }) => ({
      role: mapRole(msg.role),
      content: msg.content,
      timestamp: msg.timestamp || new Date().toISOString(),
    }));
  }

  // Handle string format
  if (typeof rawChatHistory === 'string' && rawChatHistory.trim()) {
    const lines = rawChatHistory.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const rawRole = line.substring(0, colonIndex).trim().toLowerCase();
        const content = line.substring(colonIndex + 1).trim();
        return {
          role: mapRole(rawRole),
          content,
          timestamp: new Date().toISOString(),
        };
      }
      return {
        role: 'agent' as const,
        content: line.trim(),
        timestamp: new Date().toISOString(),
      };
    });
  }

  return [];
}

/**
 * Maps role strings to expected ChatMessage roles.
 */
function mapRole(role: string): ChatMessage['role'] {
  const normalized = role.toLowerCase().trim();
  if (normalized === 'user' || normalized === 'customer' || normalized === 'caller') {
    return 'user';
  }
  if (normalized === 'system') {
    return 'system';
  }
  // assistant, agent, bot, etc. -> agent
  return 'agent';
}

/**
 * Parses extracted data, handling nested AI analysis structure.
 */
function parseExtractedData(rawData: unknown): ExtractedData {
  if (!rawData || typeof rawData !== 'object') {
    return {};
  }

  const data = rawData as Record<string, unknown>;

  // Try to extract sentiment from nested structure
  let sentiment: string | undefined;
  if (data.sentiment && typeof data.sentiment === 'object') {
    const sentimentObj = data.sentiment as Record<string, unknown>;
    // Try output_value first, then output_type
    const outputValue = sentimentObj.output_value;
    if (typeof outputValue === 'string') {
      // If it's a JSON string, try to parse it
      if (outputValue.startsWith('{')) {
        try {
          const parsed = JSON.parse(outputValue);
          sentiment = parsed.end_sentiment || 'neutral';
        } catch {
          sentiment = outputValue;
        }
      } else {
        sentiment = outputValue;
      }
    } else if (typeof sentimentObj.output_type === 'string') {
      sentiment = sentimentObj.output_type;
    }
  } else if (typeof data.sentiment === 'string') {
    sentiment = data.sentiment;
  }

  return {
    intent: getStringValue(data, 'intent'),
    sentiment,
    keywords: getArrayValue(data, 'keywords'),
    resolution: getStringValue(data, 'resolution'),
    followUpRequired: getBooleanValue(data, 'followUpRequired'),
  };
}

/**
 * Normalizes status strings to the expected CallStatus type.
 */
function normalizeStatus(status: string): CallStatus {
  const normalized = status.toLowerCase().replace(/[^a-z_]/g, '');

  const statusMap: Record<string, CallStatus> = {
    completed: 'completed',
    complete: 'completed',
    finished: 'completed',
    connected: 'completed',
    ended: 'completed',
    in_progress: 'in_progress',
    inprogress: 'in_progress',
    active: 'in_progress',
    ongoing: 'in_progress',
    ringing: 'in_progress',
    missed: 'missed',
    noanswer: 'missed',
    failed: 'missed',
    escalated: 'escalated',
    transferred: 'transferred',
    transfer: 'transferred',
  };

  return statusMap[normalized] || 'completed';
}

/**
 * Safely gets a string value from an object.
 */
function getStringValue(obj: unknown, key: string): string | undefined {
  if (obj && typeof obj === 'object' && key in obj) {
    const value = (obj as Record<string, unknown>)[key];
    return typeof value === 'string' ? value : undefined;
  }
  return undefined;
}

/**
 * Safely gets a boolean value from an object.
 */
function getBooleanValue(obj: unknown, key: string): boolean | undefined {
  if (obj && typeof obj === 'object' && key in obj) {
    const value = (obj as Record<string, unknown>)[key];
    return typeof value === 'boolean' ? value : undefined;
  }
  return undefined;
}

/**
 * Safely gets a string array value from an object.
 */
function getArrayValue(obj: unknown, key: string): string[] | undefined {
  if (obj && typeof obj === 'object' && key in obj) {
    const value = (obj as Record<string, unknown>)[key];
    if (Array.isArray(value) && value.every(item => typeof item === 'string')) {
      return value as string[];
    }
  }
  return undefined;
}
