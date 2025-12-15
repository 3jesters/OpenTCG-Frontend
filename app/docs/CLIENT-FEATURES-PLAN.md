# Client Features Implementation Plan

## Overview

This document tracks planned and completed client-side features, specifications, and implementation details.

## Completed Features

### ✅ Energy Selection for Attack Costs
**Status**: Completed  
**Specification**: [ENERGY-SELECTION-SPEC.md](./ENERGY-SELECTION-SPEC.md)  
**Implementation Date**: 2024

**Summary:**
- Energy selection modal for attacks requiring energy discard
- Pre-check energy requirements before attack execution
- Handle duplicate energy cards correctly (track by index)
- Send `selectedEnergyIds` with attack action

**Files Modified:**
- `app/src/features/tournaments/matches/application/utils/attackUtils.ts` (new)
- `app/src/features/tournaments/matches/presentation/components/ActionPanel/ActionPanel.tsx`
- `app/src/features/tournaments/matches/presentation/components/EnergySelectionModal/EnergySelectionModal.tsx` (new)
- `app/src/types/card.types.ts`

### ✅ Attack Damage Handling
**Status**: Completed  
**Specification**: [ATTACK-DAMAGE-SPEC.md](./ATTACK-DAMAGE-SPEC.md)  
**Implementation Date**: 2024

**Summary:**
- Use `actionData.damage` directly from server (includes all modifiers)
- Separate attack damage from poison/burn damage
- Update state change detection to use actionData.damage for attacks

**Files Modified:**
- `app/src/features/tournaments/matches/application/utils/stateChangeDetection.ts`
- `app/src/features/tournaments/matches/presentation/pages/MatchPage.tsx`

### ✅ Join Match Redirect
**Status**: Completed  
**Implementation Date**: 2024

**Summary:**
- Redirect to match page after successfully joining a match from tournaments page

**Files Modified:**
- `app/src/features/tournaments/matches/presentation/components/JoinMatchModal/JoinMatchModal.tsx`

## Planned Features

### 🔄 Enhanced Error Handling for Energy Selection
**Status**: Planned  
**Priority**: Medium

**Description:**
- Add fallback error handling in MatchPage for `ENERGY_SELECTION_REQUIRED` errors
- Show energy selection modal when error occurs
- Retry attack with selected energy

**Specification Needed**: Update ENERGY-SELECTION-SPEC.md with error handling details

**Estimated Effort**: 2-3 hours

### 🔄 Attack Availability Indicators
**Status**: Planned  
**Priority**: Low

**Description:**
- Disable/gray out attacks that can't be used due to energy requirements
- Show energy requirements on attack buttons/tooltips
- Use `canUseAttack()` utility to check availability

**Specification Needed**: Add to ENERGY-SELECTION-SPEC.md

**Estimated Effort**: 4-6 hours

### 🔄 Visual Energy Type Indicators
**Status**: Planned  
**Priority**: Low

**Description:**
- Show energy type icons/colors in energy selection modal
- Color-code energy cards by type
- Visual feedback for matching/non-matching energy

**Specification Needed**: Add UI/UX guidelines to ENERGY-SELECTION-SPEC.md

**Estimated Effort**: 3-4 hours

### 🔄 Batch Selection for "All" Energy
**Status**: Planned  
**Priority**: Low

**Description:**
- Add "Select All" button when `requirement.amount === 'all'`
- Allow deselecting individual cards
- Visual indicator for "all selected" state

**Specification Needed**: Add to ENERGY-SELECTION-SPEC.md

**Estimated Effort**: 2-3 hours

## Specification Documents

### Existing Specifications

1. **[ENERGY-SELECTION-SPEC.md](./ENERGY-SELECTION-SPEC.md)**
   - Energy selection for attack costs
   - API integration
   - UI/UX guidelines
   - Testing scenarios

2. **[ATTACK-DAMAGE-SPEC.md](./ATTACK-DAMAGE-SPEC.md)**
   - Attack damage handling
   - Using actionData.damage directly
   - Separating attack damage from status effects

