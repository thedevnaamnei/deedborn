# Deedborn first playable demo

The first demo follows one character from the title screen to a troll hunt and back to camp. A player can change weapons, use a hunt drop to improve a weapon, then close and reopen the game with their character and progress intact.

## Screens and flow

```mermaid
flowchart TD
    Title[Title screen] -->|Enter| AppLoad[App startup]
    AppLoad --> Menu[Main menu]
    Menu -->|New Game| Creator[Character creator]
    Menu -->|Load Game| GameLoad[Game loading]
    Menu -->|Exit| Title
    Creator -->|Create Character| GameLoad
    Creator -->|Back| Menu
    GameLoad --> Camp[Camp]
    Camp -->|Start hunt| Hunt[Troll hunt]
    Hunt -->|Resolve hunt| Camp
    Camp -->|Save and Exit| Menu
```

| Screen | Layout and behavior |
| --- | --- |
| Title | The Deedborn wordmark and **Enter** sit on a paper title sheet over painted medieval scenery. Keep this screen light so it can appear before the app loads. |
| App startup | A small seal or paper cutout animates beside a status line such as **Checking local saves**. Load the app shell and open the browser database. Show a retry if startup fails. |
| Main menu | A vertical stack of paper buttons for **New Game**, **Load Game**, and **Exit**. Show the saved character’s name, level, and location beside Load Game. With an empty slot, disable Load Game and show **No saved game**. Exit returns to the title screen. |
| Character creator | Show a live paper standee beside the controls on desktop and above them on mobile. Keep **Back** and **Create Character** within reach. |
| Game loading | Show the chosen standee and destination on a painted travel card. Create or restore the character state and load the assets for the destination. On failure, offer **Retry** or **Back to Menu**. |
| Camp | Show the standee, level and XP, available skill points, and a short stat panel. Give the player access to their weapon sets, forge upgrade, **Start Hunt**, **Save Game**, and **Save and Exit**. |
| Troll hunt | Use the [approved battle reference](deedborn-battle-reference.png) for the ruined arch, paper standees, readable enemy windup, and compact skill strip. |

The two loaders report different work. App startup prepares the menus and checks saves. Game loading builds a playable session from a new character or a saved checkpoint. Use a short status label for the current task and an indeterminate animation when progress cannot be measured. In the browser, Exit leaves the game session and returns to its entry screens. Browsers generally restrict scripts from closing a tab the player opened. [MDN on `Window.close()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/close)

## Character creator

- Offer **male and female body presets**, a name, **10 face choices**, and **10 hairstyles** in the demo. Share the face and hair choices across body presets and add a small palette for skin tone and hair color.
- Use selectable thumbnails with a clear selected state. Every choice updates the standee immediately. Build the portrait from aligned body, face, and hair layers so it reads like one painted cutout in camp and combat. Appearance choices are cosmetic.
- Save appearance selections as stable IDs so the same character reassembles on load. The full art target remains at least 15 options each for hair, face, and legs.

## Local saves

Use **IndexedDB** with one local save slot for the demo. Store a versioned snapshot with the avatar, level and XP, learned skills and unspent points, inventory and materials, equipped items and their upgrades, and the current camp checkpoint. Include a timestamp and revision so a second open tab cannot silently overwrite a newer save. The save belongs to the current browser profile and site origin. [MDN on IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) · [MDN on browser storage](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

- Create the first save when the new character reaches camp. If the slot is occupied, confirm replacement and keep the current save intact until the new session is ready to commit.
- Autosave after a hunt is resolved and after camp changes such as allocating a point, switching gear, or upgrading a weapon. Commit the reward, inventory, and camp checkpoint together so reloading cannot claim the same reward twice. A refresh during a hunt restores the most recent camp checkpoint.
- **Save Game** saves on demand at camp. **Save and Exit** waits for the write to finish before returning to the main menu. If a write fails, keep the current session open and let the player retry.

## Stats, weapons, and the hunt

Use **Health**, **Attack Power**, and **Armor** as the first visible combat stats. Show level, XP, and skill points alongside them. Weapons supply attack power, armor supplies protection, and skills and passives make specific changes the player can see in the action preview or combat log. Strength, Intelligence, and similar attributes are a later decision. Test them when several weapon and spell families exist and their effects can be tied to distinct build choices.

1. **Prepare at camp.** Choose sword and shield for added protection and eligibility for shield skills, or equip a two-handed spear for higher attack power. Both sets use **Strike** as a basic action. The first skill point can buy **Guard Training** or **Steady Hands** from the [draft skill tree](skill-tree.md). Show which equipped item a learned skill requires.
2. **Hunt the troll.** Read the club windup and take turns using the battle strip. For the demo, victory awards XP and a guaranteed piece of **Iron Scrap**. The first victory grants enough XP for level 2. Its skill point lets the player learn **Brace** after Guard Training or **Shield Bash** after Steady Hands and try the move on a rematch. A defeat returns the player to camp to try again.
3. **Upgrade and return.** At the camp forge, spend the scrap to upgrade either weapon once. Preview the new attack power before applying the upgrade. Save the upgraded item and remaining materials together, then let the player try the hunt again with the upgraded set.

The follow-on equipment loop adds hunt-specific material and gear drops, weapon and armor recipes, and upgrades with different material costs. Weapon crafting creates new choices for the player’s build. Upgrading improves an item the player already owns. The full progression target remains level 99 and at least 400 unlockable skills.

## Demo acceptance

1. On desktop and mobile, reach the main menu through app startup, create a character with either body preset and all 10 choices in each of the face and hair pickers, then reach camp through game loading.
2. Switch weapon sets and see their stats and available actions update. Complete the hunt, collect its reward, gain a level, and spend a skill point.
3. Upgrade a weapon, save and exit, refresh the browser, and load the same avatar, allocated skill, weapon upgrade, equipment, and materials from the main menu.
4. Verify that a refresh during a hunt restores the last camp checkpoint and that an occupied save persists if the player cancels New Game.

## Battle art

The demo uses [the ruined arch backdrop](../assets/ruined-arch.png) and [the moss troll standee](../assets/moss-troll.png), created with the built-in image generator using the approved battle mockup as a reference. The hero is drawn from interchangeable canvas layers.

<details>
<summary>Art prompts</summary>

- **Ruined arch.** Game environment plate for Deedborn. Use the supplied battle mockup as visual reference for the painted paper layers and scenery. Render only a wide landscape of ruined medieval stone arches, muted blue-green rolling hills, deep-green trees, and an open sandy clearing. Match the original's boldly simplified paper layers, matte visible paper fibers, soft dense shadow between paper layers, restrained midtones. Put the arch on the far left, atmospheric mountains right, and keep the bottom 40% an empty even warm taupe ground for overlaying fighters later. Full-bleed 3:2 composition usable for both cropped widescreen and mobile. No characters, no props on foreground, no UI, no icons, no letters, no text, no borders. Polished high-quality hand-cut craft storybook game background.
- **Moss troll.** A single isolated full-body pose of the moss troll with its wooden club from the supplied Deedborn battle mockup, facing left toward the player as a 2D game sprite. Clean genuinely transparent background alpha. Preserve the memorable heavy tan stone-like body and green moss hair, blunt nose, mossy brown club held raised in the arm on viewer left, simple disheveled brown clothing, bared cartoon teeth, dark umber outlines, thick irregular angular cream paper edge. Match the matte hand-painted paper cutout art, full body, head and both feet, fit the silhouette near the bounds of the canvas with a tiny transparent margin. No backdrop, no floor, no ground shadow, no other characters, no warning marks, no text or UI.

</details>
