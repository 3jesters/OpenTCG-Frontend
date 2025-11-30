/**
 * OpenTCG Frontend - Battle Arena Component
 * Center divider between players
 */

import React from 'react';

interface BattleArenaProps {
  className?: string;
}

/**
 * Component to display battle arena divider
 * Visual separator between opponent and player sides
 */
export const BattleArena: React.FC<BattleArenaProps> = ({ className = '' }) => {
  return (
    <div className={`flex items-center justify-center py-2 ${className}`}>
      <div className="flex-1 border-t-2 border-dashed border-gray-400"></div>
      <div className="px-4 text-center">
        <div className="text-2xl mb-1">⚔️</div>
        <div className="text-xs text-gray-500 font-semibold">Battle Arena</div>
      </div>
      <div className="flex-1 border-t-2 border-dashed border-gray-400"></div>
    </div>
  );
};

export default BattleArena;