3. **[ABILITY-EFFECTS-CLIENT-GUIDE.md](./ABILITY-EFFECTS-CLIENT-GUIDE.md)**
   - Ability effects handling
   - Selection modals for abilities

4. **[TRAINER-EFFECTS-SOURCE-GUIDE.md](./TRAINER-EFFECTS-SOURCE-GUIDE.md)**
   - Trainer effects handling
   - Selection modals for trainers

### Specifications to Create/Update

1. **Match Join Flow Specification**
   - Status: Needed
   - Description: Document the complete match join flow, including redirects
   - Priority: Low

2. **State Change Detection Specification**
   - Status: Needed
   - Description: Document all state change detection logic and patterns
   - Priority: Medium

3. **Error Handling Patterns Specification**
   - Status: Needed
   - Description: Document error handling patterns for API errors, including structured errors like ENERGY_SELECTION_REQUIRED
   - Priority: Medium

## Testing Requirements

### Unit Tests Needed

1. **attackUtils.ts**
   - ✅ `requiresEnergySelection()` - Test detection logic
   - ✅ `getEnergyRequirement()` - Test requirement extraction
   - ✅ `canUseAttack()` - Test availability checking

2. **EnergySelectionModal**
   - ✅ Selection by index (not card ID)
   - ✅ Filtering by energy type
   - ✅ Validation logic
   - ✅ "All" selection handling

3. **stateChangeDetection.ts**
   - ✅ Attack damage detection using actionData.damage
   - ✅ Poison/burn damage detection using HP difference
   - ✅ Separation of attack vs. status damage

### Integration Tests Needed

1. **Attack Flow with Energy Selection**
   - Select attack → Energy modal → Select energy → Execute attack
   - Verify `selectedEnergyIds` sent correctly
   - Verify attack executes successfully

2. **Attack Flow with Target Selection**
   - Select attack → Energy modal → Select energy → Target modal → Execute attack
   - Verify both `selectedEnergyIds` and `target` sent correctly

3. **Error Handling**
   - Attack without energy → Server error → Energy modal → Retry
   - Verify error handling and retry flow

## Documentation Updates Needed

### Update Existing Docs

1. **API-DOCUMENTATION.md**
   - Add `selectedEnergyIds` to ATTACK action documentation
   - Document `ENERGY_SELECTION_REQUIRED` error response
   - Document `damage` field in ATTACK actionData

2. **UPDATES-SUMMARY.md**
   - Add energy selection feature summary
   - Add attack damage handling update
   - Add join match redirect update

### Create New Docs

1. **MATCH-JOIN-FLOW.md**
   - Document complete match join flow
   - Include redirect behavior
   - Include error handling

2. **ERROR-HANDLING-PATTERNS.md**
   - Document error handling patterns
   - Structured errors (ENERGY_SELECTION_REQUIRED)
   - Fallback error handling

## Implementation Checklist

### Energy Selection Feature
- [x] Update AttackEffect type
- [x] Create attackUtils utility functions
- [x] Create EnergySelectionModal component
- [x] Integrate into ActionPanel
- [x] Handle duplicate energy cards (index tracking)
- [x] Write specification document
- [ ] Add unit tests
- [ ] Add integration tests
- [ ] Update API documentation

### Attack Damage Handling
- [x] Update stateChangeDetection to use actionData.damage
- [x] Separate attack damage from status damage
- [x] Update MatchPage notifications
- [x] Write specification document
- [ ] Add unit tests
- [ ] Add integration tests
- [ ] Update API documentation

### Join Match Redirect
- [x] Add navigation to JoinMatchModal
- [x] Redirect after successful join
- [ ] Write specification document
- [ ] Add tests

## Notes

- All specifications should follow the pattern established in ABILITY-EFFECTS-CLIENT-GUIDE.md
- Include code examples, API structures, and testing scenarios
- Keep specifications up-to-date as features evolve
- Link related specifications together

