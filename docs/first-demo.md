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
    Town <-->|Visit Brenn| Outfitter[Equipment and skills]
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
| North Road | A field map marked with the local enemy level range, encounter levels, and XP rewards. The player can return to Ashford or select a creature to start a battle. |
| Battle | The full-width stage, heavy cardstock silhouettes, torn-paper HUD and skill strip, and inset attack warnings follow the [approved battle reference](deedborn-battle-reference.png). |

Exit leaves the browser game session through its menus. Browsers generally restrict scripts from closing tabs the player opened. [MDN on `Window.close()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/close)

## Maps, encounters, and leveling

- **Ashford is safe.** Its map presents NPCs and services. Combat opens when the player chooses a monster encounter on a field map.
- **Enemy ranges belong to maps.** A range communicates how strong the local monsters are. Players can choose where to travel. The North Road currently has a fixed range of level 1, with a quick Roadside Goblin fight and a longer Moss Troll fight. Both award **1 XP** and **1 Iron Scrap** on victory. Encounters can be repeated in the demo.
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

The demo gives the player a leather jerkin that adds armor and a padded coat that adds maximum health. The outfitter shows each item’s own modifiers. The forge spends Iron Scrap for a one-time upgrade to the equipped weapon. The wider equipment loop can introduce hunting drops, recipes for crafting weapons and armor, and additional upgrade tiers.

## Browser saves

Use **one IndexedDB slot**. A versioned snapshot holds the avatar and name, XP, level, allocations, equipped weapon and armor, upgrades, materials, and location. The demo writes a checkpoint on entering the Guild Hall, reaching a new map, changing equipment or skills, and claiming an encounter reward. A refresh during combat restores the field checkpoint. **Save and Exit** waits for the write to finish, and replacing an occupied slot requires confirmation. The previous demo’s format migrates into Ashford with its character, equipment, and level retained. [MDN on IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

## Demo acceptance

1. Name a character, hear Elowen use that name, then arrive in safe Ashford. Reopen the guild dialogue or visit the outfitter from the town map.
2. Equip any of the six weapon families and either armor. Check that the gear’s modifiers and each always-on stat node affect the character sheet. Cast with a staff or tome and see the mana cost in battle.
3. Walk through the North Gate. Select a level 1 encounter and earn 1 XP. Reach level 2 on the tenth starter victory and see the new 14 XP threshold and skill point.
4. Upgrade a weapon, save and exit, and load the same character, location, gear, allocation, and materials. Confirm that creating a new character requires replacement confirmation.

## Battle art

See the [visual direction](visual-direction.md) for the current stage treatment, new town and field art, and asset prompts.

The first demo used [this ruined arch backdrop](../assets/ruined-arch.png) and [the moss troll standee](../assets/moss-troll.png), created with the built-in image generator using the approved battle mockup as a reference. The revised demo uses the troll on a rebuilt stage and combines painted body cutouts with drawn appearance layers for custom avatars.

<details>
<summary>Art prompts</summary>

- **Ruined arch.** Game environment plate for Deedborn. Use the supplied battle mockup as visual reference for the painted paper layers and scenery. Render only a wide landscape of ruined medieval stone arches, muted blue-green rolling hills, deep-green trees, and an open sandy clearing. Match the original's boldly simplified paper layers, matte visible paper fibers, soft dense shadow between paper layers, restrained midtones. Put the arch on the far left, atmospheric mountains right, and keep the bottom 40% an empty even warm taupe ground for overlaying fighters later. Full-bleed 3:2 composition usable for both cropped widescreen and mobile. No characters, no props on foreground, no UI, no icons, no letters, no text, no borders. Polished high-quality hand-cut craft storybook game background.
- **Moss troll.** A single isolated full-body pose of the moss troll with its wooden club from the supplied Deedborn battle mockup, facing left toward the player as a 2D game sprite. Clean genuinely transparent background alpha. Preserve the memorable heavy tan stone-like body and green moss hair, blunt nose, mossy brown club held raised in the arm on viewer left, simple disheveled brown clothing, bared cartoon teeth, dark umber outlines, thick irregular angular cream paper edge. Match the matte hand-painted paper cutout art, full body, head and both feet, fit the silhouette near the bounds of the canvas with a tiny transparent margin. No backdrop, no floor, no ground shadow, no other characters, no warning marks, no text or UI.

</details>
