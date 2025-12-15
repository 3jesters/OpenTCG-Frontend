# Energy Selection for Attack Costs - Client Specification

## Overview

This document specifies the client-side implementation for handling energy selection when attacks require discarding energy cards as a cost before execution.

## Feature Summary

When an attack has a `DISCARD_ENERGY` effect with `target: "SELF"` in its `effects` array, the client must:
1. Detect the energy requirement before executing the attack
2. Show an energy selection modal to the user
3. Collect selected energy card IDs
4. Send the attack with `selectedEnergyIds` included in `actionData`

## Attack Effect Structure

### AttackEffect Interface

```typescript
interface AttackEffect {
  effectType: string; // e.g., 'DISCARD_ENERGY'
  target?: string; // e.g., 'SELF', 'DEFENDING'
  amount?: number | 'all'; // Number of energy to discard, or 'all'
  energyType?: EnergyType; // Specific energy type required (if any)
  value?: number | string; // Legacy field for backward compatibility
  type?: string; // Legacy field for backward compatibility
}
```

### Detection Logic

**Energy selection is required when:**
- `effect.effectType === 'DISCARD_ENERGY'` OR `effect.type === 'DISCARD_ENERGY'`
- AND `effect.target === 'SELF'`

**Energy selection is NOT required when:**
- `effect.target === 'DEFENDING'` (handled automatically by server)
- No `DISCARD_ENERGY` effect exists
- Effect is not a cost (target is not 'SELF')

## API Integration

### Request Format

When energy selection is required, include `selectedEnergyIds` in the attack action:

```typescript
POST /api/v1/matches/{matchId}/actions
{
  "playerId": "player-id",
  "actionType": "ATTACK",
  "actionData": {
    "attackIndex": 1,
    "selectedEnergyIds": ["energy-card-id-1", "energy-card-id-2"]
  }
}
```

### Error Response (Fallback)

If energy selection is required but not provided, server returns:

```json
{
  "error": "ENERGY_SELECTION_REQUIRED",
  "message": "This attack requires discarding 1 FIRE Energy card(s)",
  "requirement": {
    "amount": 1,
    "energyType": "FIRE",
    "target": "self"
  },
  "availableEnergy": [
    "pokemon-base-set-v1.0-fire-energy--99",
    "pokemon-base-set-v1.0-fire-energy--99"
  ]
}
```

**Note:** Client should detect energy requirements before attempting attack (pre-check approach), but should handle this error as a fallback.

## Client Implementation

### 1. Utility Functions (`attackUtils.ts`)

#### `requiresEnergySelection(attack: Attack): boolean`
- Checks if attack requires energy selection
- Returns `true` if `DISCARD_ENERGY` effect with `target: "SELF"` exists

#### `getEnergyRequirement(attack: Attack): EnergyRequirement | null`
- Extracts energy requirement from attack effects
- Returns `null` if no requirement
- Returns requirement object with `amount`, `energyType`, and `target`

#### `canUseAttack(attack: Attack, attachedEnergy: string[], getEnergyType: (cardId: string) => EnergyType | undefined): boolean`
- Validates if Pokemon can use attack based on available energy
- Checks energy type requirements
- Checks energy count requirements

### 2. Energy Selection Modal (`EnergySelectionModal.tsx`)

#### Props
```typescript
interface EnergySelectionModalProps {
  isOpen: boolean;
  requirement: EnergyRequirement;
  availableEnergy: string[]; // Array of energy card IDs attached to Pokemon
  playerCards?: Map<string, CardSummary>;
  message: string; // Human-readable message
  onConfirm: (selectedEnergyIds: string[]) => void;
  onCancel: () => void;
  onCardDoubleClick?: (cardId: string) => void;
}
```

#### Behavior
- **Selection tracking**: Uses array indices (not card IDs) to handle duplicate energy cards
- **Filtering**: Filters available energy by `requirement.energyType` if specified
- **Validation**: Ensures exactly `requirement.amount` cards selected (or all if `amount === 'all'`)
- **Visual feedback**: Highlights selected cards, shows selection count

#### Selection Flow
1. User clicks energy card → adds index to selection set
2. User clicks selected card → removes from selection
3. User clicks "Confirm" → maps indices back to card IDs → calls `onConfirm(selectedEnergyIds)`
4. User clicks "Cancel" → closes modal without selection

### 3. ActionPanel Integration

#### Attack Selection Flow

```
User selects attack
  ↓
handleAttackSelection()
  ↓
Check energy requirement (getEnergyRequirement)
  ↓
[Energy required?]
  ├─ YES → Show EnergySelectionModal
  │         ↓
  │       User selects energy
  │         ↓
  │       onConfirm(selectedEnergyIds)
  │         ↓
  │       [Target needed?]
  │         ├─ YES → Show TargetModal
  │         └─ NO → Execute attack with selectedEnergyIds
  │
  └─ NO → Continue normal flow (target selection or confirmation)
```

