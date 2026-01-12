/**
 * OpenTCG Frontend - Card Editor Component
 * Form component for creating and editing custom Pokemon cards
 */

import React, { useState, useEffect } from 'react';
import { useCreateCard, useCardStrength } from '../../../application/hooks';
import { useAvailableSets } from '../../../application/hooks/useSets';
import { usePreviewSetCards, usePreviewCardDetails } from '../../../application/hooks';
import { useAuth } from '../../../../auth/application/hooks';
import { POKEMON_NAMES, getPokemonName, getPokemonEvolutionStage, BASIC_POKEMON_TYPES, BASIC_ENERGY_TYPES } from '../../../../../shared/constants';
import {
  CreateCardRequest,
  EditorAttack,
  EditorAbility,
  EditorWeakness,
  EditorResistance,
  EditorEvolution,
  AttackEffect,
} from '../../../domain/types/cardEditor.types';
import {
  PokemonType,
  EvolutionStage,
  AbilityEffectType,
  AbilityTarget,
  AbilitySource,
  CardType,
} from '../../../../../types/enums';

interface CardEditorProps {
  onSuccess?: (cardId: string) => void;
  onCancel?: () => void;
}

/**
 * Card Editor form component
 */
export const CardEditor: React.FC<CardEditorProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { username } = useAuth();
  const createCard = useCreateCard();
  const { data: availableSets } = useAvailableSets();

  // Client-side set selection state (tracks which set is currently "loaded" for card browsing)
  const [selectedSet, setSelectedSet] = useState<{
    author: string;
    setName: string;
    version: string;
  } | null>(null);

  // Get cards from the selected set
  const { data: setCardsData, isLoading: loadingCards } = usePreviewSetCards(
    selectedSet?.author || '',
    selectedSet?.setName || '',
    selectedSet?.version || ''
  );

  // Card loading state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState<{
    cardId: string;
    cardNumber: string;
  } | null>(null);

  // Use preview card details endpoint (no server loading required)
  const { data: loadedCard, isLoading: loadingCard } = usePreviewCardDetails(
    selectedSet?.author || '',
    selectedSet?.setName || '',
    selectedSet?.version || '',
    selectedCard?.cardNumber || ''
  );

  // Get card strength when card is loaded
  const {
    data: cardStrength,
    isLoading: loadingStrength,
    refetch: refetchStrength,
  } = useCardStrength(loadedCard?.cardId || null);

  // Form state
  const [pokemonName, setPokemonName] = useState('');
  const [pokemonNumber, setPokemonNumber] = useState('');
  const [hp, setHp] = useState<number>(60);
  const [stage, setStage] = useState<string>(EvolutionStage.BASIC);
  const [pokemonType, setPokemonType] = useState<string>(PokemonType.FIRE);
  const [retreatCost, setRetreatCost] = useState<number | undefined>(undefined);
  const [weakness, setWeakness] = useState<EditorWeakness | undefined>(undefined);
  const [resistance, setResistance] = useState<EditorResistance | undefined>(undefined);
  const [ability, setAbility] = useState<EditorAbility | undefined>(undefined);
  const [attacks, setAttacks] = useState<EditorAttack[]>([]);
  const [evolvesFrom, setEvolvesFrom] = useState<EditorEvolution | undefined>(undefined);

  // Error state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Filter cards from selected set by name or card number
  const filteredLoadedCards = React.useMemo(() => {
    // Return empty if no set is selected or no cards data
    if (!selectedSet || !setCardsData?.cards || setCardsData.cards.length === 0) {
      return [];
    }
    
    // Filter to only Pokemon cards first
    const pokemonCards = setCardsData.cards.filter((card) => card.cardType === CardType.POKEMON);
    
    // If no search query, return all Pokemon cards from the selected set
    if (!searchQuery.trim()) {
      return pokemonCards;
    }

    const query = searchQuery.toLowerCase().trim();
    return pokemonCards.filter((card) => {
      // Filter by name (case-insensitive)
      const nameMatch = card.name?.toLowerCase().includes(query);
      
      // Filter by card number (case-insensitive)
      const numberMatch = card.cardNumber?.toLowerCase().includes(query);
      
      return nameMatch || numberMatch;
    });
  }, [selectedSet, setCardsData, searchQuery]);

  // Map PokemonType enum to API format (LIGHTNING -> ELECTRIC)
  const mapPokemonTypeToApi = (type: string): string => {
    if (type === PokemonType.LIGHTNING) return 'ELECTRIC';
    return type;
  };

  // Map API format to PokemonType enum (ELECTRIC -> LIGHTNING)
  const mapApiToPokemonType = (type: string): string => {
    if (type === 'ELECTRIC') return PokemonType.LIGHTNING;
    return type;
  };

  // Auto-populate Pokemon name and evolution stage from static list when number is selected
  useEffect(() => {
    if (pokemonNumber) {
      // Auto-populate Pokemon name if it's empty
      if (!pokemonName) {
        const pokemonNameFromNumber = getPokemonName(pokemonNumber);
        if (pokemonNameFromNumber) {
          setPokemonName(pokemonNameFromNumber);
        }
      }
      
      // Auto-populate evolution stage based on Pokemon number
      const evolutionStage = getPokemonEvolutionStage(pokemonNumber);
      if (evolutionStage) {
        setStage(evolutionStage);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pokemonNumber]);

  // Load card data into form when a card is selected
  useEffect(() => {
    if (loadedCard && loadedCard.cardType === CardType.POKEMON) {
      // Populate form with loaded card data
      setPokemonName(loadedCard.name);
      if (loadedCard.pokemonNumber) {
        setPokemonNumber(loadedCard.pokemonNumber);
        // Stage will be auto-set by the pokemonNumber useEffect
      }
      if (loadedCard.hp) {
        setHp(loadedCard.hp);
      }
      // Note: Stage is now auto-determined from Pokemon number, not from loaded card
      if (loadedCard.pokemonType) {
        const apiType = loadedCard.pokemonType as string;
        setPokemonType(mapApiToPokemonType(apiType));
      }
      if (loadedCard.retreatCost !== undefined) {
        setRetreatCost(loadedCard.retreatCost);
      }
      if (loadedCard.weakness) {
        const weaknessType = loadedCard.weakness.type as string;
        setWeakness({
          type: mapApiToPokemonType(weaknessType),
          modifier: loadedCard.weakness.modifier,
        });
      }
      if (loadedCard.resistance) {
        const resistanceType = loadedCard.resistance.type as string;
        setResistance({
          type: mapApiToPokemonType(resistanceType),
          modifier: loadedCard.resistance.modifier,
        });
      }
      if (loadedCard.ability) {
        setAbility({
          name: loadedCard.ability.name,
          text: loadedCard.ability.text,
          activationType: loadedCard.ability.activationType,
          effects: (loadedCard.ability.effects || []).map((effect) => ({
            effectType: effect.effectType,
            target: effect.target,
            source: effect.source,
            amount: effect.amount,
            count: effect.count,
            statusCondition: effect.statusCondition,
            energyType: effect.energyType,
            cardType: effect.cardType,
            pokemonType: effect.pokemonType,
            modifier: effect.modifier,
          })),
        });
      }
      if (loadedCard.attacks && loadedCard.attacks.length > 0) {
        const editorAttacks: EditorAttack[] = loadedCard.attacks.map((attack) => ({
          name: attack.name,
          energyCost: attack.energyCost.map((e) => {
            const energyType = e as string;
            return mapPokemonTypeToApi(energyType);
          }),
          damage: attack.damage,
          text: attack.text || '',
          effects: (attack.effects || []).map((effect) => {
            const editorEffect: AttackEffect = {
              effectType: effect.effectType,
              target: effect.target,
              amount: effect.amount,
              energyType: effect.energyType,
            };
            // Add statusCondition if it exists (using index signature)
            if ('statusCondition' in effect && effect.statusCondition) {
              editorEffect.statusCondition = effect.statusCondition as string;
            }
            return editorEffect;
          }),
        }));
        setAttacks(editorAttacks);
      }
      if (loadedCard.evolvesFrom) {
        const evolvesFromName =
          typeof loadedCard.evolvesFrom === 'string' && loadedCard.evolvesFrom.includes('-')
            ? loadedCard.evolvesFrom.split('-').pop() || ''
            : (loadedCard.evolvesFrom as string) || '';
        setEvolvesFrom({
          name: evolvesFromName,
          pokemonNumber: '',
        });
      }
    }
  }, [loadedCard]);

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!pokemonName) newErrors.pokemonName = 'Pokemon name is required';
    if (!pokemonNumber) newErrors.pokemonNumber = 'Pokemon number is required';
    if (!hp || hp < 1) newErrors.hp = 'HP must be at least 1';
    if (!stage) newErrors.stage = 'Stage is required';
    if (!pokemonType) newErrors.pokemonType = 'Pokemon type is required';
    if (!username) newErrors.createdBy = 'You must be logged in to create cards';

    if (attacks.length > 2) {
      newErrors.attacks = 'Maximum 2 attacks allowed';
    }

    attacks.forEach((attack, index) => {
      if (!attack.name) newErrors[`attack-${index}-name`] = 'Attack name is required';
      if (!attack.energyCost || attack.energyCost.length === 0) {
        newErrors[`attack-${index}-energyCost`] = 'Energy cost is required';
      }
      if (!attack.damage) newErrors[`attack-${index}-damage`] = 'Damage is required';
      if (!attack.text) newErrors[`attack-${index}-text`] = 'Attack text is required';
    });

    if (ability) {
      if (!ability.name) newErrors['ability-name'] = 'Ability name is required';
      if (!ability.text) newErrors['ability-text'] = 'Ability text is required';
      if (!ability.activationType) {
        newErrors['ability-activationType'] = 'Activation type is required';
      }
    }

    if (weakness) {
      if (!weakness.type) newErrors['weakness-type'] = 'Weakness type is required';
      if (!weakness.modifier) newErrors['weakness-modifier'] = 'Weakness modifier is required';
    }

    if (resistance) {
      if (!resistance.type) newErrors['resistance-type'] = 'Resistance type is required';
      if (!resistance.modifier) newErrors['resistance-modifier'] = 'Resistance modifier is required';
    }

    // If card is not BASIC, evolution fields are mandatory
    if (stage !== EvolutionStage.BASIC) {
      if (!evolvesFrom) {
        newErrors['evolvesFrom'] = 'Evolution information is required for non-Basic Pokemon';
      } else {
        if (!evolvesFrom.name) {
          newErrors['evolvesFrom-name'] = 'Evolves From Name is required';
        }
        if (!evolvesFrom.pokemonNumber) {
          newErrors['evolvesFrom-pokemonNumber'] = 'Evolves From Number is required';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      return;
    }

    if (!username) {
      setSubmitError('You must be logged in to create cards');
      return;
    }

    try {
      const request: CreateCardRequest = {
        pokemonName,
        pokemonNumber,
        hp,
        stage,
        pokemonType: mapPokemonTypeToApi(pokemonType),
        createdBy: username,
        ...(retreatCost !== undefined && { retreatCost }),
        ...(weakness && { weakness }),
        ...(resistance && { resistance }),
        ...(ability && { ability }),
        ...(attacks.length > 0 && { attacks }),
        ...(evolvesFrom && { evolvesFrom }),
      };

      const response = await createCard.mutateAsync(request);
      onSuccess?.(response.instanceId);
    } catch (err: unknown) {
      const error = err as { message?: string; statusCode?: number };
      if (error.statusCode === 400 || error.statusCode === 422) {
        setSubmitError(error.message || 'Validation failed');
      } else {
        setSubmitError(error.message || 'Failed to create card');
      }
    }
  };

  // Add attack
  const handleAddAttack = () => {
    if (attacks.length >= 2) return;
    setAttacks([...attacks, { name: '', energyCost: [], damage: '', text: '' }]);
  };

  // Remove attack
  const handleRemoveAttack = (index: number) => {
    setAttacks(attacks.filter((_, i) => i !== index));
  };

  // Update attack
  const handleUpdateAttack = (index: number, field: keyof EditorAttack, value: unknown) => {
    const updated = [...attacks];
    const currentAttack = updated[index];
    if (currentAttack) {
      updated[index] = { ...currentAttack, [field]: value } as EditorAttack;
    }
    setAttacks(updated);
  };

  // Add energy to attack
  const handleAddEnergyToAttack = (attackIndex: number, energy: string) => {
    const updated = [...attacks];
    const currentAttack = updated[attackIndex];
    if (currentAttack) {
      updated[attackIndex] = {
        ...currentAttack,
        energyCost: [...(currentAttack.energyCost || []), energy],
      };
    }
    setAttacks(updated);
  };

  // Remove energy from attack
  const handleRemoveEnergyFromAttack = (attackIndex: number, energyIndex: number) => {
    const updated = [...attacks];
    const currentAttack = updated[attackIndex];
    if (currentAttack) {
      updated[attackIndex] = {
        ...currentAttack,
        energyCost: currentAttack.energyCost?.filter((_, i) => i !== energyIndex) || [],
      };
    }
    setAttacks(updated);
  };

  // Toggle ability
  const handleToggleAbility = () => {
    if (ability) {
      setAbility(undefined);
    } else {
      setAbility({ name: '', text: '', activationType: 'PASSIVE' });
    }
  };

  // Toggle weakness
  const handleToggleWeakness = () => {
    if (weakness) {
      setWeakness(undefined);
    } else {
      setWeakness({ type: PokemonType.FIRE, modifier: '×2' });
    }
  };

  // Toggle resistance
  const handleToggleResistance = () => {
    if (resistance) {
      setResistance(undefined);
    } else {
      setResistance({ type: PokemonType.FIRE, modifier: '-20' });
    }
  };

  // Toggle evolution
  const handleToggleEvolution = () => {
    if (evolvesFrom) {
      setEvolvesFrom(undefined);
    } else {
      setEvolvesFrom({ name: '', pokemonNumber: '' });
    }
  };

  // Auto-show evolution fields when stage is not BASIC
  useEffect(() => {
    if (stage !== EvolutionStage.BASIC && !evolvesFrom) {
      setEvolvesFrom({ name: '', pokemonNumber: '' });
    } else if (stage === EvolutionStage.BASIC && evolvesFrom) {
      // Optionally clear evolution when switching back to BASIC
      // setEvolvesFrom(undefined);
    }
  }, [stage, evolvesFrom]);

  // Handle selecting a set (client-side only - toggles selection)
  const handleLoadSet = (author: string, setName: string, version: string) => {
    // Toggle: if this set is already selected, unselect it. Otherwise, select it and unselect all others.
    if (
      selectedSet &&
      selectedSet.author === author &&
      selectedSet.setName === setName &&
      selectedSet.version === version
    ) {
      // Deselect current set
      setSelectedSet(null);
      setSearchQuery(''); // Clear search when deselecting
    } else {
      // Select this set (automatically unloads all others)
      setSelectedSet({ author, setName, version });
      setSearchQuery(''); // Clear search when selecting new set
    }
  };

  // Handle selecting a card to load
  const handleSelectCard = (card: { cardId: string; cardNumber: string }) => {
    setSelectedCard({ cardId: card.cardId, cardNumber: card.cardNumber });
    setSearchQuery('');
  };

  // Check if a set is selected (client-side)
  const isSetLoaded = (author: string, setName: string, version: string): boolean => {
    return (
      selectedSet !== null &&
      selectedSet.author === author &&
      selectedSet.setName === setName &&
      selectedSet.version === version
    );
  };

  // Attack effect types with labels
  const attackEffectTypes = [
    { value: 'DISCARD_ENERGY', label: 'Discard Energy' },
    { value: 'STATUS_CONDITION', label: 'Apply Status Condition' },
    { value: 'DAMAGE_MODIFIER', label: 'Modify Damage' },
    { value: 'HEAL', label: 'Heal Damage' },
    { value: 'PREVENT_DAMAGE', label: 'Prevent Damage' },
    { value: 'RECOIL_DAMAGE', label: 'Recoil Damage' },
    { value: 'ENERGY_ACCELERATION', label: 'Energy Acceleration' },
    { value: 'SWITCH_POKEMON', label: 'Switch Pokemon' },
  ];

  // Attack effect targets with labels
  const attackEffectTargets = [
    { value: 'SELF', label: 'Self' },
    { value: 'DEFENDING', label: 'Defending Pokemon' },
    { value: 'OPPONENT_ACTIVE', label: 'Opponent Active' },
    { value: 'OPPONENT_BENCH', label: 'Opponent Bench' },
  ];

  // Status conditions with labels
  const statusConditions = [
    { value: 'PARALYZED', label: 'Paralyzed' },
    { value: 'POISONED', label: 'Poisoned' },
    { value: 'BURNED', label: 'Burned' },
    { value: 'ASLEEP', label: 'Asleep' },
    { value: 'CONFUSED', label: 'Confused' },
  ];

  // Ability effect types with labels
  const abilityEffectTypes = Object.values(AbilityEffectType).map((type) => ({
    value: type,
    label: type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
  }));

  // Ability targets with labels
  const abilityTargets = Object.values(AbilityTarget).map((target) => ({
    value: target,
    label: target.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
  }));

  // Ability sources with labels
  const abilitySources = Object.values(AbilitySource).map((source) => ({
    value: source,
    label: source.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
  }));

  // Effect explanations
  const effectExplanations: Record<string, string> = {
    // Attack Effects
    DISCARD_ENERGY: 'Discard energy cards from the target Pokemon. Specify amount and energy type if needed.',
    STATUS_CONDITION: 'Apply a status condition (Paralyzed, Poisoned, Burned, Asleep, or Confused) to the target.',
    DAMAGE_MODIFIER: 'Modify the damage dealt by this attack (increase or decrease).',
    HEAL: 'Heal damage from Pokemon. Specify target and amount to heal.',
    PREVENT_DAMAGE: 'Prevent damage from being dealt. Specify duration and conditions.',
    RECOIL_DAMAGE: 'This Pokemon takes damage after using the attack (self-inflicted damage).',
    ENERGY_ACCELERATION: 'Attach energy cards from deck, discard, or hand to a Pokemon. Specify source and amount.',
    SWITCH_POKEMON: 'Switch Pokemon positions. Specify which Pokemon to switch.',
    // Ability Effects (unique to abilities)
    DRAW_CARDS: 'Draw cards from the deck. Specify how many cards to draw.',
    SEARCH_DECK: 'Search the deck for cards and add them to hand or bench. Specify what to search for.',
    RETRIEVE_FROM_DISCARD: 'Retrieve cards from the discard pile. Specify what to retrieve.',
    ATTACH_FROM_DISCARD: 'Attach energy cards from the discard pile to a Pokemon.',
    DISCARD_FROM_HAND: 'Discard cards from hand. Specify which cards to discard.',
    BOOST_ATTACK: 'Increase attack damage for Pokemon. Specify which Pokemon and by how much.',
    BOOST_HP: 'Increase HP for Pokemon. Specify which Pokemon and by how much.',
    REDUCE_DAMAGE: 'Reduce incoming damage. Specify amount to reduce.',
    MOVE_DAMAGE_COUNTER: 'Move damage counters from one Pokemon to another. Specify source target, destination target, amount (in damage counters, 1 = 10 HP), and whether to prevent KO.',
  };

  // State for info modal
  const [showEffectInfo, setShowEffectInfo] = useState(false);
  // State for card strength modal
  const [showStrengthModal, setShowStrengthModal] = useState(false);
  // State for section info modal
  const [sectionInfoModal, setSectionInfoModal] = useState<string | null>(null);

  // Add attack effect
  const handleAddAttackEffect = (attackIndex: number) => {
    const updated = [...attacks];
    const currentAttack = updated[attackIndex];
    if (currentAttack) {
      const newEffect: AttackEffect = {
        effectType: 'DISCARD_ENERGY',
        target: 'SELF',
      };
      updated[attackIndex] = {
        ...currentAttack,
        effects: [...(currentAttack.effects || []), newEffect],
      };
    }
    setAttacks(updated);
  };

  // Remove attack effect
  const handleRemoveAttackEffect = (attackIndex: number, effectIndex: number) => {
    const updated = [...attacks];
    const currentAttack = updated[attackIndex];
    if (currentAttack && currentAttack.effects) {
      updated[attackIndex] = {
        ...currentAttack,
        effects: currentAttack.effects.filter((_, i) => i !== effectIndex),
      };
    }
    setAttacks(updated);
  };

  // Update attack effect
  const handleUpdateAttackEffect = (
    attackIndex: number,
    effectIndex: number,
    field: keyof AttackEffect,
    value: unknown
  ) => {
    const updated = [...attacks];
    const currentAttack = updated[attackIndex];
    if (currentAttack && currentAttack.effects && currentAttack.effects[effectIndex]) {
      const updatedEffects = [...currentAttack.effects];
      const currentEffect = updatedEffects[effectIndex];
      updatedEffects[effectIndex] = {
        ...currentEffect,
        [field]: value,
      } as AttackEffect;
      updated[attackIndex] = {
        ...currentAttack,
        effects: updatedEffects,
      };
    }
    setAttacks(updated);
  };

  // Add ability effect
  const handleAddAbilityEffect = () => {
    if (ability) {
      const newEffect = {
        effectType: AbilityEffectType.HEAL,
        target: AbilityTarget.SELF,
      };
      setAbility({
        ...ability,
        effects: [...(ability.effects || []), newEffect],
      });
    }
  };

  // Remove ability effect
  const handleRemoveAbilityEffect = (effectIndex: number) => {
    if (ability && ability.effects) {
      setAbility({
        ...ability,
        effects: ability.effects.filter((_, i) => i !== effectIndex),
      });
    }
  };

  // Update ability effect
  const handleUpdateAbilityEffect = (
    effectIndex: number,
    field: string,
    value: unknown
  ) => {
    if (ability && ability.effects && ability.effects[effectIndex]) {
      const updatedEffects = [...ability.effects];
      const currentEffect = updatedEffects[effectIndex];
      updatedEffects[effectIndex] = {
        ...currentEffect,
        [field]: value,
      } as NonNullable<EditorAbility['effects']>[number];
      setAbility({
        ...ability,
        effects: updatedEffects,
      });
    }
  };

  // Only use basic types from original 151 Pokemon
  const energyTypes = BASIC_ENERGY_TYPES as readonly string[];
  const pokemonTypes = BASIC_POKEMON_TYPES as readonly string[];
  // Only support BASIC, STAGE_1, and STAGE_2 for now
  const stages: string[] = [
    EvolutionStage.BASIC,
    EvolutionStage.STAGE_1,
    EvolutionStage.STAGE_2,
  ];

  // Get balance category color
  const getBalanceColor = (category: string) => {
    switch (category) {
      case 'very_weak':
        return 'text-red-600 bg-red-50';
      case 'weak':
        return 'text-orange-600 bg-orange-50';
      case 'balanced':
        return 'text-green-600 bg-green-50';
      case 'strong':
        return 'text-yellow-600 bg-yellow-50';
      case 'too_strong':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Get balance category label
  const getBalanceLabel = (category: string) => {
    switch (category) {
      case 'very_weak':
        return 'Very Weak';
      case 'weak':
        return 'Weak';
      case 'balanced':
        return 'Balanced';
      case 'strong':
        return 'Strong';
      case 'too_strong':
        return 'Too Strong';
      default:
        return category;
    }
  };

  // Section information content
  const sectionInfo: Record<string, { title: string; content: React.ReactNode }> = {
    'load-card': {
      title: 'Load Existing Card',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Overview</h3>
            <p className="text-sm text-gray-700">
              Load an existing card from a set to view or edit its details. This allows you to duplicate cards or modify existing ones.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">How to Use</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
              <li>Select a set from the dropdown to load cards from that set</li>
              <li>Only one set can be loaded at a time (loading a new set unloads the previous one)</li>
              <li>Use the search box to filter cards by Pokemon name or card number</li>
              <li>Click on a card from the dropdown to load its full details into the form</li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Notes</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Cards are loaded directly from the file system (no server loading required)</li>
              <li>Only Pokemon cards are shown in the dropdown</li>
              <li>All card details will populate the form fields below</li>
            </ul>
          </div>
        </div>
      ),
    },
    'basic-information': {
      title: 'Basic Information',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Required Fields</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>Pokemon Name:</strong> Must be from the closed list of valid Pokemon names</li>
              <li><strong>Pokemon Number:</strong> Must match the official Pokemon number (e.g., "025" for Pikachu)</li>
              <li><strong>HP:</strong> Must be a positive integer (typically 30-300)</li>
              <li><strong>Evolution Stage:</strong> Must be one of: BASIC, STAGE_1, STAGE_2, VMAX, VSTAR, GX, EX, MEGA, BREAK, LEGEND</li>
              <li><strong>Pokemon Type:</strong> Must be a valid type (FIRE, WATER, GRASS, etc.)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Optional Fields</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>Retreat Cost:</strong> Number of energy cards required to retreat (0-4, typically)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Rules</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Pokemon name and number must match existing Pokemon from the database</li>
              <li>HP values vary by evolution stage (Basic Pokemon typically have lower HP)</li>
              <li>Retreat cost of 0 means the Pokemon can retreat for free</li>
            </ul>
          </div>
        </div>
      ),
    },
    'attacks': {
      title: 'Attacks',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Overview</h3>
            <p className="text-sm text-gray-700">
              Pokemon can have up to 2 attacks. Each attack requires energy to use and deals damage.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Required Fields for Each Attack</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>Attack Name:</strong> User-provided name for the attack</li>
              <li><strong>Energy Cost:</strong> Array of energy types required (e.g., [FIRE, FIRE, COLORLESS])</li>
              <li><strong>Damage:</strong> Damage value as a string (e.g., "30", "30+", "20×", "30+20")</li>
              <li><strong>Attack Text:</strong> Description of what the attack does</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Damage Formats</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>"30":</strong> Fixed 30 damage</li>
              <li><strong>"30+":</strong> Variable damage (30 + energy bonus, up to energy bonus cap)</li>
              <li><strong>"20×":</strong> Multiplier damage (20 × number of something)</li>
              <li><strong>"30+20":</strong> Base damage + additional damage</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Attack Effects</h3>
            <p className="text-sm text-gray-700 mb-2">
              Attacks can have various effects. Common effects include:
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>DISCARD_ENERGY:</strong> Discard energy cards</li>
              <li><strong>STATUS_CONDITION:</strong> Apply status (PARALYZED, ASLEEP, BURNED, POISONED, CONFUSED)</li>
              <li><strong>DAMAGE_MODIFIER:</strong> Modify damage based on conditions</li>
              <li><strong>HEAL:</strong> Heal damage from Pokemon</li>
              <li><strong>PREVENT_DAMAGE:</strong> Prevent incoming damage</li>
              <li><strong>RECOIL_DAMAGE:</strong> Self-inflicted damage</li>
              <li><strong>ENERGY_ACCELERATION:</strong> Attach energy cards</li>
              <li><strong>SWITCH_POKEMON:</strong> Switch active Pokemon</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Rules</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Maximum 2 attacks per card</li>
              <li>Energy cost must use valid energy types</li>
              <li>Effects are optional but can significantly impact card strength</li>
              <li>Coin flip effects reduce attack reliability (50% chance)</li>
            </ul>
          </div>
        </div>
      ),
    },
    'ability': {
      title: 'Ability',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Overview</h3>
            <p className="text-sm text-gray-700">
              Abilities are special powers that Pokemon can use. Abilities are optional - not all Pokemon have them.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Required Fields (if ability exists)</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>Ability Name:</strong> Name of the ability</li>
              <li><strong>Ability Text:</strong> Description of what the ability does</li>
              <li><strong>Activation Type:</strong> PASSIVE, TRIGGERED, or ACTIVATED</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Activation Types</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>PASSIVE:</strong> Always active (e.g., immunity to status conditions)</li>
              <li><strong>TRIGGERED:</strong> Activates automatically when a condition is met (e.g., when damaged)</li>
              <li><strong>ACTIVATED:</strong> Player chooses when to use it (e.g., once per turn abilities)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Common Ability Effects</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>HEAL:</strong> Remove damage from Pokemon</li>
              <li><strong>DRAW_CARDS:</strong> Draw cards from deck</li>
              <li><strong>SEARCH_DECK:</strong> Search deck for specific cards</li>
              <li><strong>ENERGY_ACCELERATION:</strong> Attach energy cards</li>
              <li><strong>BOOST_ATTACK:</strong> Increase attack damage</li>
              <li><strong>BOOST_HP:</strong> Increase HP</li>
              <li><strong>REDUCE_DAMAGE:</strong> Reduce incoming damage</li>
              <li><strong>MOVE_DAMAGE_COUNTER:</strong> Move damage counters between Pokemon</li>
              <li><strong>STATUS_CONDITION:</strong> Apply status conditions</li>
              <li><strong>PREVENT_DAMAGE:</strong> Prevent damage from being dealt</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Usage Limits</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>UNLIMITED:</strong> Can be used as many times as conditions allow</li>
              <li><strong>ONCE_PER_TURN:</strong> Can only be used once per turn</li>
              <li><strong>ONCE_PER_GAME:</strong> Can only be used once per game</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Rules</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Abilities are optional - cards don't need to have one</li>
              <li>Abilities on Basic Pokemon are more valuable (unexpected)</li>
              <li>Abilities can significantly impact card strength and balance</li>
            </ul>
          </div>
        </div>
      ),
    },
    'weakness-resistance': {
      title: 'Weakness & Resistance',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Overview</h3>
            <p className="text-sm text-gray-700">
              Weakness and Resistance are optional defensive attributes that affect how much damage a Pokemon takes.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Weakness</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>Type:</strong> Pokemon type that this Pokemon is weak to</li>
              <li><strong>Modifier:</strong> How much extra damage is taken (e.g., "×2" means double damage)</li>
              <li>Common modifiers: "×2" (double), "+20", "+30"</li>
              <li>Weakness reduces HP strength in card balance calculations</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Resistance</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>Type:</strong> Pokemon type that this Pokemon resists</li>
              <li><strong>Modifier:</strong> How much damage is reduced (e.g., "-20", "-30")</li>
              <li>Resistance increases HP strength in card balance calculations</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Rules</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Both weakness and resistance are optional</li>
              <li>If present, both type and modifier are required</li>
              <li>Type must be a valid Pokemon type</li>
              <li>Modifier format examples: "×2", "+20", "-30"</li>
              <li>Weakness makes the card more vulnerable, resistance makes it more durable</li>
            </ul>
          </div>
        </div>
      ),
    },
    'evolution': {
      title: 'Evolution',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Overview</h3>
            <p className="text-sm text-gray-700">
              Evolution information specifies which Pokemon this card evolves from. This is required for non-Basic Pokemon.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Required for Non-Basic Pokemon</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>If Evolution Stage is STAGE_1, STAGE_2, or any other non-BASIC stage, evolution fields are mandatory</li>
              <li><strong>Evolves From Name:</strong> Name of the Pokemon this card evolves from</li>
              <li><strong>Evolves From Number:</strong> Pokemon number of the pre-evolution (e.g., "025" for Pikachu)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Evolution Stages</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li><strong>BASIC:</strong> No evolution required (evolution fields are optional)</li>
              <li><strong>STAGE_1:</strong> Evolves from a Basic Pokemon (evolution required)</li>
              <li><strong>STAGE_2:</strong> Evolves from a Stage 1 Pokemon (evolution required)</li>
              <li><strong>VMAX, VSTAR, GX, EX, MEGA, BREAK, LEGEND:</strong> Special evolution stages (evolution required)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Rules</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Basic Pokemon do not need evolution information</li>
              <li>Non-Basic Pokemon MUST have evolution information</li>
              <li>Evolution fields are automatically shown when a non-BASIC stage is selected</li>
              <li>Evolution dependency affects card strength (penalty in balance calculations)</li>
              <li>Evolved Pokemon typically have higher HP and stronger attacks</li>
            </ul>
          </div>
        </div>
      ),
    },
  };

  // Compute Pokemon name hint for selected number using static list
  const pokemonNameHint = pokemonNumber ? getPokemonName(pokemonNumber) : null;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Card Editor</h1>

      {/* Card Strength Modal */}
      {showStrengthModal && loadedCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Card Strength Analysis</h2>
                <button
                  type="button"
                  onClick={() => setShowStrengthModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>

              {loadingStrength ? (
                <div className="text-center py-8">
                  <div className="text-gray-500">Calculating card strength...</div>
                </div>
              ) : cardStrength ? (
                <div className="space-y-6">
                  {/* Total Strength */}
                  <div className="border-b pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">Total Strength</h3>
                      <span className="text-3xl font-bold">{cardStrength.totalStrength.toFixed(1)}</span>
                    </div>
                    <div className="mt-2">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getBalanceColor(
                          cardStrength.balanceCategory
                        )}`}
                      >
                        {getBalanceLabel(cardStrength.balanceCategory)}
                      </span>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Strength Breakdown</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">HP Strength</span>
                        <span className="font-semibold">{cardStrength.breakdown.hpStrength.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Attack Strength</span>
                        <span className="font-semibold">{cardStrength.breakdown.attackStrength.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Ability Strength</span>
                        <span className="font-semibold">{cardStrength.breakdown.abilityStrength.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Penalties */}
                  {(cardStrength.penalties.sustainability > 0 ||
                    cardStrength.penalties.evolutionDependency > 0 ||
                    cardStrength.penalties.prizeLiability > 0 ||
                    cardStrength.penalties.evolution > 0) && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-red-600">Penalties</h3>
                      <div className="space-y-2">
                        {cardStrength.penalties.sustainability > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Sustainability</span>
                            <span className="font-semibold text-red-600">
                              -{cardStrength.penalties.sustainability.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {cardStrength.penalties.evolutionDependency > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Evolution Dependency</span>
                            <span className="font-semibold text-red-600">
                              -{cardStrength.penalties.evolutionDependency.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {cardStrength.penalties.prizeLiability > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Prize Liability</span>
                            <span className="font-semibold text-red-600">
                              -{cardStrength.penalties.prizeLiability.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {cardStrength.penalties.evolution > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Evolution</span>
                            <span className="font-semibold text-red-600">
                              -{cardStrength.penalties.evolution.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Bonuses */}
                  {(cardStrength.bonuses.retreatCost > 0 || cardStrength.bonuses.basicPokemon > 0) && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-green-600">Bonuses</h3>
                      <div className="space-y-2">
                        {cardStrength.bonuses.retreatCost > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Retreat Cost</span>
                            <span className="font-semibold text-green-600">
                              +{cardStrength.bonuses.retreatCost.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {cardStrength.bonuses.basicPokemon > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Basic Pokemon</span>
                            <span className="font-semibold text-green-600">
                              +{cardStrength.bonuses.basicPokemon.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Recalculate Button */}
                  <div className="flex justify-end pt-4 border-t">
                    <button
                      type="button"
                      onClick={() => refetchStrength()}
                      disabled={loadingStrength}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loadingStrength ? 'Recalculating...' : 'Recalculate'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-red-500">Failed to load card strength</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Card Strength Display */}
      {loadedCard && cardStrength && (
        <section className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-2">Card Strength</h2>
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-sm text-gray-600">Total Strength</span>
                  <div className="text-3xl font-bold text-gray-900">{cardStrength.totalStrength.toFixed(1)}</div>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div>
                  <span className="text-sm text-gray-600">Balance</span>
                  <div className="mt-1">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getBalanceColor(
                        cardStrength.balanceCategory
                      )}`}
                    >
                      {getBalanceLabel(cardStrength.balanceCategory)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowStrengthModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-sm"
            >
              View Details
            </button>
          </div>
        </section>
      )}

      {/* Section Info Modal */}
      {sectionInfoModal && sectionInfo[sectionInfoModal] && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{sectionInfo[sectionInfoModal].title}</h2>
                <button
                  type="button"
                  onClick={() => setSectionInfoModal(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>
              <div className="text-gray-700">{sectionInfo[sectionInfoModal].content}</div>
            </div>
          </div>
        </div>
      )}

      {/* Load Card Section */}
      <section className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-xl font-semibold">Load Existing Card</h2>
          <button
            type="button"
            onClick={() => setSectionInfoModal('load-card')}
            className="text-blue-600 hover:text-blue-800 focus:outline-none"
            title="Information about loading cards"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        <div className="space-y-4">
          {/* Load Sets */}
          {availableSets && availableSets.sets.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Load Sets (required to search cards)
              </label>
              <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md p-2">
                {availableSets.sets.slice(0, 10).map((set) => {
                  const isLoaded = isSetLoaded(set.author, set.setName, set.version);
                  return (
                    <div
                      key={`${set.author}-${set.setName}-${set.version}`}
                      className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 rounded"
                    >
                      <div className="flex-1">
                        <span className="font-medium">{set.setName}</span>
                        <span className="text-sm text-gray-500 ml-2">
                          ({set.author} • v{set.version} • {set.totalCards} cards)
                        </span>
                        {isLoaded && (
                          <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            Loaded
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLoadSet(set.author, set.setName, set.version)}
                        className={`px-3 py-1 text-sm font-medium rounded ${
                          isLoaded
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'text-blue-600 hover:text-blue-800 hover:bg-blue-50'
                        }`}
                      >
                        {isLoaded ? 'Selected' : 'Select Set'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search and Select Card */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <span>Search and Load Card (from loaded sets)</span>
                {!selectedSet && (
                  <span className="text-sm text-gray-500 italic">(Please load a set first)</span>
                )}
              </div>
            </label>
            <div className="space-y-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={selectedSet ? "Search by Pokemon name or number..." : "Please load a set first"}
                disabled={!selectedSet}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  !selectedSet ? 'bg-gray-100 cursor-not-allowed opacity-60' : ''
                }`}
              />
              {loadingCards && (
                <div className="text-sm text-gray-500 px-2 py-1">
                  Loading cards...
                </div>
              )}
              {!loadingCards && selectedSet && filteredLoadedCards.length > 0 && (
                <div className="border border-gray-200 rounded-md max-h-60 overflow-y-auto bg-white shadow-lg z-10">
                  {filteredLoadedCards.map((card) => (
                    <button
                      key={card.cardId}
                      type="button"
                      onClick={() => handleSelectCard({ cardId: card.cardId, cardNumber: card.cardNumber })}
                      className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 focus:bg-blue-50 focus:outline-none"
                    >
                      <div className="font-medium">{card.name}</div>
                      <div className="text-sm text-gray-500">
                        {card.setName} • {card.cardNumber || 'N/A'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {!loadingCards && searchQuery && filteredLoadedCards.length === 0 && selectedSet && setCardsData && setCardsData.cards.length > 0 && (
                <div className="text-sm text-gray-500 px-2 py-1 border border-gray-200 rounded-md bg-white">
                  No matching cards found. ({setCardsData.cards.length} total cards, {setCardsData.cards.filter(c => c.cardType === CardType.POKEMON).length} Pokemon cards)
                </div>
              )}
              {!loadingCards && selectedSet && setCardsData && setCardsData.cards.length === 0 && (
                <div className="text-sm text-gray-500 px-2 py-1">
                  No cards in this set.
                </div>
              )}
              {!loadingCards && !selectedSet && (
                <div className="text-sm text-gray-500 px-2 py-1">
                  Select a set first to search for cards.
                </div>
              )}
              {loadingCard && (
                <div className="text-sm text-gray-500">Loading card data...</div>
              )}
              {selectedCard && loadedCard && (
                <div className="bg-green-50 border border-green-200 rounded-md p-3">
                  <p className="text-sm text-green-800">
                    ✓ Loaded: <strong>{loadedCard.name}</strong> - Form populated with card data
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-semibold">Basic Information</h2>
            <button
              type="button"
              onClick={() => setSectionInfoModal('basic-information')}
              className="text-blue-600 hover:text-blue-800 focus:outline-none"
              title="Information about basic card information"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pokemon Name */}
            <div>
              <label htmlFor="pokemonName" className="block text-sm font-medium text-gray-700 mb-2">
                Pokemon Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="pokemonName"
                value={pokemonName}
                onChange={(e) => setPokemonName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter Pokemon name"
                required
              />
              {errors.pokemonName && (
                <p className="mt-1 text-sm text-red-600">{errors.pokemonName}</p>
              )}
            </div>

            {/* Pokemon Number */}
            <div>
              <label htmlFor="pokemonNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Pokemon Number <span className="text-red-500">*</span>
                {pokemonNameHint && (
                  <span className="text-xs text-gray-500 font-normal ml-2">
                    ({pokemonNameHint})
                  </span>
                )}
              </label>
              <select
                id="pokemonNumber"
                value={pokemonNumber}
                onChange={(e) => setPokemonNumber(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Pokemon Number</option>
                {Array.from({ length: 151 }, (_, i) => i + 1).map((num) => {
                  const numStr = num.toString();
                  const pokemonName = POKEMON_NAMES[num as keyof typeof POKEMON_NAMES];
                  return (
                    <option key={num} value={numStr}>
                      {num}{pokemonName ? ` - ${pokemonName}` : ''}
                    </option>
                  );
                })}
              </select>
              {errors.pokemonNumber && (
                <p className="mt-1 text-sm text-red-600">{errors.pokemonNumber}</p>
              )}
            </div>

            {/* HP */}
            <div>
              <label htmlFor="hp" className="block text-sm font-medium text-gray-700 mb-2">
                HP <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="hp"
                value={hp}
                onChange={(e) => setHp(parseInt(e.target.value, 10) || 0)}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
              {errors.hp && (
                <p className="mt-1 text-sm text-red-600">{errors.hp}</p>
              )}
            </div>

            {/* Stage */}
            <div>
              <label htmlFor="stage" className="block text-sm font-medium text-gray-700 mb-2">
                Evolution Stage <span className="text-red-500">*</span>
                <span className="text-xs text-gray-500 font-normal ml-2">(Auto-selected from Pokemon number)</span>
              </label>
              <select
                id="stage"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-gray-100 cursor-not-allowed"
                required
                disabled
              >
                {stages.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.stage && (
                <p className="mt-1 text-sm text-red-600">{errors.stage}</p>
              )}
            </div>

            {/* Pokemon Type */}
            <div>
              <label htmlFor="pokemonType" className="block text-sm font-medium text-gray-700 mb-2">
                Pokemon Type <span className="text-red-500">*</span>
              </label>
              <select
                id="pokemonType"
                value={pokemonType}
                onChange={(e) => setPokemonType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                {pokemonTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.pokemonType && (
                <p className="mt-1 text-sm text-red-600">{errors.pokemonType}</p>
              )}
            </div>

            {/* Retreat Cost */}
            <div>
              <label htmlFor="retreatCost" className="block text-sm font-medium text-gray-700 mb-2">
                Retreat Cost
              </label>
              <input
                type="number"
                id="retreatCost"
                value={retreatCost ?? ''}
                onChange={(e) => setRetreatCost(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                min="0"
                max="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Attacks */}
        <section className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">Attacks</h2>
              <button
                type="button"
                onClick={() => setSectionInfoModal('attacks')}
                className="text-blue-600 hover:text-blue-800 focus:outline-none"
                title="Information about attacks"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddAttack}
              disabled={attacks.length >= 2}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Attack {attacks.length > 0 && `(${attacks.length}/2)`}
            </button>
          </div>

          {attacks.map((attack, index) => (
            <div key={index} className="mb-6 p-4 border border-gray-200 rounded-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium">Attack {index + 1}</h3>
                <button
                  type="button"
                  onClick={() => handleRemoveAttack(index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>

              <div className="space-y-4">
                {/* Attack Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attack Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={attack.name}
                    onChange={(e) => handleUpdateAttack(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                  {errors[`attack-${index}-name`] && (
                    <p className="mt-1 text-sm text-red-600">{errors[`attack-${index}-name`]}</p>
                  )}
                </div>

                {/* Energy Cost */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Energy Cost <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {attack.energyCost?.map((energy, energyIndex) => (
                      <span
                        key={energyIndex}
                        className="inline-flex items-center px-3 py-1 rounded-md bg-blue-100 text-blue-800 text-sm"
                      >
                        {mapApiToPokemonType(energy)}
                        <button
                          type="button"
                          onClick={() => handleRemoveEnergyFromAttack(index, energyIndex)}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddEnergyToAttack(index, mapPokemonTypeToApi(e.target.value));
                        e.target.value = '';
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Add Energy Type</option>
                    {energyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors[`attack-${index}-energyCost`] && (
                    <p className="mt-1 text-sm text-red-600">{errors[`attack-${index}-energyCost`]}</p>
                  )}
                </div>

                {/* Damage */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Damage <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={attack.damage}
                    onChange={(e) => handleUpdateAttack(index, 'damage', e.target.value)}
                    placeholder="e.g., 30, 30+, 20×"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                  {errors[`attack-${index}-damage`] && (
                    <p className="mt-1 text-sm text-red-600">{errors[`attack-${index}-damage`]}</p>
                  )}
                </div>

                {/* Attack Text */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attack Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={attack.text}
                    onChange={(e) => handleUpdateAttack(index, 'text', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                  {errors[`attack-${index}-text`] && (
                    <p className="mt-1 text-sm text-red-600">{errors[`attack-${index}-text`]}</p>
                  )}
                </div>

                {/* Attack Effects */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <label className="block text-sm font-medium text-gray-700">Attack Effects</label>
                      <button
                        type="button"
                        onClick={() => setShowEffectInfo(true)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View effect explanations"
                        aria-label="View effect explanations"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddAttackEffect(index)}
                      className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      + Add Effect
                    </button>
                  </div>
                  {attack.effects && attack.effects.length > 0 && (
                    <div className="space-y-3 mt-2">
                      {attack.effects.map((effect, effectIndex) => (
                        <div key={effectIndex} className="p-3 border border-gray-200 rounded-md bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">Effect {effectIndex + 1}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAttackEffect(index, effectIndex)}
                              className="text-red-600 hover:text-red-800 text-sm"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Effect Type
                              </label>
                              <select
                                value={effect.effectType || ''}
                                onChange={(e) =>
                                  handleUpdateAttackEffect(index, effectIndex, 'effectType', e.target.value)
                                }
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                              >
                                {attackEffectTypes.map((type) => (
                                  <option key={type.value} value={type.value}>
                                    {type.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Target</label>
                              <select
                                value={effect.target || ''}
                                onChange={(e) =>
                                  handleUpdateAttackEffect(index, effectIndex, 'target', e.target.value)
                                }
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="">Select target</option>
                                {attackEffectTargets.map((target) => (
                                  <option key={target.value} value={target.value}>
                                    {target.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            {(effect.effectType === 'DISCARD_ENERGY' ||
                              effect.effectType === 'ENERGY_ACCELERATION') && (
                              <>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Amount</label>
                                  <input
                                    type="text"
                                    value={effect.amount || ''}
                                    onChange={(e) => {
                                      const value = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10) || '';
                                      handleUpdateAttackEffect(index, effectIndex, 'amount', value);
                                    }}
                                    placeholder="Number or 'all'"
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">
                                    Energy Type (optional)
                                  </label>
                                  <select
                                    value={effect.energyType || ''}
                                    onChange={(e) =>
                                      handleUpdateAttackEffect(
                                        index,
                                        effectIndex,
                                        'energyType',
                                        e.target.value || undefined
                                      )
                                    }
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                  >
                                    <option value="">Any</option>
                                    {energyTypes.map((type) => (
                                      <option key={type} value={type}>
                                        {type}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </>
                            )}
                            {effect.effectType === 'STATUS_CONDITION' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Status Condition
                                </label>
                                <select
                                  value={effect.statusCondition || ''}
                                  onChange={(e) =>
                                    handleUpdateAttackEffect(index, effectIndex, 'statusCondition', e.target.value)
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                  <option value="">Select condition</option>
                                  {statusConditions.map((condition) => (
                                    <option key={condition.value} value={condition.value}>
                                      {condition.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                            {effect.effectType === 'HEAL' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Heal Amount
                                </label>
                                <input
                                  type="number"
                                  value={effect.amount || ''}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value, 10) || undefined;
                                    handleUpdateAttackEffect(index, effectIndex, 'amount', value);
                                  }}
                                  placeholder="Amount to heal"
                                  min="0"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {effect.effectType === 'RECOIL_DAMAGE' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Recoil Damage Amount
                                </label>
                                <input
                                  type="number"
                                  value={effect.amount || ''}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value, 10) || undefined;
                                    handleUpdateAttackEffect(index, effectIndex, 'amount', value);
                                  }}
                                  placeholder="Self-inflicted damage amount"
                                  min="0"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {effect.effectType === 'DAMAGE_MODIFIER' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Damage Modifier
                                </label>
                                <input
                                  type="text"
                                  value={typeof effect.value === 'string' ? effect.value : ''}
                                  onChange={(e) =>
                                    handleUpdateAttackEffect(index, effectIndex, 'value', e.target.value)
                                  }
                                  placeholder="e.g., +20, -10, ×2"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {effect.effectType === 'PREVENT_DAMAGE' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Prevent Amount (optional)
                                </label>
                                <input
                                  type="number"
                                  value={effect.amount || ''}
                                  onChange={(e) => {
                                    const value = e.target.value ? parseInt(e.target.value, 10) : undefined;
                                    handleUpdateAttackEffect(index, effectIndex, 'amount', value);
                                  }}
                                  placeholder="Amount to prevent (leave empty for all)"
                                  min="0"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Ability */}
        <section className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">Ability</h2>
              <button
                type="button"
                onClick={() => setSectionInfoModal('ability')}
                className="text-blue-600 hover:text-blue-800 focus:outline-none"
                title="Information about abilities"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <button
              type="button"
              onClick={handleToggleAbility}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              {ability ? 'Remove Ability' : 'Add Ability'}
            </button>
          </div>

          {ability && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ability Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={ability.name}
                  onChange={(e) => setAbility({ ...ability, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                {errors['ability-name'] && (
                  <p className="mt-1 text-sm text-red-600">{errors['ability-name']}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ability Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={ability.text}
                  onChange={(e) => setAbility({ ...ability, text: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                {errors['ability-text'] && (
                  <p className="mt-1 text-sm text-red-600">{errors['ability-text']}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Activation Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={ability.activationType}
                  onChange={(e) => setAbility({ ...ability, activationType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="PASSIVE">Passive</option>
                  <option value="TRIGGERED">Triggered</option>
                  <option value="ACTIVATED">Activated</option>
                </select>
                {errors['ability-activationType'] && (
                  <p className="mt-1 text-sm text-red-600">{errors['ability-activationType']}</p>
                )}
              </div>

              {/* Ability Effects */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <label className="block text-sm font-medium text-gray-700">Ability Effects</label>
                    <button
                      type="button"
                      onClick={() => setShowEffectInfo(true)}
                      className="text-blue-600 hover:text-blue-800"
                      title="View effect explanations"
                      aria-label="View effect explanations"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAbilityEffect}
                    className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    + Add Effect
                  </button>
                </div>
                {ability.effects && ability.effects.length > 0 && (
                  <div className="space-y-3 mt-2">
                    {ability.effects.map((effect, effectIndex) => {
                      const abilityEffect = effect;
                      return (
                        <div key={effectIndex} className="p-3 border border-gray-200 rounded-md bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">Effect {effectIndex + 1}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAbilityEffect(effectIndex)}
                              className="text-red-600 hover:text-red-800 text-sm"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Effect Type</label>
                              <select
                                value={abilityEffect.effectType || ''}
                                onChange={(e) =>
                                  handleUpdateAbilityEffect(effectIndex, 'effectType', e.target.value as AbilityEffectType)
                                }
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                              >
                                {abilityEffectTypes.map((type) => (
                                  <option key={type.value} value={type.value}>
                                    {type.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            {/* Target field - not shown for MOVE_DAMAGE_COUNTER (uses sourceTarget/destinationTarget instead) */}
                            {abilityEffect.effectType !== AbilityEffectType.MOVE_DAMAGE_COUNTER && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Target</label>
                                <select
                                  value={abilityEffect.target || ''}
                                  onChange={(e) =>
                                    handleUpdateAbilityEffect(effectIndex, 'target', e.target.value as AbilityTarget)
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                  {abilityTargets.map((target) => (
                                    <option key={target.value} value={target.value}>
                                      {target.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                            {(abilityEffect.effectType === AbilityEffectType.ENERGY_ACCELERATION ||
                              abilityEffect.effectType === AbilityEffectType.SEARCH_DECK ||
                              abilityEffect.effectType === AbilityEffectType.RETRIEVE_FROM_DISCARD) && (
                              <>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Source</label>
                                  <select
                                    value={abilityEffect.source || ''}
                                    onChange={(e) =>
                                      handleUpdateAbilityEffect(
                                        effectIndex,
                                        'source',
                                        e.target.value ? (e.target.value as AbilitySource) : undefined
                                      )
                                    }
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                  >
                                    <option value="">Select source</option>
                                    {abilitySources.map((source) => (
                                      <option key={source.value} value={source.value}>
                                        {source.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                {(abilityEffect.effectType === AbilityEffectType.ENERGY_ACCELERATION) && (
                                  <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Amount</label>
                                    <input
                                      type="text"
                                      value={abilityEffect.count || abilityEffect.amount || ''}
                                      onChange={(e) => {
                                        const value = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10) || undefined;
                                        handleUpdateAbilityEffect(effectIndex, 'count', value);
                                      }}
                                      placeholder="Number or 'all'"
                                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    />
                                  </div>
                                )}
                              </>
                            )}
                            {(abilityEffect.effectType === AbilityEffectType.HEAL ||
                              abilityEffect.effectType === AbilityEffectType.REDUCE_DAMAGE) && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Amount</label>
                                <input
                                  type="number"
                                  value={abilityEffect.amount || ''}
                                  onChange={(e) =>
                                    handleUpdateAbilityEffect(
                                      effectIndex,
                                      'amount',
                                      parseInt(e.target.value, 10) || undefined
                                    )
                                  }
                                  placeholder="Amount value"
                                  min="0"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {abilityEffect.effectType === AbilityEffectType.DRAW_CARDS && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Number of Cards</label>
                                <input
                                  type="number"
                                  value={abilityEffect.count || abilityEffect.amount || ''}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value, 10) || undefined;
                                    handleUpdateAbilityEffect(effectIndex, 'count', value);
                                  }}
                                  placeholder="Number of cards to draw"
                                  min="1"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {abilityEffect.effectType === AbilityEffectType.BOOST_ATTACK && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Attack Boost</label>
                                <input
                                  type="number"
                                  value={typeof abilityEffect.modifier === 'number' ? abilityEffect.modifier : ''}
                                  onChange={(e) =>
                                    handleUpdateAbilityEffect(
                                      effectIndex,
                                      'modifier',
                                      parseInt(e.target.value, 10) || undefined
                                    )
                                  }
                                  placeholder="Attack boost amount"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {abilityEffect.effectType === AbilityEffectType.BOOST_HP && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">HP Boost</label>
                                <input
                                  type="number"
                                  value={typeof abilityEffect.modifier === 'number' ? abilityEffect.modifier : ''}
                                  onChange={(e) =>
                                    handleUpdateAbilityEffect(
                                      effectIndex,
                                      'modifier',
                                      parseInt(e.target.value, 10) || undefined
                                    )
                                  }
                                  placeholder="HP boost amount"
                                  min="0"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {abilityEffect.effectType === AbilityEffectType.PREVENT_DAMAGE && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Prevent Amount (optional)</label>
                                <input
                                  type="number"
                                  value={abilityEffect.amount || ''}
                                  onChange={(e) => {
                                    const value = e.target.value ? parseInt(e.target.value, 10) : undefined;
                                    handleUpdateAbilityEffect(effectIndex, 'amount', value);
                                  }}
                                  placeholder="Amount to prevent (leave empty for all)"
                                  min="0"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {abilityEffect.effectType === AbilityEffectType.STATUS_CONDITION && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Status Condition
                                </label>
                                <select
                                  value={abilityEffect.statusCondition || ''}
                                  onChange={(e) =>
                                    handleUpdateAbilityEffect(effectIndex, 'statusCondition', e.target.value)
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                  <option value="">Select condition</option>
                                  {statusConditions.map((condition) => (
                                    <option key={condition.value} value={condition.value}>
                                      {condition.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                            {(abilityEffect.effectType === AbilityEffectType.SEARCH_DECK ||
                              abilityEffect.effectType === AbilityEffectType.RETRIEVE_FROM_DISCARD) && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Count</label>
                                <input
                                  type="text"
                                  value={abilityEffect.count || ''}
                                  onChange={(e) => {
                                    const value = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10) || '';
                                    handleUpdateAbilityEffect(effectIndex, 'count', value);
                                  }}
                                  placeholder="Number or 'all'"
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}
                            {abilityEffect.effectType === AbilityEffectType.MOVE_DAMAGE_COUNTER && (
                              <>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Source Target (where to take damage from)</label>
                                  <select
                                    value={abilityEffect.sourceTarget || ''}
                                    onChange={(e) =>
                                      handleUpdateAbilityEffect(effectIndex, 'sourceTarget', e.target.value as AbilityTarget)
                                    }
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                  >
                                    <option value="">Select source target</option>
                                    {abilityTargets.map((target) => (
                                      <option key={target.value} value={target.value}>
                                        {target.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Destination Target (where to add damage to)</label>
                                  <select
                                    value={abilityEffect.destinationTarget || ''}
                                    onChange={(e) =>
                                      handleUpdateAbilityEffect(effectIndex, 'destinationTarget', e.target.value as AbilityTarget)
                                    }
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                  >
                                    <option value="">Select destination target</option>
                                    {abilityTargets.map((target) => (
                                      <option key={target.value} value={target.value}>
                                        {target.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Amount (damage counters, 1 = 10 HP)</label>
                                  <input
                                    type="number"
                                    value={abilityEffect.amount || ''}
                                    onChange={(e) =>
                                      handleUpdateAbilityEffect(
                                        effectIndex,
                                        'amount',
                                        parseInt(e.target.value, 10) || undefined
                                      )
                                    }
                                    placeholder="Number of damage counters"
                                    min="1"
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                  />
                                </div>
                                <div>
                                  <label className="flex items-center text-xs font-medium text-gray-600 mb-1">
                                    <input
                                      type="checkbox"
                                      checked={abilityEffect.preventKnockout !== false}
                                      onChange={(e) =>
                                        handleUpdateAbilityEffect(effectIndex, 'preventKnockout', e.target.checked)
                                      }
                                      className="mr-2"
                                    />
                                    Prevent Knockout (prevent KO'ing source Pokémon)
                                  </label>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Weakness & Resistance */}
        <section className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-semibold">Weakness & Resistance</h2>
            <button
              type="button"
              onClick={() => setSectionInfoModal('weakness-resistance')}
              className="text-blue-600 hover:text-blue-800 focus:outline-none"
              title="Information about weakness and resistance"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Weakness */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Weakness</label>
                <button
                  type="button"
                  onClick={handleToggleWeakness}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {weakness ? 'Remove' : 'Add'}
                </button>
              </div>
              {weakness && (
                <div className="space-y-2">
                  <select
                    value={weakness.type}
                    onChange={(e) => setWeakness({ ...weakness, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {pokemonTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={weakness.modifier}
                    onChange={(e) => setWeakness({ ...weakness, modifier: e.target.value })}
                    placeholder="×2, +20"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors['weakness-type'] && (
                    <p className="text-sm text-red-600">{errors['weakness-type']}</p>
                  )}
                </div>
              )}
            </div>

            {/* Resistance */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Resistance</label>
                <button
                  type="button"
                  onClick={handleToggleResistance}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {resistance ? 'Remove' : 'Add'}
                </button>
              </div>
              {resistance && (
                <div className="space-y-2">
                  <select
                    value={resistance.type}
                    onChange={(e) => setResistance({ ...resistance, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {pokemonTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={resistance.modifier}
                    onChange={(e) => setResistance({ ...resistance, modifier: e.target.value })}
                    placeholder="-20, -30"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors['resistance-type'] && (
                    <p className="text-sm text-red-600">{errors['resistance-type']}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Evolution */}
        <section className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">Evolution</h2>
              <button
                type="button"
                onClick={() => setSectionInfoModal('evolution')}
                className="text-blue-600 hover:text-blue-800 focus:outline-none"
                title="Information about evolution"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            {stage === EvolutionStage.BASIC && (
              <button
                type="button"
                onClick={handleToggleEvolution}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                {evolvesFrom ? 'Remove Evolution' : 'Add Evolution'}
              </button>
            )}
            {stage !== EvolutionStage.BASIC && (
              <span className="text-sm text-gray-500">Required for non-Basic Pokemon</span>
            )}
          </div>

          {(evolvesFrom || stage !== EvolutionStage.BASIC) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Evolves From Name
                  {stage !== EvolutionStage.BASIC && <span className="text-red-500 ml-1">*</span>}
                </label>
                <input
                  type="text"
                  value={evolvesFrom?.name || ''}
                  onChange={(e) => setEvolvesFrom({ ...(evolvesFrom || { name: '', pokemonNumber: '' }), name: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors['evolvesFrom-name'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors['evolvesFrom-name'] && (
                  <p className="mt-1 text-sm text-red-600">{errors['evolvesFrom-name']}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Evolves From Number
                  {stage !== EvolutionStage.BASIC && <span className="text-red-500 ml-1">*</span>}
                </label>
                <input
                  type="text"
                  value={evolvesFrom?.pokemonNumber || ''}
                  onChange={(e) => setEvolvesFrom({ ...(evolvesFrom || { name: '', pokemonNumber: '' }), pokemonNumber: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors['evolvesFrom-pokemonNumber'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors['evolvesFrom-pokemonNumber'] && (
                  <p className="mt-1 text-sm text-red-600">{errors['evolvesFrom-pokemonNumber']}</p>
                )}
              </div>
            </div>
          )}
          {errors['evolvesFrom'] && (
            <p className="mt-2 text-sm text-red-600">{errors['evolvesFrom']}</p>
          )}
        </section>

        {/* Error Display */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-800">{submitError}</p>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={createCard.isPending}
            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createCard.isPending ? 'Creating...' : 'Create Card'}
          </button>
        </div>
      </form>

      {/* Effect Info Modal */}
      {showEffectInfo && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setShowEffectInfo(false)}
            />

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Effect Types Explained</h3>
                  <button
                    type="button"
                    onClick={() => setShowEffectInfo(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2">Attack Effects</h4>
                      <div className="space-y-2">
                        {attackEffectTypes.map((type) => (
                          <div key={type.value} className="border-l-4 border-blue-500 pl-3 py-1">
                            <p className="font-medium text-sm text-gray-700">{type.label}</p>
                            <p className="text-xs text-gray-600 mt-1">
                              {effectExplanations[type.value] || 'No description available.'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-gray-800 mb-2">Ability Effects</h4>
                      <div className="space-y-2">
                        {abilityEffectTypes.map((type) => (
                          <div key={type.value} className="border-l-4 border-green-500 pl-3 py-1">
                            <p className="font-medium text-sm text-gray-700">{type.label}</p>
                            <p className="text-xs text-gray-600 mt-1">
                              {effectExplanations[type.value] || 'No description available.'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => setShowEffectInfo(false)}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CardEditor;

