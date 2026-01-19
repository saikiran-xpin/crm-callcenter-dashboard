import { useParams, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { getCallById } from '../services/mockData';
import { StatusBadge } from '../components/ui/StatusBadge';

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

  const call = useMemo(() => {
    if (!callId) return null;
    return getCallById(callId);
  }, [callId]);

  if (!call) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <svg className="w-16 h-16 text-icp-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-xl font-semibold text-icp-gray-700 mb-2">Call Not Found</h2>
        <p className="text-icp-gray-500 mb-6">The call you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/calls')}
          className="px-4 py-2 bg-icp-primary text-white rounded-lg hover:bg-icp-primary-dark transition-colors"
        >
          Back to Calls
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/calls')}
        className="flex items-center gap-2 text-icp-gray-600 hover:text-icp-primary transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span className="font-medium">Back to Calls</span>
      </button>

      {/* Header */}
      <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-icp-gray-900">{call.callId}</h2>
              <StatusBadge status={call.status} />
              {call.escalated && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-icp-warning-light text-icp-warning text-sm font-medium">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Escalated
                </span>
              )}
            </div>
            <p className="text-icp-gray-500">{formatDateTime(call.time)}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-icp-gray-500">Duration</p>
            <p className="text-xl font-semibold text-icp-gray-800">{formatDuration(call.callDuration)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Call Information */}
        <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
          <h3 className="text-lg font-semibold text-icp-gray-800 mb-4">Call Information</h3>
          <dl className="space-y-4">
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Caller ID</dt>
              <dd className="font-medium text-icp-gray-800">{call.callerId}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Target Number</dt>
              <dd className="font-medium text-icp-gray-800">{call.targetNumber}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Agent ID</dt>
              <dd className="font-medium text-icp-gray-800">{call.agentId}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Organization ID</dt>
              <dd className="font-medium text-icp-gray-800">{call.organizationId}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-icp-gray-500">Channel</dt>
              <dd className="font-medium text-icp-gray-800 capitalize">{call.metadata.channel}</dd>
            </div>
          </dl>
        </div>

        {/* Metadata */}
        <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
          <h3 className="text-lg font-semibold text-icp-gray-800 mb-4">Metadata</h3>
          <dl className="space-y-4">
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Region</dt>
              <dd className="font-medium text-icp-gray-800">{call.metadata.region || 'N/A'}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Language</dt>
              <dd className="font-medium text-icp-gray-800">{call.metadata.language || 'N/A'}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Priority</dt>
              <dd className={`font-medium capitalize ${
                call.metadata.priority === 'high' ? 'text-icp-error' :
                call.metadata.priority === 'medium' ? 'text-icp-warning' :
                'text-icp-gray-800'
              }`}>
                {call.metadata.priority || 'N/A'}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Ticket Created</dt>
              <dd className="font-medium text-icp-gray-800">
                {call.metadata.ticketCreated ? 'Yes' : 'No'}
              </dd>
            </div>
            {call.metadata.ticketId && (
              <div className="flex justify-between py-2">
                <dt className="text-icp-gray-500">Ticket ID</dt>
                <dd className="font-medium text-icp-primary">{call.metadata.ticketId}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Extracted Data */}
        <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
          <h3 className="text-lg font-semibold text-icp-gray-800 mb-4">Extracted Data</h3>
          <dl className="space-y-4">
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Intent</dt>
              <dd className="font-medium text-icp-gray-800 capitalize">{call.extractedData.intent || 'N/A'}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Sentiment</dt>
              <dd className={`font-medium capitalize ${
                call.extractedData.sentiment === 'positive' ? 'text-icp-success' :
                call.extractedData.sentiment === 'negative' ? 'text-icp-error' :
                'text-icp-gray-800'
              }`}>
                {call.extractedData.sentiment || 'N/A'}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Resolution</dt>
              <dd className="font-medium text-icp-gray-800 capitalize">
                {call.extractedData.resolution?.replace('_', ' ') || 'N/A'}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-icp-gray-100">
              <dt className="text-icp-gray-500">Follow-up Required</dt>
              <dd className="font-medium text-icp-gray-800">
                {call.extractedData.followUpRequired ? 'Yes' : 'No'}
              </dd>
            </div>
            {call.extractedData.keywords && call.extractedData.keywords.length > 0 && (
              <div className="py-2">
                <dt className="text-icp-gray-500 mb-2">Keywords</dt>
                <dd className="flex flex-wrap gap-2">
                  {call.extractedData.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-icp-gray-100 text-icp-gray-600 rounded text-sm"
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
        <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
          <h3 className="text-lg font-semibold text-icp-gray-800 mb-4">Chat History</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {call.chatHistory.map((message, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg ${
                  message.role === 'agent'
                    ? 'bg-icp-primary/5 border border-icp-primary/10'
                    : message.role === 'user'
                    ? 'bg-icp-gray-50 border border-icp-gray-200'
                    : 'bg-icp-info-light border border-icp-info/20'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold uppercase ${
                    message.role === 'agent' ? 'text-icp-primary' :
                    message.role === 'user' ? 'text-icp-gray-600' :
                    'text-icp-info'
                  }`}>
                    {message.role === 'agent' ? 'AI Agent' : message.role === 'user' ? 'Caller' : 'System'}
                  </span>
                  <span className="text-xs text-icp-gray-400">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-icp-gray-700">{message.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Raw Payload */}
      <div className="bg-icp-surface rounded-xl border border-icp-gray-200 p-6">
        <h3 className="text-lg font-semibold text-icp-gray-800 mb-4">Raw Payload</h3>
        <pre className="bg-icp-gray-900 text-icp-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
          {JSON.stringify(call, null, 2)}
        </pre>
      </div>
    </div>
  );
}
