# Requirements Document

## Introduction

The enhanced webhook functionality provides developers with comprehensive control over webhook behavior in the Sinch DevKit simulator. This includes configurable webhook modes (auto, delayed, manual), manual webhook triggering capabilities, and improved webhook management through the CLI interface.

## Requirements

### Requirement 1

**User Story:** As a developer testing webhook integration, I want to configure different webhook delivery modes, so that I can simulate various real-world scenarios including immediate delivery, delayed delivery, and manual testing.

#### Acceptance Criteria

1. WHEN the simulator receives a message with callback_url THEN the system SHALL support three webhook modes: auto, delayed, and manual
2. IF webhook mode is "auto" THEN the system SHALL immediately send the webhook after message receipt
3. IF webhook mode is "delayed" THEN the system SHALL wait for a configurable delay period before sending the webhook
4. IF webhook mode is "manual" THEN the system SHALL only send webhooks when manually triggered via CLI
5. WHEN webhook mode is configured THEN the system SHALL persist this setting in the configuration file

### Requirement 2

**User Story:** As a developer, I want to manually trigger webhooks for specific messages, so that I can test webhook handling at precise moments during my development process.

#### Acceptance Criteria

1. WHEN the user runs `sinch-devkit webhooks trigger [message_id]` THEN the system SHALL send a webhook for the specified message
2. IF the message_id exists and has a callback_url THEN the system SHALL send the webhook immediately
3. IF the message_id does not exist THEN the system SHALL display an error message
4. IF the message has no callback_url THEN the system SHALL display an appropriate error message
5. WHEN a webhook is manually triggered THEN the system SHALL log the webhook attempt in the database

### Requirement 3

**User Story:** As a developer, I want to configure webhook delay timing, so that I can simulate realistic message delivery delays that occur in production environments.

#### Acceptance Criteria

1. WHEN webhook mode is set to "delayed" THEN the system SHALL use a configurable delay value
2. WHEN delay is configured THEN the system SHALL accept delay values in milliseconds
3. IF no delay is configured THEN the system SHALL use a default delay of 30 seconds
4. WHEN delayed webhook is scheduled THEN the system SHALL show pending status until delivery
5. WHEN delayed webhook is sent THEN the system SHALL update the status to success or failed

### Requirement 4

**User Story:** As a developer, I want enhanced CLI commands for webhook management, so that I can easily monitor and control webhook behavior during testing.

#### Acceptance Criteria

1. WHEN the user runs `sinch-devkit webhooks list` THEN the system SHALL display all webhook attempts with their status
2. WHEN listing webhooks THEN the system SHALL show message_id, callback_url, status, response_code, and timestamp
3. WHEN the user runs `sinch-devkit config webhook-mode [mode]` THEN the system SHALL set the webhook mode to auto, delayed, or manual
4. WHEN the user runs `sinch-devkit config webhook-delay [ms]` THEN the system SHALL set the webhook delay in milliseconds
5. WHEN configuration is changed THEN the system SHALL display confirmation of the new settings

### Requirement 5

**User Story:** As a developer, I want webhook retry functionality, so that I can test how my application handles webhook delivery failures and retries.

#### Acceptance Criteria

1. WHEN a webhook delivery fails THEN the system SHALL support configurable retry attempts
2. IF retry is enabled THEN the system SHALL attempt redelivery after exponential backoff delays
3. WHEN maximum retries are reached THEN the system SHALL mark the webhook as permanently failed
4. WHEN webhook is retried THEN the system SHALL log each retry attempt with timestamp and response
5. WHEN retry configuration is set THEN the system SHALL persist retry settings in the configuration file