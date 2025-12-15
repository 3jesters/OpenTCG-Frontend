# Attack Damage Handling - Client Specification

## Overview

This document specifies how the client should handle attack damage values returned from the server. The server now returns the **total damage dealt** (including all modifiers) in `lastAction.actionData.damage` for ATTACK actions.

## Key Change

**Before**: Client may have calculated damage from HP differences or other sources.

**After**: Use `lastAction.actionData.damage` directly for ATTACK actions.

## Damage Value Structure

### ActionData for ATTACK Actions

```typescript
interface ActionData {
  attackIndex: number;
  damage?: number; // Total damage dealt (includes all modifiers)
  isKnockedOut?: boolean; // Whether target Pokemon was knocked out
  selectedEnergyIds?: string[]; // Energy cards discarded (if required)
  target?: string; // Target Pokemon position (if needed)
  // ... other fields
}
```

### What's Included in `damage`

The `damage` value includes:
- ✅ Base attack damage
- ✅ "+" damage bonuses (energy, damage counters, etc.)
- ✅ Weakness multipliers (×2)
- ✅ Resistance reductions (-20, -30, etc.)
- ✅ Damage prevention/reduction effects

### What's NOT Included

The `damage` value does **NOT** include:
- ❌ Poison damage (applied between turns)
- ❌ Burn damage (applied between turns)
- ❌ Healing effects
- ❌ Other status effect damage

## Implementation Guidelines

### 1. Use actionData.damage Directly

```typescript
// ✅ CORRECT - Use the damage value from actionData
if (lastAction.actionType === 'ATTACK') {
  const totalDamage = lastAction.actionData.damage; // Already includes all modifiers!
  showNotification(`Attack dealt ${totalDamage} damage!`);
}

// ❌ INCORRECT - Don't calculate from HP difference
// const damage = previousHp - currentHp; // This won't match if modifiers were applied
```

### 2. Display Attack Damage

```typescript
function displayAttackResult(lastAction: ActionSummary) {
  if (lastAction.actionType === 'ATTACK') {
    const damage = lastAction.actionData.damage ?? 0;
    const isKnockedOut = lastAction.actionData.isKnockedOut ?? false;
    
    // Show the total damage (already calculated with all modifiers)
    showNotification(`Attack dealt ${damage} damage!`);
    
    if (isKnockedOut) {
      showNotification('Pokemon was knocked out!');
    }
  }
}
```

### 3. Separate Attack Damage from Status Effect Damage

```typescript
// Attack damage (from actionData)
if (lastAction.actionType === 'ATTACK') {
  const attackDamage = lastAction.actionData.damage ?? 0;
  // This is the damage from the attack itself
  // e.g., 50 (base) + 20 (bonus) = 70, or 50 × 2 (weakness) = 100
}

// Poison/Burn damage (detected separately between turns)
// Compare HP between state updates when no attack occurred
if (previousHp !== currentHp && lastAction.actionType !== 'ATTACK') {
  const statusDamage = previousHp - currentHp; // e.g., 10 (poison)
  // This is separate from attack damage
}
```

## State Change Detection

### Update HP Change Detection

When detecting HP changes from attacks, use the damage value from `actionData` instead of calculating from HP difference.

```typescript
// ✅ CORRECT - Use attack damage from actionData
if (current.lastAction?.actionType === 'ATTACK') {
  const attackDamage = current.lastAction.actionData.damage ?? 0;
  changes.push({
    type: 'hp_change',
    description: `Opponent's active Pokemon took ${attackDamage} damage from attack`,
    details: {
      attackDamage: attackDamage, // Use this value
      source: 'attack',
    },
  });
}

// ❌ INCORRECT - Don't calculate from HP difference for attacks
// const diff = prevHp - currHp; // This might not match due to modifiers
```

### Keep HP Difference for Non-Attack Changes

For poison, burn, healing, etc., continue using HP difference:

```typescript
// ✅ CORRECT - Use HP difference for non-attack HP changes
if (prevHp !== currHp && current.lastAction?.actionType !== 'ATTACK') {
  const diff = prevHp - currHp;
  
  if (diff < 0 && isPoisoned) {
    changes.push({
      type: 'hp_change',
      description: `Your active Pokemon takes ${Math.abs(diff)} poison damage!`,
      details: {
        damageType: 'poison',
        difference: diff,
      },
    });
  }
}
```

## Complete Flow Example

```typescript
// When attack happens
if (lastAction.actionType === 'ATTACK') {
  const attackDamage = lastAction.actionData.damage ?? 0; // e.g., 100 (includes ×2 weakness)
  const isKnockedOut = lastAction.actionData.isKnockedOut ?? false;
  
  showAttackAnimation(attackDamage);
  showNotification(`Attack dealt ${attackDamage} damage!`);
  
  if (isKnockedOut) {
    showNotification('Pokemon was knocked out!');
  }
}

