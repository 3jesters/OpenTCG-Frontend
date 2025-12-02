/**
 * OpenTCG Frontend - Selection Types
 * Types for card selection and target highlighting
 */

import { CardSummary } from '../../../../../types';
import { PlayerActionType } from './match.types';
import { ActionData } from '../../../../../shared/types/common.types';

/**
 * Selection state for click-and-point card selection
 */
export interface SelectionState {
  selectedCardInstance: string | null;
  selectedCard: CardSummary | null;
  selectionMode: PlayerActionType | null;
  highlightableTargets: string[];
  pendingAction: {
    type: PlayerActionType;
    data: ActionData;
  } | null;
}

