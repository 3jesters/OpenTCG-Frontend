# Match Lifecycle Flow Validation Report

## Summary

This document validates the frontend implementation against the complete match lifecycle flow specification.

## Current Implementation Status

### ✅ Fully Implemented Stages

1. **Stage 1: Match Creation → WAITING_FOR_PLAYERS**
   - ✅ Match creation API call
   - ✅ WaitingForPlayersState component
   - ✅ Polling every 5 seconds
   - ✅ Display match ID and waiting message

2. **Stage 2: Player 2 Joins → DECK_VALIDATION**
   - ✅ Join match API call
   - ✅ DeckValidationState component
   - ✅ State change detection
   - ✅ Polling every 5 seconds

3. **Stage 4: Drawing Initial Cards → DRAWING_CARDS**
   - ✅ DrawingCardsState component
   - ✅ DRAW_CARDS action (note: document says DRAW_INITIAL_CARDS)
   - ✅ Hand display after drawing
   - ✅ Redraw handling for invalid hands
   - ✅ Opponent revealed hand display

4. **Stage 5: Selecting Active Pokemon → SELECT_ACTIVE_POKEMON**
   - ✅ SelectActivePokemonState component
   - ✅ SET_ACTIVE_POKEMON action
   - ✅ Hand display
   - ✅ Active Pokemon selection

5. **Stage 6: Setting Bench Pokemon → SELECT_BENCH_POKEMON**
   - ✅ SelectBenchPokemonState component
   - ✅ PLAY_POKEMON action (for bench)
   - ✅ COMPLETE_INITIAL_SETUP action
   - ✅ Bench Pokemon selection
   - ✅ Ready button

6. **Stage 7: Gameplay Loop → PLAYER_TURN ↔ BETWEEN_TURNS**
   - ✅ PlayerTurnState component
   - ✅ BetweenTurnsState component
   - ✅ All gameplay actions
   - ✅ Polling every 1.5 seconds
   - ✅ State change detection

### ❌ Missing/Incomplete Stages

1. **Stage 3: Match Approval → MATCH_APPROVAL**
   - ❌ **MATCH_APPROVAL state not implemented**
   - ❌ **APPROVE_MATCH action not implemented**
   - ❌ **MatchApprovalState component missing**
   - ⚠️ Currently using PRE_GAME_SETUP which may serve a different purpose

## Detailed Gap Analysis

### Missing State: MATCH_APPROVAL

**Expected Flow:**
```
DECK_VALIDATION → MATCH_APPROVAL → DRAWING_CARDS
```

**Current Flow:**
```
DECK_VALIDATION → PRE_GAME_SETUP → DRAWING_CARDS
```

**What's Missing:**
1. `MATCH_APPROVAL` state in `MatchState` enum
2. `APPROVE_MATCH` action in `PlayerActionType` enum
3. `MatchApprovalState` component
4. Routing in `MatchStateRouter` for `MATCH_APPROVAL`
5. Polling interval for `MATCH_APPROVAL` state
6. Opponent deck ID visibility handling (should be `null` during approval)

### Action Name Mismatch

**Document says:** `DRAW_INITIAL_CARDS`
**We implemented:** `DRAW_CARDS`

**Status:** ⚠️ Need to verify which one the server uses. If server uses `DRAW_INITIAL_CARDS`, we need to update.

### Missing Features in MATCH_APPROVAL

1. **Opponent Deck ID Visibility**
   - During `MATCH_APPROVAL`: `opponentDeckId` should be `null` (hidden)
   - After both approve: `opponentDeckId` becomes visible
   - **Current:** Not implemented - need to check if `opponentDeckId` is handled correctly

2. **Coin Toss Result**
   - Document mentions `coinTossResult` in state response
   - **Current:** Not checked/displayed in DrawingCardsState

3. **Approval Button**
   - Need "Approve Match" button
   - Need to show "Opponent deck: Hidden" message
   - Need to detect when opponent approves

## Implementation Checklist

### Required Changes