// Between turns - poison damage
if (
  previousState.opponentState.activePokemon.currentHp !== 
  currentState.opponentState.activePokemon.currentHp &&
  currentState.lastAction.actionType !== 'ATTACK'
) {
  const poisonDamage = 
    previousState.opponentState.activePokemon.currentHp -
    currentState.opponentState.activePokemon.currentHp;
  
  showNotification(`Poison dealt ${poisonDamage} damage!`);
}
```

## Files to Update

### 1. `stateChangeDetection.ts`

**Update opponent HP change detection:**
- Check if `lastAction.actionType === 'ATTACK'`
- If yes, use `actionData.damage` instead of HP difference
- If no, use HP difference (for poison/burn/healing)

**Current implementation:**
```typescript
// Check opponent's active Pokemon HP changes
if (prevHp !== currHp) {
  const diff = currHp - prevHp;
  changes.push({
    type: 'hp_change',
    description: `Opponent's active Pokemon ${diff > 0 ? 'healed' : 'took'} ${Math.abs(diff)} damage`,
    // ...
  });
}
```

**Updated implementation:**
```typescript
// Check opponent's active Pokemon HP changes
if (prevHp !== currHp) {
  // If this is an attack, use damage from actionData
  if (current.lastAction?.actionType === PlayerActionType.ATTACK) {
    const attackDamage = (current.lastAction.actionData as ActionData & { damage?: number }).damage ?? 0;
    changes.push({
      type: 'hp_change',
      description: `Opponent's active Pokemon took ${attackDamage} damage from attack`,
      details: {
        instanceId: current.opponentState.activePokemon.instanceId,
        previousHp: prevHp,
        currentHp: currHp,
        attackDamage: attackDamage,
        source: 'attack',
      },
    });
  } else {
    // Non-attack HP change (poison, burn, healing)
    const diff = currHp - prevHp;
    changes.push({
      type: 'hp_change',
      description: `Opponent's active Pokemon ${diff > 0 ? 'healed' : 'took'} ${Math.abs(diff)} damage`,
      details: {
        instanceId: current.opponentState.activePokemon.instanceId,
        previousHp: prevHp,
        currentHp: currHp,
        difference: diff,
      },
    });
  }
}
```

### 2. `MatchPage.tsx`

**Update attack result notifications:**
- Already uses `actionData.damage` ✅
- Ensure it's displayed correctly

**Current implementation:**
```typescript
if (lastAction.actionType === PlayerActionType.ATTACK) {
  const damage = actionData.damage ?? 0;
  messageStore.addMessage(MessageType.SUCCESS, `Attack succeeded! ${resultsText}. Dealt ${damage} damage.`, {
    title: 'Attack Result',
  });
}
```

**Status:** ✅ Already correct - uses `actionData.damage` directly

## Testing Scenarios

### Test Cases

1. **Attack with base damage only**
   - ✅ `damage: 50` → Display "Attack dealt 50 damage!"

2. **Attack with weakness (×2 multiplier)**
   - ✅ `damage: 100` (50 × 2) → Display "Attack dealt 100 damage!"
   - ✅ Don't calculate from HP difference

3. **Attack with resistance (-20 reduction)**
   - ✅ `damage: 30` (50 - 20) → Display "Attack dealt 30 damage!"
   - ✅ Don't calculate from HP difference

4. **Attack with "+" damage bonus**
   - ✅ `damage: 70` (50 + 20) → Display "Attack dealt 70 damage!"

5. **Attack followed by poison damage**
   - ✅ Attack: `damage: 50` → Display "Attack dealt 50 damage!"
   - ✅ Between turns: HP difference → Display "Poison dealt 10 damage!"
   - ✅ Show separately, not combined

6. **Attack that knocks out Pokemon**
   - ✅ `damage: 120`, `isKnockedOut: true`
   - ✅ Display "Attack dealt 120 damage!"
   - ✅ Display "Pokemon was knocked out!"

## Benefits

1. **Accurate damage display**: Includes all modifiers (weakness, resistance, bonuses)
2. **Simpler code**: No manual calculation needed
3. **Clear separation**: Attack damage vs. status effect damage
4. **Consistent**: Matches server calculations exactly

## Related Documentation

- [Energy Selection Specification](./ENERGY-SELECTION-SPEC.md) - Energy selection for attack costs
- [API Documentation](./API-DOCUMENTATION.md) - API endpoint details

