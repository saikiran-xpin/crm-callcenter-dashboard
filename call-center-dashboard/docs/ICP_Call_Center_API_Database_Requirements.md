# ICP AI Call Center Analytics Dashboard
## API & Database Requirements Document

**Document Classification:** Technical Specification
**Version:** 1.0
**Date:** January 2026
**Prepared by:** Solution Architecture Team
**Audience:** Engineering Teams, Database Administrators, Integration Specialists

---

## Table of Contents

1. [Backend API Overview](#1-backend-api-overview)
2. [API Endpoints Specification](#2-api-endpoints-specification)
3. [MongoDB Data Model Requirements](#3-mongodb-data-model-requirements)
4. [Indexing & Performance Requirements](#4-indexing--performance-requirements)
5. [Data Ownership & Source of Truth](#5-data-ownership--source-of-truth)
6. [Future Extensibility](#6-future-extensibility)

---

## 1. Backend API Overview

### 1.1 Purpose

The backend service serves as the data access layer for the ICP AI Call Center Analytics Dashboard. Its primary responsibilities include:

- Aggregating call center metrics for dashboard visualizations
- Providing paginated access to call records
- Delivering detailed call information for individual record inspection
- Enforcing read-only access patterns to maintain data integrity

### 1.2 Service Characteristics

| Characteristic | Specification |
|----------------|---------------|
| **Access Pattern** | Read-only analytics service |
| **Data Mutation** | None — all write operations performed by AI Call Center system |
| **Response Format** | JSON (application/json) |
| **Authentication** | Bearer token (OAuth 2.0 / JWT) |
| **Rate Limiting** | 100 requests per minute per client |
| **Timeout** | 30 seconds maximum response time |

### 1.3 Technology Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Runtime** | Node.js 20.x LTS | Long-term support, performance, ecosystem |
| **Framework** | Express.js 4.x | Mature, well-documented, flexible |
| **Database Driver** | MongoDB Node.js Driver 6.x | Native async/await support, connection pooling |
| **Validation** | Zod 3.x | TypeScript-first schema validation |
| **Logging** | Pino | High-performance structured logging |
| **Metrics** | Prometheus client | Observability and monitoring |

### 1.4 API Design Principles

- **RESTful conventions** — Standard HTTP methods and status codes
- **Consistent response structure** — Uniform envelope for all responses
- **Meaningful error messages** — Actionable error descriptions
- **Pagination by default** — All list endpoints support pagination
- **Filtering and sorting** — Query parameters for data refinement

---

## 2. API Endpoints Specification

### 2.1 Base URL Structure

```
Production:  https://api.icp.gov/call-center/v1
Staging:     https://api-staging.icp.gov/call-center/v1
Development: http://localhost:3000/api/v1
```

### 2.2 Standard Response Envelope

All API responses follow a consistent envelope structure:

**Success Response:**
```json
{
  "success": true,
  "data": { },
  "meta": {
    "timestamp": "2026-01-19T14:30:00.000Z",
    "requestId": "req_abc123xyz"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": []
  },
  "meta": {
    "timestamp": "2026-01-19T14:30:00.000Z",
    "requestId": "req_abc123xyz"
  }
}
```

---

### 2.3 GET /api/v1/dashboard/metrics

#### Purpose

Retrieves aggregated metrics for the dashboard KPI cards and summary statistics. This endpoint provides a consolidated view of call center performance indicators.

#### Request

**HTTP Method:** GET

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {token} | Yes |
| Accept | application/json | Yes |
| X-Organization-ID | {organizationId} | Yes |

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| timezone | string | No | UTC | Timezone for date calculations (IANA format) |

#### Response

**HTTP Status:** 200 OK

**Response Body:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "callsToday": 147,
      "callsThisWeek": 892,
      "callsThisMonth": 3456,
      "totalCalls": 45678,
      "concurrentCalls": 12,
      "escalatedCalls": 23,
      "ticketsCreated": 89
    },
    "callsOverTime": [
      {
        "date": "2026-01-05",
        "totalCalls": 156,
        "completedCalls": 142,
        "escalatedCalls": 8,
        "missedCalls": 6
      },
      {
        "date": "2026-01-06",
        "totalCalls": 163,
        "completedCalls": 151,
        "escalatedCalls": 5,
        "missedCalls": 7
      }
    ],
    "statusDistribution": [
      {
        "status": "completed",
        "count": 3102,
        "percentage": 89.8
      },
      {
        "status": "escalated",
        "count": 198,
        "percentage": 5.7
      },
      {
        "status": "missed",
        "count": 89,
        "percentage": 2.6
      },
      {
        "status": "in_progress",
        "count": 45,
        "percentage": 1.3
      },
      {
        "status": "transferred",
        "count": 22,
        "percentage": 0.6
      }
    ],
    "dailyComparison": {
      "today": {
        "totalCalls": 147,
        "avgDuration": 234,
        "escalationRate": 5.4,
        "ticketsCreated": 12
      },
      "yesterday": {
        "totalCalls": 156,
        "avgDuration": 245,
        "escalationRate": 6.1,
        "ticketsCreated": 9
      },
      "percentageChange": {
        "totalCalls": -5.8,
        "avgDuration": -4.5,
        "escalationRate": -11.5,
        "ticketsCreated": 33.3
      }
    },
    "peakHours": [
      { "hour": 9, "callVolume": 23 },
      { "hour": 10, "callVolume": 31 },
      { "hour": 11, "callVolume": 28 },
      { "hour": 14, "callVolume": 26 },
      { "hour": 15, "callVolume": 22 }
    ]
  },
  "meta": {
    "timestamp": "2026-01-19T14:30:00.000Z",
    "requestId": "req_metrics_001",
    "dataAsOf": "2026-01-19T14:29:55.000Z",
    "cacheHit": true,
    "cacheTTL": 60
  }
}
```

#### Performance Notes

- Response should be cached with a TTL of 60 seconds
- Pre-aggregated metrics should be computed via background jobs
- Concurrent calls count requires real-time query against active calls
- Target response time: < 200ms (cached), < 2000ms (computed)

---

### 2.4 GET /api/v1/calls

#### Purpose

Retrieves a paginated list of call records with support for filtering, sorting, and search capabilities. This endpoint powers the Calls List page.

#### Request

**HTTP Method:** GET

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {token} | Yes |
| Accept | application/json | Yes |
| X-Organization-ID | {organizationId} | Yes |

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | integer | No | 1 | Page number (1-indexed) |
| limit | integer | No | 25 | Records per page (max: 100) |
| sortBy | string | No | startTime | Field to sort by |
| sortOrder | string | No | desc | Sort direction (asc, desc) |
| status | string | No | — | Filter by status (comma-separated) |
| escalated | boolean | No | — | Filter by escalation flag |
| fromDate | string | No | — | Start date filter (ISO 8601) |
| toDate | string | No | — | End date filter (ISO 8601) |
| agentId | string | No | — | Filter by agent ID |
| search | string | No | — | Search in callId, callerId |

#### Response

**HTTP Status:** 200 OK

**Response Body:**
```json
{
  "success": true,
  "data": {
    "calls": [
      {
        "callId": "CALL-A1B2C3",
        "callerId": "+1 (555) 123-4567",
        "agentId": "AGT-001",
        "startTime": "2026-01-19T14:15:30.000Z",
        "endTime": "2026-01-19T14:19:45.000Z",
        "callDuration": 255,
        "status": "completed",
        "escalated": false,
        "ticketCreated": true,
        "ticketId": "TKT-78901",
        "metadata": {
          "region": "Central",
          "language": "English",
          "channel": "voice",
          "priority": "medium"
        }
      },
      {
        "callId": "CALL-D4E5F6",
        "callerId": "+1 (555) 987-6543",
        "agentId": "AGT-003",
        "startTime": "2026-01-19T14:10:00.000Z",
        "endTime": "2026-01-19T14:18:30.000Z",
        "callDuration": 510,
        "status": "escalated",
        "escalated": true,
        "ticketCreated": true,
        "ticketId": "TKT-78902",
        "metadata": {
          "region": "North",
          "language": "English",
          "channel": "voice",
          "priority": "high"
        }
      }
    ]
  },
  "meta": {
    "timestamp": "2026-01-19T14:30:00.000Z",
    "requestId": "req_calls_001",
    "pagination": {
      "currentPage": 1,
      "totalPages": 45,
      "totalRecords": 1123,
      "recordsPerPage": 25,
      "hasNextPage": true,
      "hasPreviousPage": false
    },
    "filters": {
      "status": null,
      "escalated": null,
      "fromDate": null,
      "toDate": null
    }
  }
}
```

#### Performance Notes

- Pagination is mandatory; unbounded queries are not permitted
- Default sort by startTime descending (most recent first)
- Compound indexes required for efficient filtering
- Target response time: < 500ms for standard queries
- Consider cursor-based pagination for high-volume scenarios

---

### 2.5 GET /api/v1/calls/{callId}

#### Purpose

Retrieves the complete details of a specific call record, including full conversation history, extracted data, and all metadata. This endpoint powers the Call Details page.

#### Request

**HTTP Method:** GET

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {token} | Yes |
| Accept | application/json | Yes |
| X-Organization-ID | {organizationId} | Yes |

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| callId | string | Yes | Unique call identifier |

#### Response

**HTTP Status:** 200 OK

**Response Body:**
```json
{
  "success": true,
  "data": {
    "organizationId": "ORG-ICP-001",
    "callId": "CALL-A1B2C3",
    "callerId": "+1 (555) 123-4567",
    "agentId": "AGT-001",
    "targetNumber": "+1 (800) 555-0100",
    "startTime": "2026-01-19T14:15:30.000Z",
    "endTime": "2026-01-19T14:19:45.000Z",
    "callDuration": 255,
    "status": "completed",
    "escalated": false,
    "escalationReason": null,
    "ticketCreated": true,
    "ticketId": "TKT-78901",
    "metadata": {
      "region": "Central",
      "language": "English",
      "channel": "voice",
      "priority": "medium",
      "queueTime": 12,
      "transferCount": 0,
      "holdTime": 0,
      "customerSegment": "standard",
      "sourceSystem": "ai-call-center-v2"
    },
    "extractedData": {
      "intent": "inquiry",
      "subIntent": "permit_status",
      "sentiment": "neutral",
      "sentimentScore": 0.65,
      "keywords": ["permit", "application", "status", "reference"],
      "entities": [
        {
          "type": "reference_number",
          "value": "REF-2024-78543",
          "confidence": 0.98
        }
      ],
      "resolution": "resolved",
      "resolutionCategory": "information_provided",
      "followUpRequired": false,
      "followUpReason": null
    },
    "chatHistory": [
      {
        "messageId": "msg_001",
        "role": "system",
        "content": "Call connected to AI agent.",
        "timestamp": "2026-01-19T14:15:30.000Z"
      },
      {
        "messageId": "msg_002",
        "role": "agent",
        "content": "Hello, thank you for calling ICP support. How may I assist you today?",
        "timestamp": "2026-01-19T14:15:32.000Z"
      },
      {
        "messageId": "msg_003",
        "role": "user",
        "content": "I need help with my permit application status.",
        "timestamp": "2026-01-19T14:15:45.000Z"
      },
      {
        "messageId": "msg_004",
        "role": "agent",
        "content": "I'd be happy to help you check your permit application status. Could you please provide your application reference number?",
        "timestamp": "2026-01-19T14:15:48.000Z"
      },
      {
        "messageId": "msg_005",
        "role": "user",
        "content": "Yes, it's REF-2024-78543.",
        "timestamp": "2026-01-19T14:16:05.000Z"
      },
      {
        "messageId": "msg_006",
        "role": "agent",
        "content": "Thank you. I can see your application REF-2024-78543 is currently under review. The expected processing time is 5-7 business days.",
        "timestamp": "2026-01-19T14:16:10.000Z"
      },
      {
        "messageId": "msg_007",
        "role": "user",
        "content": "Great, thank you for the information.",
        "timestamp": "2026-01-19T14:16:25.000Z"
      },
      {
        "messageId": "msg_008",
        "role": "agent",
        "content": "You're welcome. Is there anything else I can help you with today?",
        "timestamp": "2026-01-19T14:16:28.000Z"
      },
      {
        "messageId": "msg_009",
        "role": "user",
        "content": "No, that's all. Thank you.",
        "timestamp": "2026-01-19T14:16:40.000Z"
      },
      {
        "messageId": "msg_010",
        "role": "system",
        "content": "Call ended. Duration: 4 minutes 15 seconds.",
        "timestamp": "2026-01-19T14:19:45.000Z"
      }
    ],
    "aiMetrics": {
      "confidenceScore": 0.92,
      "responseLatency": {
        "average": 2.3,
        "max": 4.1,
        "min": 1.8
      },
      "intentRecognitionScore": 0.95,
      "conversationQualityScore": 0.88
    },
    "systemFields": {
      "createdAt": "2026-01-19T14:19:46.000Z",
      "updatedAt": "2026-01-19T14:19:46.000Z",
      "version": 1,
      "sourceSystem": "ai-call-center-v2",
      "processingStatus": "complete"
    }
  },
  "meta": {
    "timestamp": "2026-01-19T14:30:00.000Z",
    "requestId": "req_call_detail_001"
  }
}
```

**HTTP Status:** 404 Not Found (when call does not exist)

```json
{
  "success": false,
  "error": {
    "code": "CALL_NOT_FOUND",
    "message": "Call record with ID 'CALL-INVALID' was not found",
    "details": []
  },
  "meta": {
    "timestamp": "2026-01-19T14:30:00.000Z",
    "requestId": "req_call_detail_002"
  }
}
```

#### Performance Notes

- Single document lookup by indexed callId
- Target response time: < 100ms
- Consider caching frequently accessed call records
- Chat history may be large; monitor document size

---

## 3. MongoDB Data Model Requirements

### 3.1 Collection: calls

The primary collection storing all call records from the AI Call Center system.

### 3.2 Document Schema

```json
{
  "_id": "ObjectId",

  "organizationId": {
    "type": "string",
    "required": true,
    "description": "Unique identifier for the organization",
    "example": "ORG-ICP-001"
  },

  "callId": {
    "type": "string",
    "required": true,
    "unique": true,
    "description": "Unique identifier for the call record",
    "example": "CALL-A1B2C3D4"
  },

  "callerId": {
    "type": "string",
    "required": true,
    "description": "Phone number or identifier of the caller",
    "example": "+1 (555) 123-4567"
  },

  "agentId": {
    "type": "string",
    "required": true,
    "description": "Identifier of the AI agent handling the call",
    "example": "AGT-001"
  },

  "targetNumber": {
    "type": "string",
    "required": true,
    "description": "The ICP service number dialed",
    "example": "+1 (800) 555-0100"
  },

  "startTime": {
    "type": "date",
    "required": true,
    "description": "Timestamp when the call was initiated",
    "example": "2026-01-19T14:15:30.000Z"
  },

  "endTime": {
    "type": "date",
    "required": false,
    "description": "Timestamp when the call ended (null for ongoing calls)",
    "example": "2026-01-19T14:19:45.000Z"
  },

  "callDuration": {
    "type": "integer",
    "required": true,
    "description": "Duration of the call in seconds",
    "example": 255
  },

  "status": {
    "type": "string",
    "required": true,
    "enum": ["ongoing", "completed", "escalated", "transferred", "dropped", "missed"],
    "description": "Current status of the call",
    "example": "completed"
  },

  "escalated": {
    "type": "boolean",
    "required": true,
    "default": false,
    "description": "Flag indicating if the call was escalated to human agent"
  },

  "escalationReason": {
    "type": "string",
    "required": false,
    "description": "Reason for escalation if applicable",
    "example": "Customer requested human agent"
  },

  "ticketCreated": {
    "type": "boolean",
    "required": true,
    "default": false,
    "description": "Flag indicating if a support ticket was created"
  },

  "ticketId": {
    "type": "string",
    "required": false,
    "description": "Reference to associated support ticket if created",
    "example": "TKT-78901"
  },

  "metadata": {
    "type": "object",
    "required": true,
    "description": "Operational metadata for the call",
    "schema": {
      "region": {
        "type": "string",
        "description": "Geographic region of the caller"
      },
      "language": {
        "type": "string",
        "description": "Language used in the call"
      },
      "channel": {
        "type": "string",
        "enum": ["voice", "video", "chat"],
        "default": "voice",
        "description": "Communication channel"
      },
      "priority": {
        "type": "string",
        "enum": ["low", "medium", "high", "critical"],
        "description": "Call priority level"
      },
      "queueTime": {
        "type": "integer",
        "description": "Time spent in queue before connection (seconds)"
      },
      "transferCount": {
        "type": "integer",
        "description": "Number of times the call was transferred"
      },
      "holdTime": {
        "type": "integer",
        "description": "Total time the caller was on hold (seconds)"
      },
      "customerSegment": {
        "type": "string",
        "description": "Customer classification segment"
      },
      "sourceSystem": {
        "type": "string",
        "description": "System that originated the call record"
      }
    }
  },

  "extractedData": {
    "type": "object",
    "required": false,
    "description": "AI-extracted insights from the call",
    "schema": {
      "intent": {
        "type": "string",
        "description": "Primary intent identified"
      },
      "subIntent": {
        "type": "string",
        "description": "Secondary intent classification"
      },
      "sentiment": {
        "type": "string",
        "enum": ["positive", "neutral", "negative"],
        "description": "Overall call sentiment"
      },
      "sentimentScore": {
        "type": "number",
        "min": 0,
        "max": 1,
        "description": "Sentiment confidence score"
      },
      "keywords": {
        "type": "array",
        "items": "string",
        "description": "Key terms extracted from conversation"
      },
      "entities": {
        "type": "array",
        "description": "Named entities identified",
        "items": {
          "type": {
            "type": "string"
          },
          "value": {
            "type": "string"
          },
          "confidence": {
            "type": "number"
          }
        }
      },
      "resolution": {
        "type": "string",
        "enum": ["resolved", "pending", "escalated", "follow_up_required", "unresolved"],
        "description": "Resolution status"
      },
      "resolutionCategory": {
        "type": "string",
        "description": "Category of resolution"
      },
      "followUpRequired": {
        "type": "boolean",
        "description": "Flag for follow-up action needed"
      },
      "followUpReason": {
        "type": "string",
        "description": "Reason for required follow-up"
      }
    }
  },

  "chatHistory": {
    "type": "array",
    "required": true,
    "description": "Complete conversation transcript",
    "items": {
      "messageId": {
        "type": "string",
        "description": "Unique message identifier"
      },
      "role": {
        "type": "string",
        "enum": ["user", "agent", "system"],
        "description": "Role of the message sender"
      },
      "content": {
        "type": "string",
        "description": "Message content"
      },
      "timestamp": {
        "type": "date",
        "description": "Message timestamp"
      }
    }
  },

  "aiMetrics": {
    "type": "object",
    "required": false,
    "description": "AI performance metrics for the call",
    "schema": {
      "confidenceScore": {
        "type": "number",
        "description": "Overall AI confidence score"
      },
      "responseLatency": {
        "type": "object",
        "description": "Response time statistics"
      },
      "intentRecognitionScore": {
        "type": "number",
        "description": "Intent recognition accuracy"
      },
      "conversationQualityScore": {
        "type": "number",
        "description": "Conversation quality assessment"
      }
    }
  },

  "createdAt": {
    "type": "date",
    "required": true,
    "description": "Timestamp when the record was created",
    "auto": true
  },

  "updatedAt": {
    "type": "date",
    "required": true,
    "description": "Timestamp when the record was last updated",
    "auto": true
  }
}
```

### 3.3 Sample Document

```json
{
  "_id": "ObjectId('67890abcdef12345')",
  "organizationId": "ORG-ICP-001",
  "callId": "CALL-A1B2C3D4",
  "callerId": "+1 (555) 123-4567",
  "agentId": "AGT-001",
  "targetNumber": "+1 (800) 555-0100",
  "startTime": "2026-01-19T14:15:30.000Z",
  "endTime": "2026-01-19T14:19:45.000Z",
  "callDuration": 255,
  "status": "completed",
  "escalated": false,
  "escalationReason": null,
  "ticketCreated": true,
  "ticketId": "TKT-78901",
  "metadata": {
    "region": "Central",
    "language": "English",
    "channel": "voice",
    "priority": "medium",
    "queueTime": 12,
    "transferCount": 0,
    "holdTime": 0,
    "customerSegment": "standard",
    "sourceSystem": "ai-call-center-v2"
  },
  "extractedData": {
    "intent": "inquiry",
    "subIntent": "permit_status",
    "sentiment": "neutral",
    "sentimentScore": 0.65,
    "keywords": ["permit", "application", "status"],
    "entities": [
      {
        "type": "reference_number",
        "value": "REF-2024-78543",
        "confidence": 0.98
      }
    ],
    "resolution": "resolved",
    "resolutionCategory": "information_provided",
    "followUpRequired": false,
    "followUpReason": null
  },
  "chatHistory": [
    {
      "messageId": "msg_001",
      "role": "system",
      "content": "Call connected to AI agent.",
      "timestamp": "2026-01-19T14:15:30.000Z"
    },
    {
      "messageId": "msg_002",
      "role": "agent",
      "content": "Hello, thank you for calling ICP support.",
      "timestamp": "2026-01-19T14:15:32.000Z"
    }
  ],
  "aiMetrics": {
    "confidenceScore": 0.92,
    "responseLatency": {
      "average": 2.3,
      "max": 4.1,
      "min": 1.8
    },
    "intentRecognitionScore": 0.95,
    "conversationQualityScore": 0.88
  },
  "createdAt": "2026-01-19T14:19:46.000Z",
  "updatedAt": "2026-01-19T14:19:46.000Z"
}
```

---

## 4. Indexing & Performance Requirements

### 4.1 Required Indexes

| Index Name | Fields | Type | Purpose |
|------------|--------|------|---------|
| **idx_callId** | callId | Unique | Primary lookup by call identifier |
| **idx_organization_time** | organizationId, startTime | Compound, Descending | Organization-scoped time-based queries |
| **idx_status** | status | Single | Status filtering |
| **idx_escalated** | escalated | Single | Escalation filtering |
| **idx_organization_status_time** | organizationId, status, startTime | Compound | Combined filtering and sorting |
| **idx_agentId** | agentId | Single | Agent-based queries |
| **idx_createdAt** | createdAt | Single, Descending | Time-based pagination |
| **idx_concurrent** | organizationId, status, startTime | Compound, Partial | Concurrent calls calculation (status: ongoing) |

### 4.2 Index Definitions

```javascript
// Primary lookup index
db.calls.createIndex({ "callId": 1 }, { unique: true, name: "idx_callId" })

// Organization + time for dashboard queries
db.calls.createIndex(
  { "organizationId": 1, "startTime": -1 },
  { name: "idx_organization_time" }
)

// Status filtering
db.calls.createIndex({ "status": 1 }, { name: "idx_status" })

// Escalation filtering
db.calls.createIndex({ "escalated": 1 }, { name: "idx_escalated" })

// Combined filtering (most common query pattern)
db.calls.createIndex(
  { "organizationId": 1, "status": 1, "startTime": -1 },
  { name: "idx_organization_status_time" }
)

// Agent-based queries
db.calls.createIndex({ "agentId": 1 }, { name: "idx_agentId" })

// Time-based pagination
db.calls.createIndex({ "createdAt": -1 }, { name: "idx_createdAt" })

// Partial index for concurrent calls (only ongoing status)
db.calls.createIndex(
  { "organizationId": 1, "startTime": -1 },
  {
    name: "idx_concurrent",
    partialFilterExpression: { "status": "ongoing" }
  }
)
```

### 4.3 Analytics Query Support

For dashboard metrics aggregation, the following query patterns must be optimized:

| Query Pattern | Index Coverage | Expected Performance |
|---------------|----------------|---------------------|
| Count calls today by organization | idx_organization_time | < 50ms |
| Count by status for organization | idx_organization_status_time | < 100ms |
| List calls with pagination | idx_organization_time | < 200ms |
| Count concurrent calls | idx_concurrent (partial) | < 30ms |
| Get single call by ID | idx_callId | < 10ms |

### 4.4 Performance Targets

| Metric | Target | Maximum |
|--------|--------|---------|
| Single document lookup | < 10ms | 50ms |
| Paginated list query | < 200ms | 500ms |
| Dashboard aggregation | < 500ms | 2000ms |
| Concurrent calls count | < 30ms | 100ms |

---

## 5. Data Ownership & Source of Truth

### 5.1 Data Flow Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   AI Call Center System                  │
│                   (Data Producer)                        │
└─────────────────────────┬───────────────────────────────┘
                          │
                          │ Writes call records
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     MongoDB                              │
│              (Primary Data Store)                        │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │              calls collection                    │   │
│  │         (Source of Truth for Call Data)          │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────┘
                          │
                          │ Read-only queries
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Analytics Dashboard Backend                 │
│                 (Read-only Consumer)                     │
└─────────────────────────┬───────────────────────────────┘
                          │
                          │ API responses
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Analytics Dashboard Frontend                │
│              (Visualization Layer)                       │
└─────────────────────────────────────────────────────────┘
```

### 5.2 Data Ownership

| Aspect | Owner | Responsibility |
|--------|-------|----------------|
| **Data Production** | AI Call Center System | Creating and updating call records |
| **Data Storage** | Database Team | MongoDB maintenance, backups, availability |
| **Data Access** | Analytics Dashboard | Read-only querying and aggregation |
| **Data Integrity** | AI Call Center System | Ensuring accurate and complete records |

### 5.3 Access Control

| System | Access Level | Operations Permitted |
|--------|--------------|---------------------|
| AI Call Center | Read/Write | INSERT, UPDATE |
| Analytics Dashboard | Read Only | SELECT, AGGREGATE |
| Reporting Services | Read Only | SELECT, AGGREGATE |
| Administrative Tools | Read Only | SELECT (with audit) |

---

## 6. Future Extensibility

### 6.1 Ticketing Integration

**Objective:** Enable seamless integration with human call center ticketing systems.

**Planned Enhancements:**

| Feature | Description | API Impact |
|---------|-------------|------------|
| Ticket sync | Real-time ticket status updates | New webhook endpoints |
| Ticket details | Embedded ticket information in call records | Extended response schema |
| Ticket creation | Dashboard-initiated ticket creation | POST endpoint (exception to read-only) |

**Schema Extensions:**
```json
{
  "ticketing": {
    "ticketId": "string",
    "ticketStatus": "string",
    "ticketPriority": "string",
    "assignedTo": "string",
    "createdAt": "date",
    "resolvedAt": "date",
    "ticketCategory": "string",
    "ticketSubCategory": "string"
  }
}
```

### 6.2 Multi-Organization Support

**Objective:** Enable the platform to serve multiple federal organizations.

**Architectural Considerations:**

| Aspect | Approach |
|--------|----------|
| Data isolation | Organization-scoped queries with mandatory filtering |
| Authentication | Organization-aware JWT claims |
| Authorization | Role-based access within organization context |
| Indexes | Compound indexes with organizationId as leading field |

**API Changes:**
- X-Organization-ID header becomes mandatory for all endpoints
- Response filtering enforced at database query level
- Cross-organization queries prohibited at API layer

### 6.3 Advanced Analytics

**Objective:** Provide deeper analytical capabilities for operational intelligence.

**Planned Features:**

| Feature | Description | Implementation |
|---------|-------------|----------------|
| Trend analysis | Historical trend identification | Time-series aggregation |
| Anomaly detection | Unusual pattern alerting | Statistical analysis |
| Predictive metrics | Volume forecasting | ML model integration |
| Custom reports | User-defined report generation | Report builder API |
| Export capabilities | Data export for external analysis | CSV/Excel generation |

**New API Endpoints (Planned):**
- GET /api/v1/analytics/trends
- GET /api/v1/analytics/forecasts
- GET /api/v1/reports
- POST /api/v1/reports/generate
- GET /api/v1/exports/{exportId}

### 6.4 Real-time Capabilities

**Objective:** Enable real-time updates for live monitoring scenarios.

**Planned Implementation:**

| Capability | Technology | Use Case |
|------------|------------|----------|
| Live metrics | WebSocket | Concurrent calls counter |
| Call status updates | Server-Sent Events | Status changes |
| Alert notifications | WebSocket | Escalation alerts |

---

## 7. Appendix

### 7.1 HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource does not exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |
| 503 | Service Unavailable | Temporary service outage |

### 7.2 Error Codes

| Code | Description |
|------|-------------|
| VALIDATION_ERROR | Request validation failed |
| AUTHENTICATION_REQUIRED | No authentication provided |
| INVALID_TOKEN | Authentication token is invalid |
| PERMISSION_DENIED | User lacks required permissions |
| CALL_NOT_FOUND | Specified call record not found |
| ORGANIZATION_NOT_FOUND | Specified organization not found |
| RATE_LIMIT_EXCEEDED | Too many requests |
| INTERNAL_ERROR | Unexpected system error |

### 7.3 Glossary

| Term | Definition |
|------|------------|
| **Call Record** | A document representing a single call interaction |
| **Escalation** | Transfer of a call from AI agent to human agent |
| **Concurrent Calls** | Number of calls currently in progress |
| **Extracted Data** | AI-derived insights from call conversation |
| **Chat History** | Complete transcript of call conversation |

---

**Document Revision History:**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | January 2026 | Architecture Team | Initial release |

---

*This document is the property of ICP and is intended for use by authorized technical personnel only.*