- [ ] Add `MATCH_APPROVAL` to `MatchState` enum
- [ ] Add `APPROVE_MATCH` to `PlayerActionType` enum
- [ ] Create `MatchApprovalState` component
- [ ] Add routing in `MatchStateRouter` for `MATCH_APPROVAL`
- [ ] Add polling interval for `MATCH_APPROVAL` (2 seconds)
- [ ] Update `actionService` to validate `APPROVE_MATCH`
- [ ] Update `ActionPanel` to handle `APPROVE_MATCH`
- [ ] Update `stateChangeDetection` to handle `APPROVE_MATCH` action
- [ ] Handle `opponentDeckId === null` during approval
- [ ] Display coin toss result in DrawingCardsState
- [ ] Verify action name: `DRAW_CARDS` vs `DRAW_INITIAL_CARDS`

### Optional Enhancements

- [ ] Add visual indicator for "Opponent deck hidden"
- [ ] Add approval status indicator ("You approved", "Waiting for opponent")
- [ ] Add coin toss animation/display in PreGameSetupState or DrawingCardsState

## State Flow Comparison

### Document Flow:
```
CREATED → WAITING_FOR_PLAYERS → DECK_VALIDATION → MATCH_APPROVAL → 
DRAWING_CARDS → SELECT_ACTIVE_POKEMON → SELECT_BENCH_POKEMON → 
PLAYER_TURN ↔ BETWEEN_TURNS → MATCH_ENDED
```

### Current Implementation:
```
CREATED → WAITING_FOR_PLAYERS → DECK_VALIDATION → PRE_GAME_SETUP → 
DRAWING_CARDS → SELECT_ACTIVE_POKEMON → SELECT_BENCH_POKEMON → 
PLAYER_TURN ↔ BETWEEN_TURNS → MATCH_ENDED
```

### Difference:
- Document has `MATCH_APPROVAL` between `DECK_VALIDATION` and `DRAWING_CARDS`
- We have `PRE_GAME_SETUP` instead
- Need to clarify: Is `PRE_GAME_SETUP` the same as `MATCH_APPROVAL`, or do we need both?

## Recommendations

1. **Immediate Action:** Verify with backend which state name is used:
   - `MATCH_APPROVAL` (from document)
   - `PRE_GAME_SETUP` (current implementation)
   - Or both (different purposes)

2. **If MATCH_APPROVAL is separate:**
   - Implement the missing state and action
   - Update flow to match document

3. **If PRE_GAME_SETUP serves same purpose:**
   - Update document references
   - Ensure all approval features are in PreGameSetupState

4. **Action Name Verification:**
   - Check if server expects `DRAW_INITIAL_CARDS` or `DRAW_CARDS`
   - Update if needed

## Files That Need Updates (if MATCH_APPROVAL is required)

1. `app/src/features/tournaments/matches/domain/types/match.types.ts`
   - Add `MATCH_APPROVAL` to `MatchState` enum
   - Add `APPROVE_MATCH` to `PlayerActionType` enum

2. `app/src/features/tournaments/matches/presentation/components/MatchStates/MatchApprovalState.tsx` (NEW)
   - Create component for approval stage

3. `app/src/features/tournaments/matches/presentation/components/MatchStateRouter/MatchStateRouter.tsx`
   - Add case for `MATCH_APPROVAL`

4. `app/src/features/tournaments/matches/application/hooks/useMatchState.ts`
   - Add polling interval for `MATCH_APPROVAL`

5. `app/src/features/tournaments/matches/infrastructure/api/actionService.ts`
   - Add validation for `APPROVE_MATCH`

6. `app/src/features/tournaments/matches/presentation/components/ActionPanel/ActionPanel.tsx`
   - Add handling for `APPROVE_MATCH`

7. `app/src/features/tournaments/matches/application/utils/stateChangeDetection.ts`
   - Add description for `APPROVE_MATCH` action

## Conclusion

**Overall Status:** ~85% Complete

**Main Gap:** Missing `MATCH_APPROVAL` stage and `APPROVE_MATCH` action. All other stages are implemented correctly.

**Next Steps:**
1. Verify backend state names and action names
2. Implement `MATCH_APPROVAL` if it's separate from `PRE_GAME_SETUP`
3. Add opponent deck ID visibility handling
4. Add coin toss result display






























