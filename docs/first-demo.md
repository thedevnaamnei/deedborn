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
| Ashford | A safe town map with the Guild Hall, Outfitter Brenn, and the North Gate. Town NPCs provide places to introduce future quests. |
| North Road | A field map with the local enemy level range and individual encounter pins. Each pin represents a separate creature. The player can return to Ashford or select an encounter to start a battle. |
| Battle | The full-width stage follows the [approved battle reference](deedborn-battle-reference.png). Click or tap a skill card to select it. Double-click or double-tap that card to act. The Battle Log opens a turn-by-turn parchment journal. |
| Inventory | Select an item in the Weapons, Armor, or Materials section of the satchel to see its stats and available actions. Equip gear from either map and upgrade an equipped weapon at the Ashford forge. Open Inventory directly from a victory’s loot. |
| Skill Tree | Drag and zoom an inked atlas of 24 interconnected nodes around one common origin. Select a node to read its effect, then invest a point if the path is connected. |

Exit leaves the browser game session through its menus. Browsers generally restrict scripts from closing tabs the player opened. [MDN on `Window.close()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/close)

## Maps, encounters, and leveling

- **Ashford is safe.** Its map presents NPCs and services. Combat opens when the player chooses a monster encounter on a field map.
- **Enemy ranges belong to maps.** The North Road has eleven distinct level 1 Roadside Goblins and one level 1 Moss Troll boss. Each awards **1 XP** and **1 Iron Scrap**. A victory removes the corresponding encounter marker for that save. Leaving or losing a fight leaves the encounter available. A player can earn level 2 through goblin encounters alone.
- **XP requirements grow by 40% per level.** Use `round(10 × 1.4^(level − 1))` for the XP needed from the current level to the next. The first five requirements are **10, 14, 20, 27, and 38 XP**. The first level-up takes ten starter victories. The demo awards XP by enemy level using `floor(1.38^(enemy level − 1))`. Future enemy profiles can tune the reward curve against the cost curve and encounter difficulty.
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

The demo gives the player a leather jerkin that adds armor and a padded coat that adds maximum health. The Moss Troll drops a **Mosswood Club** into the Weapons satchel. It can be equipped between encounters and upgraded at the Ashford forge with Iron Scrap. The wider equipment loop can introduce weapon and armor crafting and additional upgrade tiers.

## Browser saves

Use **one IndexedDB slot**. A versioned snapshot holds the avatar and name, XP, level, allocations, inventory, equipment, upgrades, materials, cleared encounter IDs, and location. An encounter victory saves its clear marker, item and material drops, and XP together. A refresh during combat restores the field checkpoint. **Save and Exit** waits for the write to finish, and replacing an occupied slot requires confirmation. Saves from the repeatable-encounter demo keep their previous progress and start with the new encounter markers available. [MDN on IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

## Demo acceptance

1. Name a character, hear Elowen use that name, then arrive in safe Ashford. Reopen the guild dialogue or visit the outfitter from the town map.
2. Pan and zoom the tree, select and invest from the origin, and open the satchel to verify a stat change. Equip a staff or tome and see the mana cost in battle.
3. Walk through the North Gate. Single-click to select a move and double-click to confirm it. Read the journal and confirm the won encounter disappears. Reach level 2 on the tenth distinct victory.
4. Defeat the boss once, open the dropped club from the victory screen, equip it, and upgrade it in town. Save and reload to verify the item and the cleared marker persist.

## Battle art

See the [visual direction](visual-direction.md) for the current stage treatment, new town and field art, and asset prompts.

The first demo used [this ruined arch backdrop](../assets/ruined-arch.png) and [the moss troll standee](../assets/moss-troll.png), created with the built-in image generator using the approved battle mockup as a reference. The revised demo uses the troll on a rebuilt stage and combines painted body cutouts with drawn appearance layers for custom avatars.

<details>
<summary>Art prompts</summary>

- **Ruined arch.** Game environment plate for Deedborn. Use the supplied battle mockup as visual reference for the painted paper layers and scenery. Render only a wide landscape of ruined medieval stone arches, muted blue-green rolling hills, deep-green trees, and an open sandy clearing. Match the original's boldly simplified paper layers, matte visible paper fibers, soft dense shadow between paper layers, restrained midtones. Put the arch on the far left, atmospheric mountains right, and keep the bottom 40% an empty even warm taupe ground for overlaying fighters later. Full-bleed 3:2 composition usable for both cropped widescreen and mobile. No characters, no props on foreground, no UI, no icons, no letters, no text, no borders. Polished high-quality hand-cut craft storybook game background.
- **Moss troll.** A single isolated full-body pose of the moss troll with its wooden club from the supplied Deedborn battle mockup, facing left toward the player as a 2D game sprite. Clean genuinely transparent background alpha. Preserve the memorable heavy tan stone-like body and green moss hair, blunt nose, mossy brown club held raised in the arm on viewer left, simple disheveled brown clothing, bared cartoon teeth, dark umber outlines, thick irregular angular cream paper edge. Match the matte hand-painted paper cutout art, full body, head and both feet, fit the silhouette near the bounds of the canvas with a tiny transparent margin. No backdrop, no floor, no ground shadow, no other characters, no warning marks, no text or UI.

</details>