#### Key Points
- Energy check happens **immediately** when attack is selected
- Energy selection happens **before** target selection (if needed)
- Energy selection happens **before** confirmation modal
- Attack is sent with `selectedEnergyIds` included

### 4. MatchPage Integration

#### Error Handling (Fallback)

If attack is attempted without energy selection and server returns `ENERGY_SELECTION_REQUIRED`:
- Currently handled by ActionPanel's pre-check (preferred)
- Future: Could add error handling in MatchPage as fallback

## Data Flow

### Energy Card Tracking

**Problem**: Multiple energy cards can have the same card ID (e.g., 4x Fire Energy)

**Solution**: Track selection by array index, not card ID

```typescript
// Available energy array (may contain duplicates)
availableEnergy: ["fire-energy-99", "fire-energy-99", "fire-energy-99"]

// Selection tracking (by index)
selectedIndices: Set<number> = {0, 2} // Selects first and third energy

// On confirm, map back to card IDs
selectedEnergyIds: ["fire-energy-99", "fire-energy-99"]
```

### State Management

- **No server state needed**: Energy selection is client-side UI state
- **Modal state**: Managed in ActionPanel component
- **Pending action**: Stored with energy requirement until selection complete

## UI/UX Guidelines

### Energy Selection Modal

**Display:**
- Title: "Select Energy to Discard"
- Message: Show requirement message (e.g., "This attack requires discarding 1 FIRE Energy card(s)")
- Energy cards: Grid display of available energy cards
- Selection count: "Selected: 1 / 1" or "Selected: 2 / 2 (all)"
- Buttons: "Cancel" and "Confirm" (enabled only when correct number selected)

**Visual Indicators:**
- Selected cards: Blue border, blue background, scale up
- Unselected cards: Gray border, hover effect
- Disabled cards: Grayed out, no hover
- Energy type filter: Only show matching type if `requirement.energyType` specified

**Validation:**
- Must select exactly `requirement.amount` cards (or all if `amount === 'all'`)
- All selected cards must match `requirement.energyType` (if specified)
- Confirm button disabled until valid selection

## Testing Scenarios

### Test Cases

1. **Attack without energy requirement**
   - ✅ No modal shown
   - ✅ Attack executes normally

2. **Attack with energy requirement (pre-check)**
   - ✅ Modal shown immediately when attack selected
   - ✅ User selects required energy
   - ✅ Attack sent with `selectedEnergyIds`

3. **Attack with energy requirement (error fallback)**
   - ✅ Attack attempted without energy
   - ✅ Server returns `ENERGY_SELECTION_REQUIRED`
   - ✅ Modal shown with error data
   - ✅ User selects energy and retries

4. **Energy type filtering**
   - ✅ Only matching energy type shown when `requirement.energyType` specified
   - ✅ Non-matching energy disabled/grayed out

5. **Duplicate energy cards**
   - ✅ Each instance selectable independently
   - ✅ Selecting one doesn't select all with same ID
   - ✅ Correct card IDs sent to server

6. **"All" energy requirement**
   - ✅ All available energy selected automatically
   - ✅ User can deselect individual cards
   - ✅ Must select all to confirm

7. **Target selection after energy selection**
   - ✅ Energy selected first
   - ✅ Target modal shown after energy selection
   - ✅ Attack sent with both `selectedEnergyIds` and `target`

8. **Cancel energy selection**
   - ✅ Modal closes
   - ✅ Attack cancelled
   - ✅ User returns to attack selection

## Edge Cases

### No Matching Energy Available
- Attack should be disabled/grayed out in UI
- Show message: "Requires X [Type] Energy"
- Use `canUseAttack()` utility to check before showing attack button

### Insufficient Energy
- Show error if user tries to select attack without enough energy
- Use `canUseAttack()` to validate before allowing attack selection

### Energy Removed Between Selection and Execution
- Server validates energy is still attached
- If validation fails, server returns error
- Client shows error message and allows retry

## Future Enhancements

1. **Error handling fallback**: Add MatchPage error handler for `ENERGY_SELECTION_REQUIRED`
2. **Attack availability**: Disable attacks that can't be used due to energy requirements
3. **Visual indicators**: Show energy requirements on attack buttons
4. **Batch selection**: "Select All" button for "all" requirements
5. **Energy preview**: Show energy type icons/colors in modal

## Related Documentation

- [Attack Damage Specification](./ATTACK-DAMAGE-SPEC.md) - How attack damage is handled
- [Ability Effects Client Guide](./ABILITY-EFFECTS-CLIENT-GUIDE.md) - Similar pattern for ability effects
- [Trainer Effects Source Guide](./TRAINER-EFFECTS-SOURCE-GUIDE.md) - Similar pattern for trainer effects

