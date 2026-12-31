# Deedborn playable demo

The browser demo starts with a named character in Ashford and continues through a connected region with encounters and gear through level 30. This document records the gameplay rules for this region and future maps.

## Screen flow

```mermaid
flowchart TD
    Title[Title screen] -->|Enter| AppLoad[App startup]
    AppLoad --> Menu[Main menu]
    Menu -->|New Game| Creator[Character creator]
    Menu -->|Load Game| GameLoad[Game loading]
    Menu -->|Exit| Title
    Creator -->|Name and create character| GameLoad
    Creator -->|Back| Menu
    GameLoad -->|New character| Guild[Guildmaster dialogue]
    GameLoad -->|Existing checkpoint| Guild
    GameLoad -->|Existing checkpoint| Town[Safe town map]
    GameLoad -->|Existing checkpoint| Field[Field or dungeon map]
    Guild -->|Finish greeting| Town
    Town <-->|Talk to Elowen| Guild
    Town <-->|Visit the outfitter| Outfitter[Inventory and upgrades]
    Town <-->|Buy and sell items| Store[General Store]
    Town <-->|Inspect and invest| Atlas[Skill tree atlas]
    Town <-->|Travel through the North Gate| Field
    Field -->|Choose an encounter| Battle[Turn-based battle]
    Battle -->|Save reward and return| Field
```

| Screen | Layout and behavior |
| --- | --- |
| Title and main menu | A title sheet over the painted world leads through app startup to **New Game**, **Load Game**, and **Exit**. Startup opens the browser database. The menu shows the saved character’s name, level, and checkpoint. |
| Character creator | A required character name, male and female body presets, ten faces, ten hairstyles, skin and hair colors, and a live paper standee. Use selectable thumbnails on desktop and touch. |
| Game loading | Load scene art and restore or initialize a session. A new character arrives at the Guild Hall. A loaded character resumes at their saved checkpoint. |
| Guild Hall | Guildmaster Elowen welcomes the character by name in a short visual-novel conversation. Portraits stand on a painted hall backdrop, with dialogue on a parchment strip. Returning later lets the player talk to Elowen again. |
| Ashford | A safe town map with the Guild Hall, the outfitter, the general store, and the North Gate. Health and mana recover faster here. Town NPCs provide places to introduce future quests. |
| North Road | A starter field marked **Recommended Lv. 1–3**. The level on each enemy portrait identifies that encounter’s tier, and the label gives its XP reward. Select a portrait to start the battle. The level 5 Moss Troll from Briarwood appears as a wanderer. |
| Battle | The full-width stage follows the [approved battle reference](deedborn-battle-reference.png). Click or tap a skill card to select it. Double-click or double-tap that card to act. The Battle Log opens a turn-by-turn parchment journal. |
| Inventory | Select an item in the Weapons, Armor, Potions, or Materials section of the satchel. Drink recovery potions between fights, equip gear from either map, and upgrade weapons and armor at town outfitters. |
| General Store | Buy potions, gear, and materials from rotating stock. Sell unwanted items for coins. Show the current stock, carried quantity, price, and time until the next shipment. |
| Skill Tree | Drag and zoom an inked atlas with 120 unlockable nodes and a free common origin. Select a node to read its effect, then invest a point if the path is connected. |

