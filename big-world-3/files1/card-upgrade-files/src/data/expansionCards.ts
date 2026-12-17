import type { CardDefinitionV1 } from './cardCatalogue.ts';

/** Expansion batch of 14 cards, two per element. Not yet balance-audited. */
export const expansionCards: CardDefinitionV1[] = [
  {
    "id": "fire-magma-lance",
    "name": "Magma Lance",
    "element": "fire",
    "rarity": "epic",
    "cardType": "attack",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 13,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "burn",
        "stacks": 2
      }
    ],
    "effectText": "Deal 13 Attack damage. Apply 2 Burn.",
    "loreText": "It remembers being a mountain."
  },
  {
    "id": "fire-phoenix-feather",
    "name": "Phoenix Feather",
    "element": "fire",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "heal",
        "target": "self",
        "amount": 4
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 1
      }
    ],
    "effectText": "Heal 4 HP. Draw 1.",
    "loreText": "Still warm after a hundred winters."
  },
  {
    "id": "water-coral-bulwark",
    "name": "Coral Bulwark",
    "element": "water",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 11
      },
      {
        "kind": "heal",
        "target": "self",
        "amount": 2
      }
    ],
    "effectText": "Gain 11 Block. Heal 2 HP.",
    "loreText": "The reef gives ground to no tide."
  },
  {
    "id": "water-abyss-tide",
    "name": "Abyss Tide",
    "element": "water",
    "rarity": "legendary",
    "cardType": "spell",
    "energyCost": 3,
    "effects": [
      {
        "kind": "damage",
        "target": "all_enemies",
        "amount": 11,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "all_enemies",
        "status": "freeze",
        "stacks": 1
      }
    ],
    "effectText": "Deal 11 Spell damage to all enemies. Apply 1 Freeze to all enemies.",
    "loreText": "The deep rises without a sound."
  },
  {
    "id": "nature-fang-vine",
    "name": "Fang Vine",
    "element": "nature",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 2
      }
    ],
    "effectText": "Deal 6 Attack damage. Apply 2 Poison.",
    "loreText": "It bites, then waits."
  },
  {
    "id": "nature-moonlit-grove",
    "name": "Moonlit Grove",
    "element": "nature",
    "rarity": "epic",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "apply_status",
        "target": "self",
        "status": "regeneration",
        "stacks": 3
      },
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 6
      }
    ],
    "effectText": "Gain 3 Regeneration. Gain 6 Block.",
    "loreText": "Rest is a kind of armour."
  },
  {
    "id": "lightning-twin-bolts",
    "name": "Twin Bolts",
    "element": "lightning",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 4,
        "damageType": "attack",
        "hits": 2,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 4 Attack damage 2 times.",
    "loreText": "Thunder only needs to be heard once."
  },
  {
    "id": "lightning-sky-dragon-roar",
    "name": "Sky Dragon Roar",
    "element": "lightning",
    "rarity": "mythic",
    "cardType": "spell",
    "energyCost": 3,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 18,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "gain_energy",
        "target": "self",
        "amount": 1
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 1
      }
    ],
    "effectText": "Deal 18 Spell damage. Gain 1 temporary Energy. Draw 1.",
    "loreText": "The clouds answer to one voice."
  },
  {
    "id": "earth-boulder-toss",
    "name": "Boulder Toss",
    "element": "earth",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 14,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 14 Attack damage.",
    "loreText": "Simple plans rarely miss."
  },
  {
    "id": "earth-crystal-carapace",
    "name": "Crystal Carapace",
    "element": "earth",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 13
      },
      {
        "kind": "apply_status",
        "target": "self",
        "status": "strength",
        "stacks": 1
      }
    ],
    "effectText": "Gain 13 Block. Gain 1 Strength.",
    "loreText": "Pressure made it, pressure cannot break it."
  },
  {
    "id": "light-lantern-vow",
    "name": "Lantern Vow",
    "element": "light",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 5
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 1
      }
    ],
    "effectText": "Gain 5 Block. Draw 1.",
    "loreText": "Someone keeps the road lit."
  },
  {
    "id": "light-solar-lion",
    "name": "Solar Lion",
    "element": "light",
    "rarity": "legendary",
    "cardType": "attack",
    "energyCost": 3,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 20,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "heal",
        "target": "self",
        "amount": 5
      }
    ],
    "effectText": "Deal 20 Attack damage. Heal 5 HP.",
    "loreText": "Its mane is the first hour of day."
  },
  {
    "id": "dark-night-fang",
    "name": "Night Fang",
    "element": "dark",
    "rarity": "rare",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 9,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "vulnerable",
        "stacks": 1
      }
    ],
    "effectText": "Deal 9 Attack damage. Apply 1 Vulnerable.",
    "loreText": "You feel it after it is gone."
  },
  {
    "id": "dark-eclipse-oracle",
    "name": "Eclipse Oracle",
    "element": "dark",
    "rarity": "epic",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "apply_status",
        "target": "all_enemies",
        "status": "weak",
        "stacks": 2
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 2
      }
    ],
    "effectText": "Apply 2 Weak to all enemies. Draw 2.",
    "loreText": "She reads only the unlit stars."
  }
];
