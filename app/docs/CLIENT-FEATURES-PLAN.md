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

1. **attackUtils.ts** - ❌ NOT IMPLEMENTED
   - [ ] `requiresEnergySelection()` - Test detection logic
   - [ ] `getEnergyRequirement()` - Test requirement extraction
   - [ ] `canUseAttack()` - Test availability checking
   - [ ] Edge cases: No effects, multiple effects, legacy format

2. **EnergySelectionModal** - ❌ NOT IMPLEMENTED
   - [ ] Selection by index (not card ID)
   - [ ] Filtering by energy type
   - [ ] Validation logic (exact count, "all" selection)
   - [ ] "All" selection handling
   - [ ] Cancel behavior
   - [ ] Duplicate card ID handling

3. **stateChangeDetection.ts** - ❌ NOT IMPLEMENTED
   - [ ] Attack damage detection using actionData.damage
   - [ ] Fallback to HP difference if damage not present
   - [ ] Poison/burn damage detection using HP difference
   - [ ] Separation of attack vs. status damage
   - [ ] Edge cases: Missing actionData, undefined damage

### Integration Tests Needed - ❌ NOT IMPLEMENTED

1. **Attack Flow with Energy Selection**
   - [ ] Select attack → Energy modal → Select energy → Execute attack
   - [ ] Verify `selectedEnergyIds` sent correctly in API call
   - [ ] Verify attack executes successfully
   - [ ] Verify energy removed from Pokemon after attack

2. **Attack Flow with Target Selection**
   - [ ] Select attack → Energy modal → Select energy → Target modal → Execute attack
   - [ ] Verify both `selectedEnergyIds` and `target` sent correctly
   - [ ] Verify correct order (energy first, then target)

3. **Attack Flow without Energy Requirement**
   - [ ] Select attack → No modal → Execute attack directly
   - [ ] Verify no `selectedEnergyIds` in request
   - [ ] Verify attack executes normally

4. **Error Handling** (Future - when MatchPage error handling is added)
   - [ ] Attack without energy → Server error → Energy modal → Retry
   - [ ] Verify error handling and retry flow
   - [ ] Verify error message display

## Documentation Updates Needed

### Update Existing Docs - ❌ NOT COMPLETED

1. **API-DOCUMENTATION.md** - ❌ NEEDS UPDATE
   - [ ] Add `selectedEnergyIds` to ATTACK action documentation
   - [ ] Document `ENERGY_SELECTION_REQUIRED` error response structure
   - [ ] Document `damage` field in ATTACK actionData
   - [ ] Document `isKnockedOut` field in ATTACK actionData
   - [ ] Add examples of ATTACK action with energy selection

2. **UPDATES-SUMMARY.md** - ❌ NEEDS UPDATE
   - [ ] Add energy selection feature summary
   - [ ] Add attack damage handling update
   - [ ] Add join match redirect update
   - [ ] Document breaking changes (if any)

### Create New Docs - ❌ NOT COMPLETED

1. **MATCH-JOIN-FLOW.md** - ❌ NOT CREATED
   - [ ] Document complete match join flow
   - [ ] Include redirect behavior
   - [ ] Include error handling
   - [ ] Include deck selection flow
   - [ ] Include state transitions after join

2. **ERROR-HANDLING-PATTERNS.md** - ❌ NOT CREATED
   - [ ] Document error handling patterns
   - [ ] Structured errors (ENERGY_SELECTION_REQUIRED)
   - [ ] Fallback error handling
   - [ ] Error display patterns
   - [ ] Retry mechanisms

## Implementation Checklist

### Energy Selection Feature
- [x] Update AttackEffect type
- [x] Create attackUtils utility functions
- [x] Create EnergySelectionModal component
- [x] Integrate into ActionPanel
- [x] Handle duplicate energy cards (index tracking)
- [x] Write specification document
- [x] **VALIDATED**: All core functionality implemented correctly
- [ ] Add unit tests for attackUtils.ts
- [ ] Add unit tests for EnergySelectionModal
- [ ] Add integration tests for attack flow with energy selection
- [ ] Add integration tests for attack flow with energy + target selection
- [ ] Update API documentation with selectedEnergyIds field

### Attack Damage Handling
- [x] Update stateChangeDetection to use actionData.damage
- [x] Separate attack damage from status damage
- [x] Update MatchPage notifications (already using actionData.damage)
- [x] Write specification document
- [x] **VALIDATED**: Implementation matches specification exactly
- [ ] Add unit tests for stateChangeDetection attack damage logic
- [ ] Add integration tests for damage display
- [ ] Update API documentation with damage field in ATTACK actionData

### Join Match Redirect
- [x] Add navigation to JoinMatchModal
- [x] Redirect after successful join
- [x] **VALIDATED**: Navigation implemented correctly
- [ ] Write specification document (MATCH-JOIN-FLOW.md)
- [ ] Add tests for join match redirect flow

## Implementation Validation Status

### ✅ Energy Selection Feature - VALIDATED
**Core Implementation**: ✅ Complete
- ✅ attackUtils.ts: All 3 utility functions implemented correctly
- ✅ EnergySelectionModal: Index-based selection, filtering, validation all working
- ✅ ActionPanel: Energy check happens immediately, modal shown before target/confirmation
- ✅ Duplicate energy handling: Uses index tracking, maps back to IDs correctly
- ✅ Flow: Attack → Energy Selection → Target (if needed) → Execute

