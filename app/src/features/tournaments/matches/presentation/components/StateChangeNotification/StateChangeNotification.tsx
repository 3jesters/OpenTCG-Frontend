/**
 * OpenTCG Frontend - State Change Notification Component
 * Displays temporary notifications for match state changes
 */

import React, { useEffect, useState } from 'react';
import { StateChange } from '../../../application/utils/stateChangeDetection';

interface StateChangeNotificationProps {
  changes: StateChange[];
  onDismiss?: () => void;
  autoDismissMs?: number;
}

/**
 * Component to display state change notifications
 * Auto-dismisses after a set time or can be manually dismissed
 */
export const StateChangeNotification: React.FC<StateChangeNotificationProps> = ({
  changes,
  onDismiss,
  autoDismissMs = 5000,
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (changes.length === 0) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      if (onDismiss) {
        onDismiss();
      }
    }, autoDismissMs);

    return () => clearTimeout(timer);
  }, [changes, autoDismissMs, onDismiss]);

  if (!visible || changes.length === 0) {
    return null;
  }

  const getNotificationColor = (type: StateChange['type']): string => {
    switch (type) {
      case 'action':
        return 'bg-blue-100 border-blue-500 text-blue-800';
      case 'hp_change':
        return 'bg-red-100 border-red-500 text-red-800';
      case 'card_movement':
        return 'bg-purple-100 border-purple-500 text-purple-800';
      case 'status_change':
        return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case 'turn_change':
        return 'bg-green-100 border-green-500 text-green-800';
      case 'phase_change':
        return 'bg-indigo-100 border-indigo-500 text-indigo-800';
      case 'resource_change':
        return 'bg-gray-100 border-gray-500 text-gray-800';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-800';
    }
  };

  const getIcon = (type: StateChange['type']): string => {
    switch (type) {
      case 'action':
        return '⚡';
      case 'hp_change':
        return '❤️';
      case 'card_movement':
        return '🃏';
      case 'status_change':
        return '⚠️';
      case 'turn_change':
        return '🔄';
      case 'phase_change':
        return '📋';
      case 'resource_change':
        return '📊';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {changes.map((change, index) => (
        <div
          key={index}
          className={`
            ${getNotificationColor(change.type)}
            border-l-4 rounded-lg shadow-lg p-4
            flex items-start gap-3
            fade-in-slide
          `}
        >
          <span className="text-xl flex-shrink-0">{getIcon(change.type)}</span>
          <div className="flex-1">
            <p className="font-semibold text-sm">{change.description}</p>
            {change.details && Object.keys(change.details).length > 0 && (
              <details className="mt-2 text-xs">
                <summary className="cursor-pointer text-opacity-70 hover:text-opacity-100">
                  Details
                </summary>
                <pre className="mt-1 text-xs bg-white bg-opacity-50 p-2 rounded overflow-x-auto">
                  {JSON.stringify(change.details, null, 2)}
                </pre>
              </details>
            )}
          </div>
          <button
            onClick={() => {
              setVisible(false);
              if (onDismiss) {
                onDismiss();
              }
            }}
            className="flex-shrink-0 text-opacity-70 hover:text-opacity-100 transition-opacity"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default StateChangeNotification;

