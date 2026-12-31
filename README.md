# Deedborn

Deedborn is a browser-first, turn-based 2D medieval fantasy RPG. Text tells the story and records what happened in combat. Painted paper standees bring each fight to life. Every character starts on the same skill tree and grows through the skills they learn.

[Play the browser demo](https://thedevnaamnei.github.io/deedborn/) · [Demo plan](docs/first-demo.md) · [Visual direction](docs/visual-direction.md)

## Battle reference

![Deedborn battle mockup showing a paper hero facing a troll and goblin at a ruined arch, with a searchable skill strip and the Brace tooltip](docs/deedborn-battle-reference.png)

This is the visual reference for the game. The hero stands on the left, with the troll and goblin on the right. A painted arch and layered hills frame the fight. The troll's raised club and red warning marks telegraph its next attack. Health sits at the top corners, the turn indicator sits in the middle, and the skill strip leaves the fighters' silhouettes visible.

## Combat and skill selection

1. Read the enemy's intent and click or tap a skill card to select it.
2. Double-click or double-tap the same card to use the move. With a keyboard, activate the selected card with Enter or Space.
3. Resolve the player’s move and enemy response, then show the latest result under the skill strip. The Battle Log opens a parchment journal grouped by turn.

The skill picker is a single horizontal scroller of compact, hand-cut cards. Each card shows a painted icon and short name. Search sits beside the strip and stays in place as the cards scroll. A partly visible card and a slim scrollbar signal that more skills are available. The early game starts with a few choices. The late-game interface should handle about **50–60 skills**, with **56** shown in the mockup.

Hovering or focusing a skill highlights it in place and shows a description just above the strip. Touch players can inspect a skill before committing their turn. The reference shows **Brace** with the description “Block the next hit this turn.” Other examples are **Strike**, **Shield Bash**, **Kindle**, **Mend**, **Trip**, and **Hex**.

## Classless progression

Characters start at **level 1** with **one skill point**. Each level through the initial cap of **99** grants one point, for **99 points total**. Each point unlocks an active skill, conditional passive, or always-on stat node in a shared tree with at least **400 unlockable nodes**. A fully spent build at level 99 can unlock just under a quarter of a 400-node tree.

Everyone starts at the same point. In the demo, drag or zoom the atlas to explore 24 connected nodes, select a node to inspect it, and invest in a node linked to the origin or an allocated node. The wider tree connects weapons, guard, movement, remedies, hexes, and fire. [Read the skill tree design](docs/skill-tree.md).

## Art, animation, and customization

- Paint characters and monsters with simple cartoon shapes, flat colors, and strong silhouettes. Give them thick cream cardstock borders, uneven scissor-cut edges, and occasional tiny frays.
- Stage the 2D cutouts upright on a painted backdrop. Layer scenery and add contact shadows beneath the standees to give the scene depth. Carry the same cut-paper edges and texture into UI panels and skill icons.
- Give each skill **at most four distinct animation frames**. Standees can slide, pivot, flip, or swap to another angle. For Shield Bash, the hero raises the shield, lunges, lands with a jagged paper spark as the troll tips back, then settles into their starting pose. A brief hold can emphasize the impact.
- Build the hero from interchangeable appearance parts. Target **at least 15 variations each for hair, face, and legs**.

## Story and campaign ideas

After naming their character, the player meets the guildmaster in Ashford in a visual-novel-style conversation. Ashford is a safe town with NPCs. The North Road is recommended for levels 1–3, based on its regular enemies. Its Moss Troll boss is level 5. Select an enemy portrait to open the turn-based encounter.

The wider campaign can use a half-burned atlas to choose roads. Recovered field manuals, notes, and torn pages can teach techniques. A battle record shows when a move or passive mattered.

Level 1 requires **10 XP**, level 2 requires **14 XP**, and the requirement grows by **40% per level** before rounding to whole XP. Ten level 1 victories earn the first level-up. Stronger enemies pay more XP. Equipment adds its own stats to the character’s base values. The six weapon families are sword and shield, axe, spear, bow, staff, and sorcerer’s tome.

*The Road to Ashford* is a candidate first chapter. The draft scope is one fork in the road, three enemy types, and a boss with a readable heavy attack. The chapter prototype could test 24 nodes from the full tree, including six active abilities, with free reassignment at camp during testing. The earlier three-slot loadout is an idea to test alongside a skill picker designed for dozens of choices.

## Browser build

The browser is the first release target across desktop and mobile. Windows, Linux, and Android launchers can follow later. Mac and iOS players can use the browser version.

The proposed stack is **React, TypeScript, Vite, and CSS**. Use HTML and CSS for the layered battle stage and React for the skill strip, skill tree, customization, and other screens. Keep turn rules in plain TypeScript so they can be tested on their own. Each action produces the next battle state and the events the stage and log should show.

The playable demo follows character creation, the guild introduction, Ashford, and the North Road. Players can open Inventory and the Skill Tree from either map. The North Road has fourteen goblin encounters and one Moss Troll boss per visit. A win clears an encounter until the player leaves the field and travels back. Health and mana carry between fights and recover faster in safe settlements. Earn coins in battle and spend them on recovery potions and temporary combat buffs. [Read the demo plan](docs/first-demo.md).

To run the demo locally, use Node.js 24 and run `npm ci`, then `npm run dev`. GitHub Actions builds and publishes `main` to [GitHub Pages](https://thedevnaamnei.github.io/deedborn/).
