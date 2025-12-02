/**
 * OpenTCG Frontend - Message Types
 * Types for message/notification system
 */

import { ActionData } from '../../../../../shared/types/common.types';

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
  details?: ActionData;
}

