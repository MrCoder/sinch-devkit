# Implementation Plan

- [ ] 1. Add manual webhook trigger button to web dashboard

  - [ ] 1.1 Add trigger button to webhook table rows

    - Modify the webhook table HTML in server.ts to include a "Trigger" button for each webhook
    - Add JavaScript click handler for trigger button that calls API endpoint
    - Style the trigger button to match existing dashboard design
    - Only show trigger button for webhooks that haven't been sent yet or failed
    - _Requirements: 2.1, 2.2_

  - [ ] 1.2 Create sample webhook endpoint for demo purposes

    - Add GET/POST `/demo-webhook` endpoint in server.ts that acts as a sample customer webhook handler
    - Log received webhook payloads to console with timestamp and formatting
    - Return HTTP 200 OK response to simulate successful webhook receipt
    - Display received webhooks in a simple HTML page at `/demo-webhook` for easy viewing
    - Add instructions in dashboard on how to use `http://localhost:5000/demo-webhook` as callback_url for testing
    - _Requirements: 2.1, 2.2_

  - [ ] 1.3 Create API endpoint for manual webhook triggering with failure logging
    - Add POST `/internal/webhooks/trigger/:messageId` endpoint in server.ts
    - Implement webhook triggering logic that sends HTTP POST to callback_url
    - Log all webhook attempts (success and failure) with detailed error information
    - Update webhook status in database: Success, Failed, or Pending
    - Store HTTP response codes and error messages for failed attempts
    - Return JSON response with success/failure status and error details for UI feedback
    - _Requirements: 2.1, 2.2, 2.5, 5.1, 5.4_

- [ ] 2. Add webhook delay controls to web dashboard

  - [ ] 2.1 Add delay button to message table rows

    - Modify the message table HTML to include "Send Webhook in 30s" button for messages with callback_url
    - Add JavaScript click handler that calls delayed webhook API endpoint
    - Show countdown timer or status indicator when delay is active
    - Disable delay button if webhook has already been sent
    - _Requirements: 3.1, 3.2, 3.4_

  - [ ] 2.2 Create API endpoint for delayed webhook scheduling
    - Add POST `/internal/webhooks/delay/:messageId` endpoint that accepts delay parameter
    - Implement setTimeout-based delayed webhook sending
    - Store scheduled webhook information in memory or database
    - Update webhook status to "Scheduled" and show scheduled time
    - _Requirements: 3.1, 3.3, 3.4, 3.5_

- [ ] 3. Enhance database schema for webhook status and failure tracking

  - Add is_manual_trigger, scheduled_at, retry_count, and error_message columns to webhooks table
  - Update webhook insertion logic to track manual vs automatic triggers
  - Add database queries to support webhook scheduling, retry tracking, and failure logging
  - Store detailed error information for failed webhook attempts
  - Create simple migration logic to add new columns to existing table
  - _Requirements: 2.5, 3.4, 3.5, 5.1, 5.4_

- [ ] 4. Add webhook mode toggle to web dashboard

  - [ ] 4.1 Create webhook mode control panel in dashboard header

    - Add radio buttons or dropdown for Auto/Manual/Delayed modes in dashboard HTML
    - Add JavaScript to handle mode changes and call configuration API
    - Display current webhook mode prominently in dashboard
    - Show mode-specific help text explaining behavior
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ] 4.2 Create webhook mode configuration API endpoints
    - Add GET/POST `/internal/config/webhook-mode` endpoints for mode management
    - Store webhook mode in memory or simple configuration file
    - Apply webhook mode to new messages based on current setting
    - Return current configuration when dashboard loads
    - _Requirements: 1.4, 1.5, 4.3, 4.4_

- [ ] 5. Implement webhook mode behavior in message processing

  - [ ] 5.1 Modify message creation to respect webhook mode

    - Update `/v1/messages` endpoint to check current webhook mode before scheduling
    - If mode is "auto", send webhook immediately (existing behavior)
    - If mode is "manual", create webhook record but don't send until triggered
    - If mode is "delayed", schedule webhook with default delay
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ] 5.2 Add webhook status indicators to dashboard
    - Update message and webhook tables to show clear status: Sent, Pending, Scheduled, Failed
    - Add visual indicators (colors, icons) for different webhook states
    - Show scheduled time for delayed webhooks
    - Add refresh functionality to update status in real-time
    - _Requirements: 3.4, 3.5, 4.1, 4.2_

- [ ] 6. Add comprehensive retry functionality through UI

  - [ ] 6.1 Add retry button for failed webhooks with detailed logging

    - Add "Retry" button to webhook table rows for failed webhooks only
    - Implement retry logic that attempts webhook delivery again with full error logging
    - Update webhook status, response code, and error message after retry attempt
    - Track retry count in database and display retry history in webhook list
    - Show detailed failure reason (network error, HTTP error code, timeout, etc.)
    - _Requirements: 5.1, 5.2, 5.4_

  - [ ] 6.2 Add automatic retry with failure categorization
    - Implement automatic retry logic with fixed delay (30 seconds) for retryable failures
    - Categorize failures: Network errors (retry), 4xx errors (don't retry), 5xx errors (retry)
    - Limit maximum retry attempts to 3 attempts per webhook
    - Update webhook status to show retry attempts, next retry time, and failure category
    - Add option to disable automatic retries through dashboard toggle
    - Log all retry attempts with timestamps and failure reasons
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 7. Enhance dashboard with real-time updates

  - Add auto-refresh functionality to dashboard (every 5-10 seconds)
  - Update webhook and message status without full page reload
  - Show live countdown timers for scheduled webhooks
  - Add manual refresh button for immediate updates
  - _Requirements: 3.4, 3.5, 4.1, 4.2_

- [ ] 8. Add comprehensive error handling and user feedback

  - Add proper error messages for failed webhook triggers
  - Show success/failure notifications in dashboard UI
  - Handle network errors gracefully with user-friendly messages
  - Add validation for webhook URLs and provide feedback
  - _Requirements: 2.3, 2.4, 5.1, 5.2_

- [ ] 9. Create basic test coverage for new functionality
  - Write unit tests for new API endpoints (trigger, delay, config)
  - Add integration tests for webhook mode switching
  - Create tests for manual trigger and delay functionality
  - Add tests for retry mechanism and status tracking
  - _Requirements: All requirements_
