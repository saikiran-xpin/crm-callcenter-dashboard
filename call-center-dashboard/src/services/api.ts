const API_BASE = '/crm/api';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    timestamp: string;
    pagination?: {
      currentPage: number;
      totalPages: number;
      totalRecords: number;
      recordsPerPage: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
  error?: {
    code: string;
    message: string;
  };
}

export interface DashboardMetrics {
  callsToday: number;
  callsThisMonth: number;
  totalCalls: number;
  concurrentCalls: number;
  escalatedCalls: number;
  ticketsCreated: number;
  callsOverTime: Array<{ date: string; calls: number }>;
  statusDistribution: Array<{ status: string; count: number; percentage: number }>;
}

export interface CallRecord {
  _id: string;
  interactionId?: string;
  callId?: string;
  callerId?: string;
  agentId?: string;
  targetNumber?: string;
  callStartTime?: string;
  callEndTime?: string;
  startTime?: string;
  endTime?: string;
  time?: string;
  callDuration?: number;
  callStatus?: string;
  status?: string;
  escalated?: boolean;
  escalationFlag?: boolean;
  ticketCreated?: boolean;
  ticketCreatedFlag?: boolean;
  ticketId?: string;
  metadata?: Record<string, unknown>;
  extractedData?: Record<string, unknown>;
  chatHistory?: Array<{
    role: string;
    content: string;
    timestamp: string;
  }>;
  receivedAt: string;
  [key: string]: unknown;
}

export interface CallsListResponse {
  calls: CallRecord[];
}

/**
 * Fetches dashboard metrics from the API.
 */
export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  const response = await fetch(`${API_BASE}/dashboard/metrics`);
  const result: ApiResponse<DashboardMetrics> = await response.json();

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch metrics');
  }

  return result.data;
}

/**
 * Fetches paginated list of calls from the API.
 */
interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  recordsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export async function fetchCalls(options?: {
  page?: number;
  limit?: number;
  status?: string;
  escalated?: boolean;
}): Promise<{ calls: CallRecord[]; pagination?: PaginationInfo }> {
  const params = new URLSearchParams();

  if (options?.page) params.set('page', String(options.page));
  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.status) params.set('status', options.status);
  if (options?.escalated !== undefined) params.set('escalated', String(options.escalated));

  const url = `${API_BASE}/calls${params.toString() ? '?' + params.toString() : ''}`;
  const response = await fetch(url);
  const result: ApiResponse<CallsListResponse> = await response.json();

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch calls');
  }

  return {
    calls: result.data.calls,
    pagination: result.meta?.pagination,
  };
}

/**
 * Fetches a single call by ID from the API.
 */
export async function fetchCallById(id: string): Promise<CallRecord | null> {
  const response = await fetch(`${API_BASE}/calls/${encodeURIComponent(id)}`);

  if (response.status === 404) {
    return null;
  }

  const result: ApiResponse<CallRecord> = await response.json();

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch call');
  }

  return result.data;
}
