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
  private timeouts: Map<string, { timeout: NodeJS.Timeout; createdAt: number; delay: number; originalDelay: number }> = new Map();
  private isPaused: boolean = false;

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
      const removedMessage = this.messages.shift();
      if (removedMessage) {
        this.cancelTimeout(removedMessage.id);
      }
    }

    this.notifyListeners();

    // Auto-dismiss if enabled
    if (message.autoDismiss && message.dismissAfter) {
      this.scheduleDismiss(id, message.dismissAfter);
    }

    return id;
  }

  /**
   * Schedule auto-dismiss for a message
   */
  private scheduleDismiss(id: string, delay: number): void {
    // Cancel existing timeout if any
    this.cancelTimeout(id);

    const createdAt = Date.now();
    const timeout = setTimeout(() => {
      if (!this.isPaused) {
        this.removeMessage(id);
      }
      this.timeouts.delete(id);
    }, delay);

    this.timeouts.set(id, { timeout, createdAt, delay, originalDelay: delay });
  }

  /**
   * Cancel timeout for a message
   */
  private cancelTimeout(id: string): void {
    const timeoutData = this.timeouts.get(id);
    if (timeoutData) {
      clearTimeout(timeoutData.timeout);
      this.timeouts.delete(id);
    }
  }

  /**
   * Pause auto-dismiss for all messages
   */
  pauseAutoDismiss(): void {
    if (this.isPaused) return;

    this.isPaused = true;
    
    // Cancel all active timeouts and calculate remaining time
    this.timeouts.forEach((timeoutData) => {
      clearTimeout(timeoutData.timeout);
      // Calculate remaining time based on original delay
      const elapsed = Date.now() - timeoutData.createdAt;
      const remaining = Math.max(0, timeoutData.delay - elapsed);
      // Update the delay to the remaining time
      timeoutData.delay = remaining;
      timeoutData.createdAt = Date.now();
    });
  }

  /**
   * Resume auto-dismiss for all messages
   */
  resumeAutoDismiss(): void {
    if (!this.isPaused) return;

    this.isPaused = false;

    // Reschedule all paused timeouts with their remaining time
    this.timeouts.forEach((timeoutData, id) => {
      const timeout = setTimeout(() => {
        this.removeMessage(id);
        this.timeouts.delete(id);
      }, timeoutData.delay);
      
      timeoutData.timeout = timeout;
      timeoutData.createdAt = Date.now();
    });
  }

  /**
   * Remove a message by ID
   */
  removeMessage(id: string): void {
    this.cancelTimeout(id);
    this.messages = this.messages.filter((msg) => msg.id !== id);
    this.notifyListeners();
  }

  /**
   * Clear all messages
   */
  clearMessages(): void {
    // Cancel all timeouts
    this.timeouts.forEach((timeoutData) => {
      clearTimeout(timeoutData.timeout);
    });
    this.timeouts.clear();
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

