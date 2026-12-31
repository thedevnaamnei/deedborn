# Deedborn playable demo

The demo follows a named character through Ashford’s Guild Hall, a safe town map, and the North Road. The player can equip weapons and armor at the outfitter, choose an encounter on the road, earn XP and a material drop, and reload their progress from browser storage.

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
    GameLoad -->|Existing checkpoint| Field[North Road field map]
    Guild -->|Finish greeting| Town
    Town <-->|Talk to Elowen| Guild
    Town <-->|Visit Brenn| Outfitter[Inventory and forge]
    Town <-->|Buy potions| Apothecary[Potion vendor]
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
| Ashford | A safe town map with the Guild Hall, Outfitter Brenn, the apothecary, and the North Gate. Health and mana recover faster here. Town NPCs provide places to introduce future quests. |
| North Road | A starter field marked **Recommended Lv. 1–3**. The level on each enemy portrait identifies that encounter’s tier, and the label gives its XP reward. Select a portrait to start the battle. The level 5 boss has its own portrait. |
| Battle | The full-width stage follows the [approved battle reference](deedborn-battle-reference.png). Click or tap a skill card to select it. Double-click or double-tap that card to act. The Battle Log opens a turn-by-turn parchment journal. |
| Inventory | Select an item in the Weapons, Armor, Potions, or Materials section of the satchel. Drink recovery potions between fights, equip gear from either map, and upgrade weapons at the Ashford forge. |
| Apothecary | Buy recovery or buff potions with coins. Show the amount carried, price, and effect before buying. |
| Skill Tree | Drag and zoom an inked atlas of 24 interconnected nodes around one common origin. Select a node to read its effect, then invest a point if the path is connected. |

