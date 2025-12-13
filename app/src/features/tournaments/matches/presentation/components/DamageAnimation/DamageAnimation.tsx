/**
 * OpenTCG Frontend - Damage Animation Component
 * Floating damage number animation for Pokemon damage
 */

import React, { useEffect, useState } from 'react';

export type DamageType = 'normal' | 'poison' | 'burn' | 'self-damage';

interface DamageAnimationProps {
  amount: number;
  type?: DamageType;
  onComplete?: () => void;
}

export const DamageAnimation: React.FC<DamageAnimationProps> = ({
  amount,
  type = 'normal',
  onComplete,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Animation duration
    const duration = 1500;
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onComplete) {
        onComplete();
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!isVisible) {
    return null;
  }

  const getDamageColor = (): string => {
    switch (type) {
      case 'poison':
        return 'text-purple-400';
      case 'burn':
        return 'text-orange-400';
      case 'self-damage':
        return 'text-red-500';
      default:
        return 'text-red-400';
    }
  };

  const getDamageIcon = (): string => {
    switch (type) {
      case 'poison':
        return '💜';
      case 'burn':
        return '🔥';
      case 'self-damage':
        return '⚠️';
      default:
        return '';
    }
  };

  return (
    <div
      className={`
        absolute pointer-events-none z-50
        damage-float-animation
        ${getDamageColor()}
        font-bold text-2xl
        flex items-center gap-1
      `}
      style={{
        animation: 'damage-float 1.5s ease-out forwards',
      }}
    >
      <span>{getDamageIcon()}</span>
      <span>-{amount}</span>
    </div>
  );
};

export default DamageAnimation;

