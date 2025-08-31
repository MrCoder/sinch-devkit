# Design Document

## Overview

The enhanced webhook management system extends the existing Sinch DevKit simulator with comprehensive webhook control capabilities. The design builds upon the current architecture while adding configurable webhook modes, manual triggering, retry mechanisms, and enhanced CLI management commands.

## Architecture

The enhanced webhook system maintains the existing client-server architecture but extends both components and shows the complete webhook delivery flow to customer servers:

```
┌─────────────────┐    ┌──────────────────────────────────────┐    ┌─────────────────────┐
│   CLI Client    │    │        DevKit Server Components      │    │  Customer's Server  │
│                 │    │                                      │    │                     │
│ • webhook cmds  │◄──►│  ┌─────────────────────────────────┐ │    │ ┌─────────────────┐ │
│ • config mgmt   │    │  │     Webhook Scheduler           │ │    │ │ Webhook Handler │ │
│ • manual trigger│    │  │  • Mode-based routing           │ │───►│ │ /sinch-webhook  │ │
│                 │    │  │  • Delay management             │ │    │ │ (POST endpoint) │ │
└─────────────────┘    │  │  • Retry logic                  │ │    │ └─────────────────┘ │
                       │  └─────────────────────────────────┘ │    │                     │
┌─────────────────┐    │  ┌─────────────────────────────────┐ │    │ ┌─────────────────┐ │
│  Config System  │◄──►│  │     Database Layer              │ │    │ │ Application     │ │
│                 │    │  │  • Webhook attempts             │ │    │ │ Logic           │ │
│ • webhook modes │    │  │  • Retry tracking               │ │    │ │                 │ │
│ • delay settings│    │  │  • Configuration storage        │ │    │ └─────────────────┘ │
│ • retry config  │    │  └─────────────────────────────────┘ │    └─────────────────────┘
└─────────────────┘    └──────────────────────────────────────┘
                                        │
                       ┌─────────────────────────────────────────┐
                       │          Webhook Flow                   │
                       │                                         │
                       │ 1. Message sent to /v1/messages         │
                       │ 2. Scheduler determines delivery mode   │
                       │ 3. HTTP POST to customer callback_url   │
                       │ 4. Response logged & retries if needed  │
                       └─────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Enhanced Configuration System (`src/config.ts`)

**Current State:** Basic configuration with webhook mode and delay
**Enhancements:**
- Add retry configuration options
- Add webhook mode validation
- Add configuration persistence for all webhook settings

```typescript
interface WebhookConfig {
  mode: 'auto' | 'delayed' | 'manual';
  delayMs: number;
  retry: {
    enabled: boolean;
    maxAttempts: number;
    backoffMultiplier: number;
    initialDelayMs: number;
  };
}
```

### 2. Webhook Scheduler Enhancement (`src/webhook-scheduler.ts`)

**New Component:** Centralized webhook scheduling and delivery management
**Responsibilities:**
- Mode-based webhook routing
- Delay scheduling with setTimeout
- Retry logic with exponential backoff
- Status tracking and logging

```typescript
interface WebhookScheduler {
  scheduleWebhook(message: Message, config: WebhookConfig): Promise<void>;
  triggerWebhook(messageId: string): Promise<WebhookResult>;
  retryWebhook(webhookId: string): Promise<WebhookResult>;
  cancelScheduledWebhook(messageId: string): boolean;
}
```

### 3. Enhanced CLI Commands (`src/cli.ts`)

**Current State:** Basic webhook listing
**Enhancements:**
- Manual webhook triggering: `webhooks trigger [message_id]`
- Configuration management: `config webhook-mode [mode]`, `config webhook-delay [ms]`
- Enhanced webhook listing with retry information

### 4. Database Schema Extensions (`src/database.ts`)

**Current Schema:** Basic webhooks table
**Enhancements:**
- Add retry tracking fields
- Add scheduled webhook tracking
- Add configuration storage table

```sql
-- Enhanced webhooks table
ALTER TABLE webhooks ADD COLUMN retry_count INTEGER DEFAULT 0;
ALTER TABLE webhooks ADD COLUMN next_retry_at DATETIME;
ALTER TABLE webhooks ADD COLUMN is_manual_trigger BOOLEAN DEFAULT FALSE;

-- New scheduled_webhooks table for delayed webhooks
CREATE TABLE scheduled_webhooks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message_id TEXT NOT NULL,
  scheduled_at DATETIME NOT NULL,
  status TEXT DEFAULT 'Scheduled',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Configuration storage table
CREATE TABLE config_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Data Models

### WebhookAttempt
```typescript
interface WebhookAttempt {
  id: string;
  messageId: string;
  url: string;
  payload: string;
  status: 'Pending' | 'Scheduled' | 'Success' | 'Failed' | 'Retrying';
  responseCode?: number;
  retryCount: number;
  nextRetryAt?: Date;
  isManualTrigger: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### ScheduledWebhook
```typescript
interface ScheduledWebhook {
  id: string;
  messageId: string;
  scheduledAt: Date;
  status: 'Scheduled' | 'Cancelled' | 'Executed';
  createdAt: Date;
}
```

## Error Handling

### Webhook Delivery Failures
- **Network Errors:** Retry with exponential backoff
- **HTTP 4xx Errors:** Log as permanent failure, no retry
- **HTTP 5xx Errors:** Retry according to configuration
- **Timeout Errors:** Retry with increased timeout

### Configuration Validation
- **Invalid Modes:** Reject with clear error message
- **Invalid Delays:** Accept positive integers only, minimum 1000ms
- **Invalid Retry Settings:** Validate max attempts (1-10), backoff multiplier (1.0-5.0)

### CLI Error Handling
- **Missing Message ID:** Display usage help and available message IDs
- **Invalid Message ID:** Show error with suggestion to list messages
- **Server Not Running:** Clear error message with start instructions

## Testing Strategy

### Unit Tests
1. **WebhookScheduler Tests**
   - Mode-based routing logic
   - Delay calculation and scheduling
   - Retry logic with various failure scenarios
   - Manual trigger functionality

2. **Configuration Tests**
   - Configuration loading and validation
   - Default value handling
   - Invalid configuration rejection

3. **Database Tests**
   - Webhook attempt logging
   - Retry tracking updates
   - Scheduled webhook management

### Integration Tests
1. **CLI Integration**
   - Manual webhook triggering end-to-end
   - Configuration command functionality
   - Enhanced listing with retry information

2. **Server Integration**
   - Webhook mode switching during runtime
   - Delayed webhook execution
   - Retry mechanism with real HTTP calls

### End-to-End Tests
1. **Webhook Flow Tests**
   - Auto mode: immediate webhook delivery
   - Delayed mode: webhook delivery after configured delay
   - Manual mode: webhook delivery only on manual trigger

2. **Retry Flow Tests**
   - Failed webhook retry with exponential backoff
   - Maximum retry limit enforcement
   - Retry cancellation on success

## Implementation Phases

### Phase 1: Core Webhook Scheduler
- Implement WebhookScheduler class
- Add mode-based routing logic
- Integrate with existing server webhook handling

### Phase 2: Configuration Enhancement
- Extend configuration system with retry settings
- Add configuration validation
- Implement configuration persistence

### Phase 3: CLI Enhancements
- Add manual webhook trigger command
- Add configuration management commands
- Enhance webhook listing with retry information

### Phase 4: Retry Mechanism
- Implement exponential backoff retry logic
- Add retry tracking to database
- Integrate retry mechanism with scheduler

### Phase 5: Testing and Polish
- Comprehensive test coverage
- Error handling improvements
- Documentation updates