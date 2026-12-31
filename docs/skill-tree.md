# Deedborn skill tree

Every character starts at the same point in a shared web of learnable skills. A player can go deep into one discipline or spend points to reach a combination across several. The goal is for two characters with the same active skill to use it differently in battle because of the routes they took through the tree.

Path of Exile is the reference for long-range build planning, paths between specialties, and larger passives that change how a build plays. Deedborn starts everyone at one common node and puts active moves on the same tree as their modifiers. [Grinding Gear Games’ passive tree overview](https://www.pathofexile.com/passive-skill-tree)

## Levels and skill points

The character starts at **level 1** and receives their first skill point at creation. Each level gained grants one more point. The initial level cap is **99**. At the cap, the starting point and the 98 points from leveling give the player **99 points to spend**.

| Character level | Total points awarded | Nodes unlocked if all points are spent |
| --- | ---: | ---: |
| 1 | 1 | 1 |
| 2 | 2 | 2 |
| 50 | 50 | 50 |
| 99 | 99 | 99 |

The full skill tree needs at least **400 unlockable nodes**, each costing one point. At 400 nodes, a capped character can unlock **24.75%** of the tree. The common starting position is free and sits outside the unlockable count. Track active skills, conditional passives, and always-on stat nodes separately when sizing the tree. Give each discipline useful early choices and multiple ways into neighboring disciplines so the point budget supports focused and hybrid builds.

Leveling needs **10 XP at level 1** and **14 XP at level 2**. Calculate each threshold as `round(10 × 1.4^(level − 1))`. The next three costs are 20, 27, and 38 XP. A level cap of 99 means players finish gaining levels when they reach 99. Starter enemies are level 1 and give 1 XP each, so the first level-up takes ten victories. Field maps publish their enemy level ranges, and higher-level monsters have a higher XP reward curve. The [first-demo plan](first-demo.md) describes encounters and leveling in play.

## Allocation and combat

- You can spend a point on a node connected to the starting position or to a node you already own. You can follow a connection in either direction. During testing, let players reassign points freely at camp.
- **Active skills** add new choices to the battle strip. For the prototype, give everyone **Strike** as a basic action so players can spend their first point on a passive and still fight. The 99-point budget covers skills learned from the tree. In the first progression test, let players use every active skill they learn and see how the strip handles growth before deciding whether to limit loadouts.
- **Conditional passives** activate when their conditions are met. **Bridge passives** connect disciplines and reward combining them. **Major passives** can change how you plan a turn, including trade-offs such as giving up early burn damage for stronger later ticks.
- **Always-on stat nodes** permanently raise a base value while allocated. Examples include maximum health, maximum mana, armor, attack power, critical chance, and critical damage. Show the increase on the character sheet as soon as a point is spent. Treat critical chance and critical damage additions as percentage points, so +5 critical chance moves 15% to 20%.
- Put combat conditions in the skill description and report important triggers in the battle log. If a shield counter inflicts Burn, tell the player which passive caused it. If a counter depends on blocking during the preceding enemy phase, show when it is ready.

## First slice of the graph

This draft sketches 12 unlockable nodes from the proposed first chapter. It uses Weapons, Guard, and Fire to test whether cross-branch travel changes how a fight plays. Always-on stat nodes can sit on or branch from these routes as the tree grows, alongside Movement, Remedies, and Hexes. The live demo exposes early Guard and Weapons skills plus six stand-alone stat nodes to test immediate character-sheet changes.

```mermaid
flowchart LR
    Start((Start)) --- Steady[Steady Hands] --- Bash[Shield Bash] --- Keen[Keen Edge]
    Start --- Guard[Guard Training] --- Brace[Brace] --- Stand[Stand Fast]
    Start --- Ember[Ember Lore] --- Kindle[Kindle] --- Banked[Banked Embers]
    Brace --- Drill[Shield Drill] --- Bash
    Brace --- Rivets[Hot Rivets] --- Kindle
    Keen --- Cinder[Cinder Edge] --- Kindle
```

| Node | Draft effect |
| --- | --- |
| Steady Hands | Your first weapon hit each fight deals bonus damage. |
| Shield Bash | Strike with your shield. If you blocked during the preceding enemy phase, the bash also weakens the target’s next attack. |
| Keen Edge | Deal bonus weapon damage to a target you hit with a weapon on your previous turn. |
| Guard Training | Reduce damage from the first unblocked attack with a windup each fight. |
| Brace | Block the next hit before your next turn. |
| Stand Fast | Brace partially blocks a second hit. If it does, your next weapon attack deals reduced damage. |
| Ember Lore | Burn you apply lasts one extra enemy phase. |
| Kindle | Apply Burn to a target. If it is already burning, increase the damage of its remaining ticks. |
| Banked Embers | Your Burn skips its first damage tick and deals more damage on later ticks. |
| Shield Drill | After blocking with Brace, Shield Bash deals bonus damage on your next turn. |
| Hot Rivets | After blocking with Brace, Shield Bash applies Burn on your next turn. |
| Cinder Edge | A weapon hit against a burning enemy refreshes the existing Burn’s duration. |

The first balance test uses the six-point budget of a level 6 character and puts both builds against the same troll.

- **Shield counter** takes Guard Training, Brace, Shield Drill, Shield Bash, Hot Rivets, and Kindle. Read the club windup, block it, and follow with a bash that weakens the troll’s next attack and starts a burn.
- **Sustained burn** takes Ember Lore, Kindle, Banked Embers, Cinder Edge, Keen Edge, and Shield Bash. Apply Burn, then keep it going with weapon hits. Use Kindle again when the fight will last long enough for stronger ticks to pay off.

Both builds learn Shield Bash. One saves it for a block, and the other can use it to maintain Burn. Refreshing an existing Burn extends its remaining duration and keeps its place in the tick sequence. Damage numbers, Burn duration, and encounter pacing are all tuning decisions for the playtest.

## Navigating the tree

Draw the tree like routes inked across a paper atlas. At low zoom, keep major destinations and connections readable. Let players search for terms like `block` and `burn`, inspect a node, and preview the cheapest route from their learned nodes before they spend points. On touch screens, tapping a node opens its description and point cost in a panel. Spending a point is a separate action.
