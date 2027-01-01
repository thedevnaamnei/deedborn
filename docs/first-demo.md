# Deedborn playable demo

The browser demo starts with a named character in Ashford and continues through a connected region with encounters and gear through level 50. This document records the gameplay rules for this region and future maps.

## Running the project locally

Install Node.js 24, run `npm ci`, then start the dev server with `npm run dev`. The game uses React, TypeScript, Vite, and CSS. Run `npm run build` for type checking and a production build. GitHub Actions builds and publishes the `main` branch to [GitHub Pages](https://thedevnaamnei.github.io/deedborn/).

The browser is the first desktop and mobile target. Windows, Linux, and Android launchers are future options. A half-burned travel atlas and recovered field manuals are campaign ideas for later development.

The level-99 release plans an [Install Deedborn option](main-story.md#installable-browser-app) for standalone play from the same GitHub Pages site.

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
    Town <-->|Forge new gear| Blacksmith[Blacksmith]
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
| Blacksmith | Choose a local mold and Forging Materials, inspect the quality and breakage odds, then forge a new piece of equipment. |
| Quests | Speak to a mayor or visit Elowen in the Guild Hall. Pick up hunts, collection jobs, and supply requests at your level or below. An envelope by the map controls opens Elowen’s letter when guild work is available. [Quest rules](quests.md) |
| Character details | Click the name and level in the map controls for XP, health, mana, combat stats, equipment, coins, and unspent skill points. |
| Skill Tree | Drag and zoom an inked atlas with 200 unlockable nodes and a free common origin. Select a node to read its effect, then invest a point if the path is connected. |

Exit leaves the browser game session through its menus. Browsers generally restrict scripts from closing tabs the player opened. [MDN on `Window.close()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/close)

New Game and Load Game request fullscreen from the player's selection. On touch-first mobile devices the game then requests a landscape orientation lock. Play stays available when the browser declines either request. Save and Exit leaves fullscreen after saving succeeds. Returning from character creation or canceling the replacement dialog also restores the windowed menu.

## Maps, encounters, and leveling

| Map | Recommended levels | Dungeon boss |
| --- | --- | --- |
| Ashford | Safe town | |
| North Road | 1–3 | |
| Old Rootcellar | 1–4 | Cellar Knave, level 5 |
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
| Redwater March | 31–35 | |
| Merewatch | Safe town | |
| Copperwood | 36–40 | |
| Old Brassworks | 35–40 | Brass Foreman, level 43 |
| Glasswaste | 41–45 | |
| Sunward | Safe town | |
| High Citadel | 46–50 | |
| Buried Archive | 45–50 | Archive Warden, level 52 |

The main route runs from Ashford through North Road, Briarwood, and Stonecut Pass to Greyhaven, then through Blackfen, Cinder Heights, and Whitepine Reach to Rimegate. Glacier Step and Storm Crown continue beyond Rimegate. Redwater March connects to Merewatch, and Copperwood and Glasswaste lead on to Sunward and High Citadel. Dungeons branch from nearby fields. Routes work in both directions.

- **Recommended range.** Use the lowest and highest regular encounter levels. A player can travel through an area at any level. Above the upper end of the range, the map shows no monsters, including wanderers and dungeon bosses.
- **Field encounters.** Maps can hold multiple placements of the same enemy type. A standout field encounter is an ordinary enemy from a higher-level area with its usual stats and loot rules. North Road has ten level 1 goblins, two level 2 goblins, two level 3 goblins, and a level 5 Moss Troll from Briarwood. Victories clear encounters for the visit. Leaving and re-entering repopulates the field while the player is in range.
- **Regular fight pacing.** Benchmark against a character using on-level Rare gear and basic hits. A starter field monster targets about three hits. The next stretch targets four, level 50 targets about six, and the ordinary-monster target reaches ten at level 99. Critical hits, stronger gear, better forging materials, upgrades, and invested damage nodes can shorten a fight. True bosses have their own fight pacing.
- **Dungeons.** Field encounters remain available for all dungeon levels. Dungeons offer higher XP, forging materials, and gear, and they give all enemies including bosses 30% more HP than a field creature of the same type and level, rounded to a whole point. Each dungeon has one true boss, the highest-level enemy on the map. Bosses also award extra coins, guaranteed gear, and a chance at special loot.
- **Dungeon reset.** Leaving a partly or fully cleared dungeon starts an 18-minute reset timer. Returning sooner restores only uncleared encounters. Leaving again starts a new period away. After 18 minutes away, the entire dungeon repopulates on entry if the player is in range. The timer and cleared encounters survive saving and reloading. Returning from combat or opening another screen counts as the same visit.
- **XP.** Each level requires 40% more XP before rounding. Use `round(10 × 1.4^(level − 1))` for the threshold. The first five thresholds are 10, 14, 20, 27, and 38. Ten level 1 victories at 1 XP each earn level 2. The base enemy XP formula grows by 38% per level through enemy level 24 and by 30% per level after that, with a floor of one XP per enemy level. Regular encounters from Whitepine Reach onward get an additional 18%, and regular dungeon encounters apply a further 28% bonus. Dungeon bosses award three times the base regular XP for their level.
- **Classless allocation.** Start at level 1 with one point and earn one per level through the initial cap of 99. Offer at least four unlockable nodes per point at the highest level supported by the content. The level-50 demo has 200 unlockable nodes plus the free origin. Active moves, conditional passives, and always-on stat nodes cost one point each. The full game targets at least 400 unlockable nodes. [Skill tree design](skill-tree.md)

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

Upgrade owned gear one rank at a time at a town outfitter. Each weapon rank adds 2 Attack Power, and each armor rank adds 1 Armor. Dungeon routes supply Quarry Slate, Crypt Silver, and Vault Cores. Cinder Heights supplies Ember Glass. Later dungeons can supply earlier materials after the player outlevels their original maps.

Victory loot goes straight to the satchel. Selecting a drop in the results opens it in Inventory. Each repeat gear drop adds an unupgraded spare copy of that item to the satchel. Mosswood Club, Ironbark Coat, and Knotwood Maul can drop from any Moss Troll at 38%, 18%, and 8% respectively. The Quarry Colossus guarantees Slate Cleaver, the Crypt Keeper guarantees Cryptbound Tome, and the Furnace Guardian guarantees Furnace Oath. Whitepine Reach, Glacier Step, and Storm Crown can drop Legendary gear. The Hollow Castellan guarantees Oath of the Spire and has a 30% chance to drop Mantle of the Castellan.

## Recovery, potions, and coins

Health and mana carry between encounters. Outside combat, recover 1 HP per 20 seconds and 1 mana per 16 seconds on fields and in dungeons. Safe towns recover 1 HP per 5 seconds and 1 mana per 4 seconds. Settle elapsed recovery at the departure location and cap current resources at the new maximum when equipment changes. On defeat, return to the last visited town with 1 HP and remaining mana.

| Grade | HP restored | Mana restored | Price per potion | Source |
| --- | ---: | ---: | ---: | --- |
| Diluted | 8 | 4 | 2 coins | Ashford |
| Low | 12 | 6 | 3 coins | Ashford or Greyhaven |
| Mid | 18 | 9 | 5 coins | All towns |
| High | 28 | 14 | 8 coins | Greyhaven and later towns |
| Superior | 44 | 22 | 13 coins | Rimegate and later towns |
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
| Merewatch, Redwater March and Copperwood (31–40) | Redwater Spear, Copperwood Axe, Merewood Staff, Merewatch Mail, and Foundry Plate | Mid through Superior, Quarry Slate, Crypt Silver, and Vault Cores |
| Sunward, Glasswaste and High Citadel (41–50) | Sunward Folio, Citadel Watch Bow, Glasswaste Lance, Sunward Coat, and Sunward Lamellar | Mid through Superior, Crypt Silver, Ember Glass, and Vault Cores |

Quantities vary within ranges, with less stock as rarity increases. Each stocked weapon or armor piece comes as a single copy. Diluted recovery potions come in shipments of 10–12 per item, Low in 7–9, Mid in 5–6, High in 3–4, and Superior in 1–2. Materials range from 13–15 Iron Scrap to 1–2 Vault Cores. Perfect potions come from dungeon bosses.

Sell gear, potions, and materials one unit at a time. Gear sales take an unupgraded spare first. Selling the last copy requires unequipping it. Most items sell for half their retail value rounded down, with a minimum of one coin. An upgraded primary gear copy adds two coins per rank to its sale value. A Perfect potion sells for 25 coins.

## Forging

At a town blacksmith, select a local mold, two compatible Forging Materials, and optionally one Special Forging Material. The mold fixes the item family and item level. The gear requires that level to equip. Metal, wood, and fiber contribute different stats, and their Common, Uncommon, and Rare grades change the quality odds shown before forging.

Every attempt consumes the selected materials. A successful attempt creates an individual item with its own grade, stat bonuses, and upgrade rank. The optional special material guarantees its listed stat on success. Each successful forge can produce any quality from Normal through Unique. Two Common inputs in Ashford give 10% breakage, 28% Normal, 22% Uncommon, 20% Rare, 12% Mythical, 7% Legendary, and 1% Unique. Two Rare inputs there raise Unique to 4% and improve the higher-quality odds overall. Other towns adjust the success chances proportionally to their breakage rate.

| Blacksmith | Mold levels | Breakage |
| --- | --- | ---: |
| Brenn, Ashford | 1–5 | 10% |
| Orla, Greyhaven | 8–13 | 13.33% |
| Hollis, Rimegate | 21–27 | 16.66% |
| Cadan, Merewatch | 32–40 | 20% |
| Iona, Sunward | 42–50 | 23.33% |

Future towns can step through 26.66% and 30%, with a hard cap of 30%. Normal-material rarity affects the quality roll and leaves the town’s breakage rate fixed. Dungeon monsters supply regular Forging Materials, starting in Old Rootcellar. True dungeon bosses and the higher-level field wanderers can drop Special Forging Materials at 35% and 15% respectively. Surplus materials and unequipped forged pieces can be sold in town.

## Browser saves

Keep one IndexedDB slot. Schema 10 saves which guild letters the player has read. Schema 9 saves carry over their active and completed quests, and unread mail is calculated from currently available guild assignments. Schema 8 saves start with an empty quest journal. Older saves retain the progress that their schema recorded.

Save resource changes after each resolved turn. A reload during combat resumes the map with the player’s last committed resources. Selecting the encounter again starts a new fight. **Save and Exit** waits for storage to finish, and replacing an occupied slot requires confirmation.

## Demo acceptance

1. Create and name a character, finish Elowen’s dialogue, buy a potion, and find the North Gate.
2. Win ten level 1 encounters to reach level 2. Confirm a portrait stays gone within a field visit and returns after leaving and re-entering.
3. Inspect the North Road troll as a wanderer with regular enemy rewards. An overleveled character can still cross North Road with all encounters suppressed.
4. In a dungeon, clear a regular encounter and leave. Re-enter before the reset and verify the cleared enemy stays gone. Leave again and re-enter after 18 minutes to verify the full roster returns. Check the same behavior after reloading.
5. Buy a stocked item, reload to verify the remaining stock, and check a fresh shipment after the next half-hour boundary. Sell a duplicate of an equipped item and verify the equipped copy and its upgrade rank are intact.
6. Pan and zoom the atlas, allocate from the origin and across branches, and check the effects in battle or on the character sheet.
7. Clear a few Old Rootcellar encounters, then forge with their materials in Ashford. Check odds, success, breakage, and the special stat, and reload to verify the result.
8. Follow the route past Storm Crown to Merewatch and Sunward. Verify field coverage through level 50, the Buried Archive reward, and 50 available allocations out of 200 nodes at level 50.
9. Confirm only level-appropriate quests appear. At level 3, accept Mira’s two goblin quests and Elowen’s First Patrol, then confirm relevant fights update all matching objectives. Complete a supply request and check that the item cost, quest progress, and gear-free rewards are saved together. Accept it again and confirm another set of supplies is required. Confirm the character badge opens the character sheet.

## Post-release roadmap

The first full release adds the launch campaign, late-game maps and gear, and progression through level 99. The Ancient Temple and its final main quest arrive in the post-release expansion. The Temple Guardian grants level 100, and choosing one of six gods grants level 101, a permanent blessing, and a patron skill tree. The choice completes the main story, opens new maps and towns, and resumes XP progression through level 250. [Level-99 storyline and release plan](main-story.md) · [Post-release expansion plan](post-release-expansion.md)

## Battle art

See the [visual direction](visual-direction.md) for the current stage treatment, new town and field art, and asset prompts.

The first demo used [this ruined arch backdrop](../assets/ruined-arch.png) and [the moss troll standee](../assets/moss-troll.png), created with the built-in image generator using the approved battle mockup as a reference. The revised demo uses the troll on a rebuilt stage and combines painted body cutouts with drawn appearance layers for custom avatars.

<details>
<summary>Art prompts</summary>

- **Ruined arch.** Game environment plate for Deedborn. Use the supplied battle mockup as visual reference for the painted paper layers and scenery. Render only a wide landscape of ruined medieval stone arches, muted blue-green rolling hills, deep-green trees, and an open sandy clearing. Match the original's boldly simplified paper layers, matte visible paper fibers, soft dense shadow between paper layers, restrained midtones. Put the arch on the far left, atmospheric mountains right, and keep the bottom 40% an empty even warm taupe ground for overlaying fighters later. Full-bleed 3:2 composition usable for both cropped widescreen and mobile. No characters, no props on foreground, no UI, no icons, no letters, no text, no borders. Polished high-quality hand-cut craft storybook game background.
- **Moss troll.** A single isolated full-body pose of the moss troll with its wooden club from the supplied Deedborn battle mockup, facing left toward the player as a 2D game sprite. Clean genuinely transparent background alpha. Preserve the memorable heavy tan stone-like body and green moss hair, blunt nose, mossy brown club held raised in the arm on viewer left, simple disheveled brown clothing, bared cartoon teeth, dark umber outlines, thick irregular angular cream paper edge. Match the matte hand-painted paper cutout art, full body, head and both feet, fit the silhouette near the bounds of the canvas with a tiny transparent margin. No backdrop, no floor, no ground shadow, no other characters, no warning marks, no text or UI.

</details>
