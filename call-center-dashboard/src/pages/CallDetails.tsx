import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { fetchCallById } from '../services/api';
import { transformCallRecord } from '../services/transforms';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { Call } from '../types/call';

function formatDuration(seconds: number): string {
  if (seconds === 0) return 'N/A';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} min ${secs} sec`;
}

function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CallDetails() {
  const { callId } = useParams<{ callId: string }>();
  const navigate = useNavigate();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCall() {
      if (!callId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const record = await fetchCallById(callId);
        if (record) {
          setCall(transformCallRecord(record));
        } else {
          setCall(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load call');
      } finally {
        setLoading(false);
      }
    }

    loadCall();
  }, [callId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] animate-fade-in">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-secondary-500">Loading call details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <svg className="w-16 h-16 text-error mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h2 className="text-xl font-semibold text-secondary-700 mb-2">Error Loading Call</h2>
        <p className="text-secondary-500 mb-6">{error}</p>
        <button
          onClick={() => navigate('/calls')}
          className="btn-primary"
        >
          Back to Calls
        </button>
      </div>
    );
  }

  if (!call) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <svg className="w-16 h-16 text-neutral-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-xl font-semibold text-secondary-700 mb-2">Call Not Found</h2>
        <p className="text-secondary-500 mb-6">The call you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/calls')}
          className="btn-primary"
        >
          Back to Calls
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate('/calls')}
        className="flex items-center gap-2 text-secondary-600 hover:text-primary-600 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span className="font-medium">Back to Calls</span>
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-secondary-900">{call.callId}</h2>
              <StatusBadge status={call.status} />
              {call.escalated && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-warning-light text-warning-dark text-sm font-medium">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Escalated
                </span>
              )}
            </div>
            <p className="text-secondary-500">{formatDateTime(call.time)}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-secondary-500">Duration</p>
            <p className="text-xl font-semibold text-secondary-800">{formatDuration(call.callDuration)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Call Information */}
        <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
          <h3 className="text-lg font-semibold text-secondary-800 mb-4">Call Information</h3>
          <dl className="space-y-4">
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Caller ID</dt>
              <dd className="font-medium text-secondary-800">{call.callerId}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Target Number</dt>
              <dd className="font-medium text-secondary-800">{call.targetNumber}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Agent ID</dt>
              <dd className="font-medium text-secondary-800">{call.agentId}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Organization ID</dt>
              <dd className="font-medium text-secondary-800">{call.organizationId}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-secondary-500">Channel</dt>
              <dd className="font-medium text-secondary-800 capitalize">{call.metadata.channel || 'N/A'}</dd>
            </div>
          </dl>
        </div>

        {/* Metadata */}
        <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
          <h3 className="text-lg font-semibold text-secondary-800 mb-4">Metadata</h3>
          <dl className="space-y-4">
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Region</dt>
              <dd className="font-medium text-secondary-800">{call.metadata.region || 'N/A'}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Language</dt>
              <dd className="font-medium text-secondary-800">{call.metadata.language || 'N/A'}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Priority</dt>
              <dd className={`font-medium capitalize ${
                call.metadata.priority === 'high' ? 'text-error' :
                call.metadata.priority === 'medium' ? 'text-warning' :
                'text-secondary-800'
              }`}>
                {call.metadata.priority || 'N/A'}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Ticket Created</dt>
              <dd className="font-medium text-secondary-800">
                {call.metadata.ticketCreated ? 'Yes' : 'No'}
              </dd>
            </div>
            {call.metadata.ticketId && (
              <div className="flex justify-between py-2">
                <dt className="text-secondary-500">Ticket ID</dt>
                <dd className="font-medium text-primary-600">{call.metadata.ticketId}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Extracted Data */}
        <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
          <h3 className="text-lg font-semibold text-secondary-800 mb-4">Extracted Data</h3>
          <dl className="space-y-4">
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Intent</dt>
              <dd className="font-medium text-secondary-800 capitalize">{call.extractedData.intent || 'N/A'}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Sentiment</dt>
              <dd className={`font-medium capitalize ${
                call.extractedData.sentiment === 'positive' ? 'text-success' :
                call.extractedData.sentiment === 'negative' ? 'text-error' :
                'text-secondary-800'
              }`}>
                {call.extractedData.sentiment || 'N/A'}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Resolution</dt>
              <dd className="font-medium text-secondary-800 capitalize">
                {call.extractedData.resolution?.replace('_', ' ') || 'N/A'}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100">
              <dt className="text-secondary-500">Follow-up Required</dt>
              <dd className="font-medium text-secondary-800">
                {call.extractedData.followUpRequired ? 'Yes' : 'No'}
              </dd>
            </div>
            {call.extractedData.keywords && call.extractedData.keywords.length > 0 && (
              <div className="py-2">
                <dt className="text-secondary-500 mb-2">Keywords</dt>
                <dd className="flex flex-wrap gap-2">
                  {call.extractedData.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-primary-50 text-primary-700 rounded text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Chat History */}
        <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
          <h3 className="text-lg font-semibold text-secondary-800 mb-4">Chat History</h3>
          {call.chatHistory.length === 0 ? (
            <p className="text-secondary-500 text-center py-8">No chat history available</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-custom">
              {call.chatHistory.map((message, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg ${
                    message.role === 'agent'
                      ? 'bg-primary-50 border border-primary-100'
                      : message.role === 'user'
                      ? 'bg-neutral-50 border border-neutral-200'
                      : 'bg-info-light border border-info/20'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-semibold uppercase ${
                      message.role === 'agent' ? 'text-primary-700' :
                      message.role === 'user' ? 'text-secondary-600' :
                      'text-info'
                    }`}>
                      {message.role === 'agent' ? 'AI Agent' : message.role === 'user' ? 'Caller' : 'System'}
                    </span>
                    <span className="text-xs text-secondary-400">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-secondary-700">{message.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Raw Payload */}
      <div className="bg-white rounded-xl border border-neutral-200/60 shadow-soft p-6">
        <h3 className="text-lg font-semibold text-secondary-800 mb-4">Raw Payload</h3>
        <pre className="bg-secondary-900 text-secondary-100 p-4 rounded-lg overflow-x-auto text-sm scrollbar-custom">
          {JSON.stringify(call, null, 2)}
        </pre>
      </div>
    </div>
  );
}
