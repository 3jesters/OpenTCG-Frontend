/**
 * OpenTCG Frontend - Message Queue Component
 * Displays message notifications in a queue
 */

import React, { useState, useEffect, useRef } from 'react';
import { Message, MessageType } from '../../../domain/types/messages.types';
import { messageStore } from '../../../application/state/messageStore';

interface MessageQueueProps {
  maxMessages?: number;
}

/**
 * Component to display message queue
 * Positioned top-right, stacks messages vertically
 */
export const MessageQueue: React.FC<MessageQueueProps> = ({
  maxMessages = 5,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // Subscribe to message store
    const unsubscribe = messageStore.subscribe((newMessages) => {
      setMessages(newMessages.slice(0, maxMessages));
    });

    // Get initial messages
    setMessages(messageStore.getMessages().slice(0, maxMessages));

    return unsubscribe;
  }, [maxMessages]);

  // Handle hover state to pause/resume auto-dismiss
  const prevHoveredRef = useRef<boolean | null>(null);
  
  useEffect(() => {
    // Skip on initial mount
    if (prevHoveredRef.current === null) {
      prevHoveredRef.current = isHovered;
      return;
    }

    // Only call pause/resume when hover state actually changes
    if (isHovered && !prevHoveredRef.current) {
      messageStore.pauseAutoDismiss();
    } else if (!isHovered && prevHoveredRef.current) {
      messageStore.resumeAutoDismiss();
    }
    
    prevHoveredRef.current = isHovered;
    
    // Cleanup: resume on unmount if paused
    return () => {
      if (isHovered) {
        messageStore.resumeAutoDismiss();
      }
    };
  }, [isHovered]);

  const getMessageColor = (type: MessageType): string => {
    switch (type) {
      case MessageType.SUCCESS:
        return 'bg-green-100 border-green-500 text-green-800';
      case MessageType.ERROR:
        return 'bg-red-100 border-red-500 text-red-800';
      case MessageType.WARNING:
        return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case MessageType.INFO:
        return 'bg-blue-100 border-blue-500 text-blue-800';
      case MessageType.STATE_CHANGE:
        return 'bg-purple-100 border-purple-500 text-purple-800';
      case MessageType.OPPONENT_ACTION:
        return 'bg-indigo-100 border-indigo-500 text-indigo-800';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-800';
    }
  };

  const getIcon = (type: MessageType): string => {
    switch (type) {
      case MessageType.SUCCESS:
        return '✓';
      case MessageType.ERROR:
        return '✕';
      case MessageType.WARNING:
        return '⚠';
      case MessageType.INFO:
        return 'ℹ';
      case MessageType.STATE_CHANGE:
        return '🔄';
      case MessageType.OPPONENT_ACTION:
        return '⚡';
      default:
        return '•';
    }
  };

  if (messages.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed top-4 right-4 z-50 max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto overflow-x-hidden pr-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col gap-2">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`
              ${getMessageColor(message.type)}
              border-l-4 rounded-lg shadow-lg p-4 fade-in-slide
              flex items-start gap-3
              flex-shrink-0
            `}
          >
            <span className="text-xl flex-shrink-0 font-bold">
              {getIcon(message.type)}
            </span>
            <div className="flex-1 min-w-0">
              {message.title && (
                <p className="font-semibold text-sm mb-1">{message.title}</p>
              )}
              <p className="text-sm">{message.content}</p>
              {message.details && Object.keys(message.details).length > 0 && (
                <details className="mt-2 text-xs">
                  <summary className="cursor-pointer text-opacity-70 hover:text-opacity-100">
                    Details
                  </summary>
                  <pre className="mt-1 text-xs bg-white bg-opacity-50 p-2 rounded overflow-x-auto">
                    {JSON.stringify(message.details, null, 2)}
                  </pre>
                </details>
              )}
            </div>
            <button
              onClick={() => messageStore.removeMessage(message.id)}
              className="flex-shrink-0 text-opacity-70 hover:text-opacity-100 transition-opacity"
              aria-label="Dismiss message"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MessageQueue;