**Missing Items**:
- ❌ Unit tests for attackUtils.ts
- ❌ Unit tests for EnergySelectionModal
- ❌ Integration tests for complete attack flow
- ❌ API documentation update
- ⚠️ MatchPage error handling (optional per spec - "Future enhancement")

### ✅ Attack Damage Handling - VALIDATED
**Core Implementation**: ✅ Complete
- ✅ stateChangeDetection.ts: Uses actionData.damage for ATTACK actions
- ✅ stateChangeDetection.ts: Uses HP difference for non-attack changes (poison/burn)
- ✅ MatchPage.tsx: Already uses actionData.damage directly
- ✅ Separation: Attack damage vs status damage correctly separated

**Missing Items**:
- ❌ Unit tests for stateChangeDetection damage logic
- ❌ Integration tests for damage display
- ❌ API documentation update

### ✅ Join Match Redirect - VALIDATED
**Core Implementation**: ✅ Complete
- ✅ JoinMatchModal: Navigates to match page after successful join
- ✅ Uses ROUTES.MATCH() for navigation

**Missing Items**:
- ❌ Specification document (MATCH-JOIN-FLOW.md)
- ❌ Tests for redirect behavior

## Validation Summary

### ✅ Core Implementation - VALIDATED

**Energy Selection Feature:**
- ✅ All utility functions implemented (`attackUtils.ts`)
- ✅ EnergySelectionModal component fully functional
- ✅ ActionPanel integration complete
- ✅ Index-based selection for duplicate cards working
- ✅ Flow: Attack → Energy → Target → Execute (correct order)

**Attack Damage Handling:**
- ✅ stateChangeDetection uses `actionData.damage` for attacks
- ✅ HP difference used for non-attack changes
- ✅ MatchPage already uses `actionData.damage` correctly
- ✅ Proper separation of attack vs status damage

**Join Match Redirect:**
- ✅ Navigation implemented correctly
- ✅ Redirects to match page after successful join

### ❌ Missing Implementation Items

**Testing:**
- ❌ No unit tests for attackUtils.ts
- ❌ No unit tests for EnergySelectionModal
- ❌ No unit tests for stateChangeDetection damage logic
- ❌ No integration tests for attack flows
- ❌ No tests for join match redirect

**Documentation:**
- ❌ API-DOCUMENTATION.md not updated with new fields
- ❌ UPDATES-SUMMARY.md not updated
- ❌ MATCH-JOIN-FLOW.md specification not created
- ❌ ERROR-HANDLING-PATTERNS.md specification not created

**Optional Features (Per Spec):**
- ⚠️ MatchPage error handling fallback (marked as "Future" in spec)
- ⚠️ Attack availability indicators (planned feature)
- ⚠️ Visual energy type indicators (planned feature)
- ⚠️ Batch selection for "all" energy (planned feature)

### Implementation vs Specification Compliance

| Feature | Spec Requirement | Implementation Status | Notes |
|---------|-----------------|----------------------|-------|
| Energy detection | ✅ Required | ✅ Complete | All 3 utility functions working |
| Energy modal | ✅ Required | ✅ Complete | Index tracking, filtering, validation |
| ActionPanel integration | ✅ Required | ✅ Complete | Pre-check before attack execution |
| Duplicate card handling | ✅ Required | ✅ Complete | Uses index, maps to IDs correctly |
| Attack damage from actionData | ✅ Required | ✅ Complete | Uses actionData.damage for attacks |
| Status damage separation | ✅ Required | ✅ Complete | Uses HP diff for non-attack changes |
| Join match redirect | ✅ Required | ✅ Complete | Navigates after successful join |
| Error handling fallback | ⚠️ Optional | ❌ Not implemented | Marked as "Future" in spec |
| Unit tests | ✅ Required | ❌ Missing | No tests found |
| Integration tests | ✅ Required | ❌ Missing | No tests found |
| API documentation | ✅ Required | ❌ Missing | Not updated |

## Next Steps

### High Priority (Required for Production)

1. **Add Unit Tests** (Estimated: 8-12 hours)
   - attackUtils.ts tests
   - EnergySelectionModal tests
   - stateChangeDetection damage logic tests

2. **Add Integration Tests** (Estimated: 6-8 hours)
   - Complete attack flow with energy selection
   - Attack flow with energy + target
   - Attack flow without energy requirement

3. **Update API Documentation** (Estimated: 2-3 hours)
   - Document selectedEnergyIds field
   - Document damage field
   - Document ENERGY_SELECTION_REQUIRED error

### Medium Priority (Recommended)

4. **Create Missing Specifications** (Estimated: 4-6 hours)
   - MATCH-JOIN-FLOW.md
   - ERROR-HANDLING-PATTERNS.md

5. **Update Existing Documentation** (Estimated: 2-3 hours)
   - UPDATES-SUMMARY.md
   - API-DOCUMENTATION.md

### Low Priority (Enhancements)

6. **Optional Features** (Per spec "Future Enhancements")
   - MatchPage error handling fallback
   - Attack availability indicators
   - Visual energy type indicators
   - Batch selection for "all" energy

## Notes

- All specifications should follow the pattern established in ABILITY-EFFECTS-CLIENT-GUIDE.md
- Include code examples, API structures, and testing scenarios
- Keep specifications up-to-date as features evolve
- Link related specifications together
- **Current Status**: Core features implemented and validated, but missing tests and documentation updates

