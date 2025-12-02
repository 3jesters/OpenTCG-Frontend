/**
 * OpenTCG Frontend - Message Store
 * Simple message queue management for match notifications
 */

import { Message, MessageType } from '../../domain/types/messages.types';
import { ActionData } from '../../../../../shared/types/common.types';

const MAX_MESSAGES = 5;
const DEFAULT_DISMISS_TIME = 5000; // 5 seconds

/**
 * Message store class
 */
class MessageStore {
  private messages: Message[] = [];
  private listeners: Set<(messages: Message[]) => void> = new Set();

  /**
   * Add a message to the queue
   */
  addMessage(
    type: MessageType,
    content: string,
    options?: {
      title?: string;
      autoDismiss?: boolean;
      dismissAfter?: number;
      details?: ActionData;
    }
  ): string {
    const id = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const message: Message = {
      id,
      type,
      content,
      title: options?.title,
      timestamp: Date.now(),
      autoDismiss: options?.autoDismiss ?? true,
      dismissAfter: options?.dismissAfter ?? DEFAULT_DISMISS_TIME,
      details: options?.details,
    };

    this.messages.push(message);

    // Limit message count
    if (this.messages.length > MAX_MESSAGES) {
      this.messages.shift();
    }

    this.notifyListeners();

    // Auto-dismiss if enabled
    if (message.autoDismiss && message.dismissAfter) {
      setTimeout(() => {
        this.removeMessage(id);
      }, message.dismissAfter);
    }

    return id;
  }

  /**
   * Remove a message by ID
   */
  removeMessage(id: string): void {
    this.messages = this.messages.filter((msg) => msg.id !== id);
    this.notifyListeners();
  }

  /**
   * Clear all messages
   */
  clearMessages(): void {
    this.messages = [];
    this.notifyListeners();
  }

  /**
   * Get all messages
   */
  getMessages(): Message[] {
    return [...this.messages];
  }

  /**
   * Subscribe to message changes
   */
  subscribe(listener: (messages: Message[]) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    const messages = this.getMessages();
    this.listeners.forEach((listener) => listener(messages));
  }
}

/**
 * Global message store instance
 */
export const messageStore = new MessageStore();

