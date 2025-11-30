/**
 * OpenTCG Frontend - Pokemon Placeholder Component
 * Displays an empty placeholder slot for Pokemon positions
 */

import React from 'react';

interface PokemonPlaceholderProps {
  label?: string;
  size?: 'small' | 'medium' | 'large';
  isHighlightable?: boolean;
  onClick?: () => void;
}

/**
 * Component to display empty Pokemon slot placeholder
 */
export const PokemonPlaceholder: React.FC<PokemonPlaceholderProps> = ({
  label,
  size = 'medium',
  isHighlightable = false,
  onClick,
}) => {
  const sizeClasses = {
    small: 'w-20 h-28',
    medium: 'w-24 h-32',
    large: 'w-28 h-36',
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        border-2 border-dashed border-gray-300 rounded-lg
        bg-gray-50 bg-opacity-50
        flex flex-col items-center justify-center
        transition-all duration-200
        ${isHighlightable ? 'border-green-400 bg-green-50 bg-opacity-30 ring-2 ring-green-300 ring-opacity-50' : ''}
        ${onClick && isHighlightable ? 'cursor-pointer hover:border-green-500 hover:bg-green-100 hover:bg-opacity-50' : ''}
      `}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="text-gray-400 text-2xl mb-1">⚪</div>
      {label && (
        <div className="text-xs text-gray-400 text-center px-2">
          {label}
        </div>
      )}
    </div>
  );
};

export default PokemonPlaceholder;

