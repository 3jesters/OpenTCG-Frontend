/**
 * OpenTCG Frontend - Message Types
 * Types for message/notification system
 */

/**
 * Message type enum
 */
export enum MessageType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  WARNING = 'WARNING',
  STATE_CHANGE = 'STATE_CHANGE',
  OPPONENT_ACTION = 'OPPONENT_ACTION',
}

/**
 * Message interface
 */
export interface Message {
  id: string;
  type: MessageType;
  title?: string;
  content: string;
  timestamp: number;
  autoDismiss?: boolean;
  dismissAfter?: number; // milliseconds
  details?: Record<string, unknown>;
}

