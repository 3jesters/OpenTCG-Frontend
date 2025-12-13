/**
 * OpenTCG Frontend - Status Effect Indicator Component
 * Displays status effect badges with animations and poison damage amount
 */

import React from 'react';
import { StatusEffect } from '../../../domain/types/match.types';

interface StatusEffectIndicatorProps {
  statusEffect: StatusEffect;
  poisonDamageAmount?: number; // Only present when POISONED
  size?: 'small' | 'medium' | 'large';
  showAnimation?: boolean;
  className?: string;
}

export const StatusEffectIndicator: React.FC<StatusEffectIndicatorProps> = ({
  statusEffect,
  poisonDamageAmount,
  size = 'medium',
  showAnimation = true,
  className = '',
}) => {
  if (statusEffect === StatusEffect.NONE) {
    return null;
  }

  const getStatusEffectColor = (status: StatusEffect): string => {
    switch (status) {
      case StatusEffect.POISONED:
        return 'bg-purple-500';
      case StatusEffect.BURNED:
        return 'bg-orange-500';
      case StatusEffect.PARALYZED:
        return 'bg-yellow-500';
      case StatusEffect.CONFUSED:
        return 'bg-yellow-500';
      case StatusEffect.ASLEEP:
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusEffectIcon = (status: StatusEffect): string => {
    switch (status) {
      case StatusEffect.POISONED:
        return '💜';
      case StatusEffect.BURNED:
        return '🔥';
      case StatusEffect.PARALYZED:
        return '⚡';
      case StatusEffect.CONFUSED:
        return '🌀';
      case StatusEffect.ASLEEP:
        return '😴';
      default:
        return '';
    }
  };

  const getStatusEffectText = (status: StatusEffect): string => {
    switch (status) {
      case StatusEffect.POISONED:
        return 'PSN';
      case StatusEffect.BURNED:
        return 'BRN';
      case StatusEffect.PARALYZED:
        return 'PAR';
      case StatusEffect.CONFUSED:
        return 'CNF';
      case StatusEffect.ASLEEP:
        return 'SLP';
      default:
        return '';
    }
  };

  const getSizeClasses = (): string => {
    switch (size) {
      case 'small':
        return 'px-1.5 py-0.5 text-xs';
      case 'large':
        return 'px-3 py-1.5 text-sm';
      default:
        return 'px-2 py-1 text-xs';
    }
  };

  const animationClass = showAnimation ? 'status-pulse' : '';

  return (
    <div
      className={`
        absolute top-1 left-1 px-2 py-1 rounded-full text-xs font-bold text-white
        ${getStatusEffectColor(statusEffect)} shadow-lg
        ${getSizeClasses()}
        ${animationClass}
        ${className}
      `}
      title={`${statusEffect}${poisonDamageAmount ? ` (${poisonDamageAmount} damage)` : ''}`}
      aria-label={`Status effect: ${statusEffect}${poisonDamageAmount ? `, ${poisonDamageAmount} damage` : ''}`}
    >
      <div className="flex items-center gap-1">
        <span>{getStatusEffectIcon(statusEffect)}</span>
        <span>{getStatusEffectText(statusEffect)}</span>
        {statusEffect === StatusEffect.POISONED && poisonDamageAmount && (
          <span className="ml-1 text-xs opacity-90">({poisonDamageAmount})</span>
        )}
      </div>
    </div>
  );
};

export default StatusEffectIndicator;