Exit leaves the browser game session through its menus. Browsers generally restrict scripts from closing tabs the player opened. [MDN on `Window.close()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/close)

## Maps, encounters, and leveling

- **Ashford is safe.** Its map presents NPCs and services. Combat opens when the player chooses a monster encounter on a field map.
- **Field recommendations describe regular enemies.** Use the lowest and highest regular encounter levels for the map’s recommendation. Give each encounter a stable ID, enemy type, level, and map position. A field with a boss has one boss encounter above the regular range, with its own reward table. Players can enter the field at any character level.
- **North Road tiers.** The map holds ten level 1 goblins, two level 2 goblins, two level 3 goblins, and one level 5 Moss Troll. Regular goblins award 1, 2, or 3 XP according to their level. The Moss Troll awards **5 XP**. Every victory also awards one Iron Scrap and clears that encounter for the current field visit. An unfinished fight can be retried.
- **Field visits.** Leaving a field and travelling back repopulates its regular enemies and its single boss. Returning from combat, opening game screens, or reloading the field checkpoint resumes the current visit. Defeated portraits stay cleared until the next visit.
- **XP requirements grow by 40% per level.** Use `round(10 × 1.4^(level − 1))` for the XP needed from the current level to the next. The first five requirements are **10, 14, 20, 27, and 38 XP**. Ten level 1 victories complete the first threshold. Regular enemy XP is the greater of its level and `floor(1.38^(enemy level − 1))`. A boss can set its own XP reward.
- **One point per level.** The player receives a point at character creation and another for each level earned, through the initial cap of 99. Points can unlock an active skill, a conditional passive, or an always-on stat node. [Full skill tree design](skill-tree.md)

## Equipment and character stats

The character sheet totals **base stats + weapon modifiers + armor modifiers + always-on stat nodes**. A weapon upgrade adds to that item’s attack power. Conditional passives change outcomes when their trigger is met. For example, Guard Training reduces the first unblocked heavy hit of a fight. Health, mana, attack power, armor, critical chance, and critical damage are displayed in town.

| Weapon family | Demo behavior |
| --- | --- |
| Sword and shield | Supplies protection and allows shield skills. |
| Axe | Heavy basic hits and a higher critical damage modifier. |
| Spear | The largest base attack bonus among the starting weapons. |
| Bow | A higher critical chance modifier. |
| Staff | Supplies mana and casts Ember Bolt. |
| Sorcerer’s tome | Supplies more mana and casts Runic Burst at a higher mana cost. |

The demo gives the player a leather jerkin that adds armor and a padded coat that adds maximum health. The Moss Troll guarantees a **Mosswood Club** and makes one bonus roll per victory. The **Knotwood Maul** has a **10%** chance, the **Ironbark Coat** has a **30%** chance, and the other **60%** yields the guaranteed loot alone. From the victory screen, select gear to open it in Inventory. A repeat drop of owned gear is marked **Already owned** and opens the existing item. The club and maul can be equipped between encounters and upgraded at the Ashford forge. The coat adds 6 max health and 1 armor. The wider equipment loop can introduce weapon and armor crafting and additional upgrade tiers.

## Recovery, potions, and coins

Current health and mana belong to the character and carry between encounters. Apply passive recovery outside combat according to the character’s location. Combat uses turns for recovery skills and consumables. On defeat, the demo returns the character to a safe settlement with 1 HP and the mana they had left. Settle elapsed recovery at the departure location before changing to the new location’s rate.

| Location | Demo health recovery | Demo mana recovery |
| --- | --- | --- |
| Field | 1 HP per 20 seconds | 1 mana per 16 seconds |
| Safe settlement | 1 HP per 5 seconds | 1 mana per 4 seconds |

Recovery potion grades trade price for a larger amount restored. Drink one from the satchel outside battle or use its card during combat. A potion used in combat takes the player’s turn. Buff potions apply for a set number of turns in the current fight. A second dose of the same buff refreshes its duration.

| Potion | Demo effect | Ashford price |
| --- | --- | ---: |
| Minor Health Potion | Restore 8 HP | 2 coins |
| Greater Health Potion | Restore 18 HP | 5 coins |
| Minor Mana Potion | Restore 4 mana | 2 coins |
| Greater Mana Potion | Restore 9 mana | 5 coins |
| Ironhide Draught | Gain 3 armor for three enemy turns, starting immediately | 4 coins |
| Battle Draught | Gain 3 attack power for the next three player turns | 4 coins |

Set prices, potion strengths, and vendor stock in data so later areas can reuse the same purchase and consumption rules. The demo starts new players with four coins and one minor potion of each recovery type. North Road goblins award 1, 2, or 3 coins on victory by level. The Moss Troll awards six. Encounters can configure their own bounded coin payouts. Save a victory’s coin payout with its other rewards and cleared marker.

## Browser saves

Use **one IndexedDB slot**. A versioned snapshot holds the avatar and name, XP, level, allocations, inventory, equipment, upgrades, materials, cleared encounter IDs, location, health, mana, potion counts, and coins. Save health, mana, and potion consumption after each resolved turn. A refresh during combat restores the field checkpoint with the character’s last committed resources, and the unfinished encounter restarts when selected. **Save and Exit** waits for the write to finish, and replacing an occupied slot requires confirmation. Earlier saves initialize recovery values and the demo starter supplies on load. [MDN on IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

## Demo acceptance

1. Name a character, hear Elowen use that name, then arrive in safe Ashford. Reopen the guild dialogue or visit the outfitter from the town map.
2. Pan and zoom the tree, select and invest from the origin, and open the satchel to verify a stat change. Equip a staff or tome and see the mana cost in battle.
3. Walk through the North Gate and check the recommended range, regular encounter tiers, and boss level. Verify that a level 1, 2, and 3 fight awards its listed XP. Ten distinct level 1 victories earn level 2.
4. Defeat the boss and verify the 5 XP reward and guaranteed club. Open the dropped gear from the victory screen. Save and reload to verify that the gear and cleared portrait persist for this visit.
5. Return to Ashford and enter the North Road again. Verify that the regular portraits and one boss portrait reappear and the player keeps their XP and loot.
6. Finish a fight with partial HP and mana, then begin another with the saved amounts. Use a potion during combat, see the count decrease, and reload to verify the consumption persists. Check that Ashford recovers faster than the road, and spend fight coins at the apothecary.

## Battle art

See the [visual direction](visual-direction.md) for the current stage treatment, new town and field art, and asset prompts.

The first demo used [this ruined arch backdrop](../assets/ruined-arch.png) and [the moss troll standee](../assets/moss-troll.png), created with the built-in image generator using the approved battle mockup as a reference. The revised demo uses the troll on a rebuilt stage and combines painted body cutouts with drawn appearance layers for custom avatars.

<details>
<summary>Art prompts</summary>

- **Ruined arch.** Game environment plate for Deedborn. Use the supplied battle mockup as visual reference for the painted paper layers and scenery. Render only a wide landscape of ruined medieval stone arches, muted blue-green rolling hills, deep-green trees, and an open sandy clearing. Match the original's boldly simplified paper layers, matte visible paper fibers, soft dense shadow between paper layers, restrained midtones. Put the arch on the far left, atmospheric mountains right, and keep the bottom 40% an empty even warm taupe ground for overlaying fighters later. Full-bleed 3:2 composition usable for both cropped widescreen and mobile. No characters, no props on foreground, no UI, no icons, no letters, no text, no borders. Polished high-quality hand-cut craft storybook game background.
- **Moss troll.** A single isolated full-body pose of the moss troll with its wooden club from the supplied Deedborn battle mockup, facing left toward the player as a 2D game sprite. Clean genuinely transparent background alpha. Preserve the memorable heavy tan stone-like body and green moss hair, blunt nose, mossy brown club held raised in the arm on viewer left, simple disheveled brown clothing, bared cartoon teeth, dark umber outlines, thick irregular angular cream paper edge. Match the matte hand-painted paper cutout art, full body, head and both feet, fit the silhouette near the bounds of the canvas with a tiny transparent margin. No backdrop, no floor, no ground shadow, no other characters, no warning marks, no text or UI.

</details>