Exit leaves the browser game session through its menus. Browsers generally restrict scripts from closing tabs the player opened. [MDN on `Window.close()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/close)

New Game and Load Game request fullscreen from the player's selection. On touch-first mobile devices the game then requests a landscape orientation lock. Play stays available when the browser declines either request. Save and Exit leaves fullscreen after saving succeeds. Returning from character creation or canceling the replacement dialog also restores the windowed menu.

## Maps, encounters, and leveling

| Map | Recommended levels | Dungeon boss |
| --- | --- | --- |
| Ashford | Safe town | |
| North Road | 1–3 | |
| Briarwood | 4–6 | |
| Stonecut Pass | 7–9 | |
| Old Quarry | 8–11 | Quarry Colossus, level 13 |
| Greyhaven | Safe town | |
| Blackfen | 10–13 | |
| Sunken Crypt | 12–16 | Crypt Keeper, level 18 |
| Cinder Heights | 14–20 | |
| Ember Vault | 17–20 | Furnace Guardian, level 22 |
| Whitepine Reach | 21–24 | |
| Rimegate | Safe town | |
| Glacier Step | 25–27 | |
| Storm Crown | 28–30 | |
| Hollow Spire | 25–30 | Hollow Castellan, level 32 |

The main route runs from Ashford through North Road, Briarwood, and Stonecut Pass to Greyhaven, then through Blackfen, Cinder Heights, and Whitepine Reach to Rimegate. Glacier Step and Storm Crown continue beyond Rimegate. Old Quarry branches from Stonecut Pass, Sunken Crypt from Blackfen, Ember Vault from Cinder Heights, and Hollow Spire from Glacier Step. Routes work in both directions. Town NPCs provide places to introduce future quests.

- **Recommended range.** Use the lowest and highest regular encounter levels. A player can travel through an area at any level. Above the upper end of the range, the map shows no monsters, including wanderers and dungeon bosses.
- **Field encounters.** Maps can hold multiple placements of the same enemy type. A standout field encounter is an ordinary enemy from a higher-level area with its usual stats and loot rules. North Road has ten level 1 goblins, two level 2 goblins, two level 3 goblins, and a level 5 Moss Troll from Briarwood. Victories clear encounters for the visit. Leaving and re-entering repopulates the field while the player is in range.
- **Dungeons.** Each has one true boss, the highest-level enemy on the map. Bosses award extra XP and coins, guaranteed gear, extra materials, and chance-based bonus loot. Regular dungeon encounters also yield upgrade materials and can drop gear.
- **Dungeon reset.** Leaving a partly or fully cleared dungeon starts an 18-minute reset timer. Returning sooner restores only uncleared encounters. Leaving again starts a new period away. After 18 minutes away, the entire dungeon repopulates on entry if the player is in range. The timer and cleared encounters survive saving and reloading. Returning from combat or opening another screen counts as the same visit.
- **XP.** Each level requires 40% more XP before rounding. Use `round(10 × 1.4^(level − 1))` for the threshold. The first five thresholds are 10, 14, 20, 27, and 38. Ten level 1 victories at 1 XP each earn level 2. Regular XP is the greater of the enemy level and `floor(1.38^(enemy level − 1))`. The new region’s regular encounters earn an additional 18%, and regular dungeon encounters apply the existing 28% bonus. Dungeon bosses award three times the base regular XP for their level.
- **Classless allocation.** Start at level 1 with one point and earn one per level through the initial cap of 99. Offer at least four unlockable nodes per point at the highest level supported by the content. The level-30 demo has 120 unlockable nodes plus the free origin. Active moves, conditional passives, and always-on stat nodes cost one point each. The full game targets at least 400 unlockable nodes. [Skill tree design](skill-tree.md)

## Equipment and character stats

Health, mana, attack power, armor, critical chance, and critical damage come from level-adjusted base stats, equipped weapons and armor, item upgrades, and allocated stat nodes. Each level after level 1 adds 2 base HP. Every two levels after level 1 add 1 base mana and 1 attack power, and every five add 1 armor. Conditional passives apply when their combat trigger is met. The starting weapon families are sword and shield, axe, spear, bow, staff, and sorcerer’s tome. Clubs and mauls can drop from Moss Trolls. A staff or tome supplies a mana-powered cast, and sword and shield allows learned shield moves.

| Quality | Max rank | Material for this rank |
| --- | ---: | --- |
| Normal | +1 | 1 Iron Scrap |
| Uncommon (green) | +2 | 2 Briar Resin |
| Rare (blue) | +3 | 2 Quarry Slate |
| Mythical | +4 | 2 Crypt Silver |
| Legendary | +5 | 2 Ember Glass |
| Unique | +6 | 2 Vault Core |

Upgrade owned gear one rank at a time at either town outfitter. Each weapon rank adds 2 Attack Power, and each armor rank adds 1 Armor. The three dungeons introduce Quarry Slate, Crypt Silver, and Vault Core. Cinder Heights supplies Ember Glass. Later dungeons can supply earlier materials after the player outlevels their original maps.

Victory loot goes straight to the satchel. Selecting a drop in the results opens it in Inventory. Each repeat gear drop adds an unupgraded spare copy of that item to the satchel. Mosswood Club, Ironbark Coat, and Knotwood Maul can drop from any Moss Troll at 38%, 18%, and 8% respectively. The Quarry Colossus guarantees Slate Cleaver, the Crypt Keeper guarantees Cryptbound Tome, and the Furnace Guardian guarantees Furnace Oath. Whitepine Reach, Glacier Step, and Storm Crown can drop Legendary gear. The Hollow Castellan guarantees Oath of the Spire and has a 30% chance to drop Mantle of the Castellan.

## Recovery, potions, and coins

Health and mana carry between encounters. Outside combat, recover 1 HP per 20 seconds and 1 mana per 16 seconds on fields and in dungeons. Safe towns recover 1 HP per 5 seconds and 1 mana per 4 seconds. Settle elapsed recovery at the departure location and cap current resources at the new maximum when equipment changes. On defeat, return to the last visited town with 1 HP and remaining mana.

| Grade | HP restored | Mana restored | Price per potion | Source |
| --- | ---: | ---: | ---: | --- |
| Diluted | 8 | 4 | 2 coins | Ashford |
| Low | 12 | 6 | 3 coins | Ashford or Greyhaven |
| Mid | 18 | 9 | 5 coins | All towns |
| High | 28 | 14 | 8 coins | Greyhaven or Rimegate |
| Superior | 44 | 22 | 13 coins | Rimegate |
| Perfect | Full | Full | | Dungeon bosses |

A dungeon boss has a 0.5% chance to drop Perfect HP and a 0.5% chance to drop Perfect Mana, with at most one Perfect potion per victory. Drink recovery potions from the satchel or use them in battle as a turn. Town stores can stock Ironhide Draught and Battle Draught for 4 coins. They grant 3 armor for three enemy turns or 3 attack power for the next three player turns, respectively. Another dose refreshes the duration.

Start with four coins and one Diluted potion of each type. Monsters pay a small amount of coins by level and encounter settings. Save coins, XP, items, and cleared state together when a player wins.

## General stores

Every town has a general store with Buy and Sell tabs. Each store rotates its selection on half-hour boundaries and restocks the new shipment. The current window uses the browser clock and is stable across visits and reloads. Purchases reduce the town’s available quantity until the next shipment. Essential recovery potions remain in each store’s assortment and replenish with its shipment.

Each store draws from its own catalog based on nearby field levels. The catalog depends on the town, so players can plan purchases around the route they are taking. Each shipment offers two weapons and one piece of armor drawn from its local catalog.

| Town and nearby fields | Weapons and armor | Recovery potions and materials |
| --- | --- | --- |
| Ashford, North Road (1–3) | Starter weapons, Mosswood Club, Leather Jerkin, Padded Coat, and Ironbark Coat | Diluted through Mid, Iron Scrap, and Briar Resin |
| Greyhaven, Stonecut Pass and Blackfen (7–13) | Knotwood Maul, Briar Bow, Fenlight Staff, Quarry Mail, and Fenweave Mantle | Low through High, Iron Scrap, Briar Resin, Quarry Slate, and Crypt Silver |
| Rimegate, Whitepine Reach and Glacier Step (21–27) | Rimeforged Axe, Cinder Pike, Glacier Staff, Whitepine Mail, and Glacier Plate | Mid through Superior, Crypt Silver, Ember Glass, and Vault Cores |

Quantities vary within ranges, with less stock as rarity increases. Each stocked weapon or armor piece comes as a single copy. Diluted recovery potions come in shipments of 10–12 per item, Low in 7–9, Mid in 5–6, High in 3–4, and Superior in 1–2. Materials range from 13–15 Iron Scrap to 1–2 Vault Cores. Perfect potions come from dungeon bosses.

Sell gear, potions, and materials one unit at a time. Gear sales take an unupgraded spare first. Selling the last copy requires unequipping it. Most items sell for half their retail value rounded down, with a minimum of one coin. An upgraded primary gear copy adds two coins per rank to its sale value. A Perfect potion sells for 25 coins.

## Browser saves

Keep one IndexedDB slot. Schema 7 adds spare gear counts, purchases in the current stock window per town, and upgrade ranks for new gear. Schema 6 saves retain their location, allocations, gear, and dungeon progress. Earlier saves retain their items, upgrades, and potion counts when restored to Ashford or North Road.

Save resource changes after each resolved turn. A reload during combat resumes the map with the player’s last committed resources. Selecting the encounter again starts a new fight. **Save and Exit** waits for storage to finish, and replacing an occupied slot requires confirmation.

## Demo acceptance

1. Create and name a character, finish Elowen’s dialogue, buy a potion, and find the North Gate.
2. Win ten level 1 encounters to reach level 2. Confirm a portrait stays gone within a field visit and returns after leaving and re-entering.
3. Inspect the North Road troll as a wanderer with regular enemy rewards. An overleveled character can still cross North Road with all encounters suppressed.
4. In a dungeon, clear a regular encounter and leave. Re-enter before the reset and verify the cleared enemy stays gone. Leave again and re-enter after 18 minutes to verify the full roster returns. Check the same behavior after reloading.
5. Buy a stocked item, reload to verify the remaining stock, and check a fresh shipment after the next half-hour boundary. Sell a duplicate of an equipped item and verify the equipped copy and its upgrade rank are intact.
6. Pan and zoom the atlas, allocate from the origin and across branches, and check the effects in battle or on the character sheet.
7. Follow the route past Cinder Heights to Rimegate. Verify field coverage through level 30, level-appropriate gear and materials, and the Hollow Castellan’s reward. A level-30 player can unlock 30 of the 120 nodes.

## Next milestone

Design forging to create new weapons and armor from materials. The current outfitter upgrades gear the player already owns. Define recipes, unlock requirements, and how forging determines item quality in that milestone.

## Battle art

See the [visual direction](visual-direction.md) for the current stage treatment, new town and field art, and asset prompts.

The first demo used [this ruined arch backdrop](../assets/ruined-arch.png) and [the moss troll standee](../assets/moss-troll.png), created with the built-in image generator using the approved battle mockup as a reference. The revised demo uses the troll on a rebuilt stage and combines painted body cutouts with drawn appearance layers for custom avatars.

<details>
<summary>Art prompts</summary>

- **Ruined arch.** Game environment plate for Deedborn. Use the supplied battle mockup as visual reference for the painted paper layers and scenery. Render only a wide landscape of ruined medieval stone arches, muted blue-green rolling hills, deep-green trees, and an open sandy clearing. Match the original's boldly simplified paper layers, matte visible paper fibers, soft dense shadow between paper layers, restrained midtones. Put the arch on the far left, atmospheric mountains right, and keep the bottom 40% an empty even warm taupe ground for overlaying fighters later. Full-bleed 3:2 composition usable for both cropped widescreen and mobile. No characters, no props on foreground, no UI, no icons, no letters, no text, no borders. Polished high-quality hand-cut craft storybook game background.
- **Moss troll.** A single isolated full-body pose of the moss troll with its wooden club from the supplied Deedborn battle mockup, facing left toward the player as a 2D game sprite. Clean genuinely transparent background alpha. Preserve the memorable heavy tan stone-like body and green moss hair, blunt nose, mossy brown club held raised in the arm on viewer left, simple disheveled brown clothing, bared cartoon teeth, dark umber outlines, thick irregular angular cream paper edge. Match the matte hand-painted paper cutout art, full body, head and both feet, fit the silhouette near the bounds of the canvas with a tiny transparent margin. No backdrop, no floor, no ground shadow, no other characters, no warning marks, no text or UI.

</details>
