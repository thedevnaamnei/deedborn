# Deedborn skill tree

Every character starts at the same point in a shared web of learnable skills. A player can go deep into one discipline or spend points to reach a combination across several. The goal is for two characters with the same active skill to use it differently in battle because of the routes they took through the tree.

Path of Exile is the reference for long-range build planning, paths between specialties, and larger passives that change how a build plays. Deedborn starts everyone at one common node and puts active moves on the same tree as their modifiers. [Grinding Gear Games’ passive tree overview](https://www.pathofexile.com/passive-skill-tree)

## Levels and skill points

The character starts at **level 1** and receives their first skill point at creation. Each level gained grants one more point. The initial level cap is **99**. At the cap, the starting point and the 98 points from leveling give the player **99 points to spend**.

| Character level | Total points awarded | Nodes unlocked if all points are spent |
| --- | ---: | ---: |
| 1 | 1 | 1 |
| 2 | 2 | 2 |
| 20 | 20 | 20 |
| 30 | 30 | 30 |
| 50 | 50 | 50 |
| 99 | 99 | 99 |

Provide **at least four unlockable nodes per point** a player earns at the highest level supported by the content release. Content through level 20 calls for 80 nodes, level 30 calls for 120, and level 50 calls for 200. The full skill tree still targets at least **400 unlockable nodes** for the initial level cap of 99. At 400 nodes, a capped character can unlock **24.75%** of the tree. Each unlock costs one point. The free origin sits outside the count. Give each discipline useful early choices and multiple ways into neighboring disciplines so the point budget supports focused and hybrid builds.

Leveling needs **10 XP at level 1** and **14 XP at level 2**. Calculate each threshold as `round(10 × 1.4^(level − 1))`. The next three costs are 20, 27, and 38 XP. At launch, leveling stops at 99. A level 1 enemy gives 1 XP, so ten such victories earn the first level-up. Stronger regular enemies and bosses award more XP. The [demo plan](first-demo.md) describes encounters and leveling in play.

## Post-release progression

The first full release uses the level-99 cap and the four-nodes-per-point rule above. In the expansion, defeating the Temple Guardian advances the player to level 100 and closes spending on the original tree. Choosing a patron advances the player to level 101, unlocks that god’s tree at three nodes per patron point, and opens progression to level 250. [Ancient Temple and patron progression](post-release-expansion.md)

## Allocation and combat

- You can spend a point on a node connected to the starting position or to a node you already own. You can follow a connection in either direction. Free reassignment at camp remains a planned playtest feature.
- **Active skills** add new choices to the battle strip. For the prototype, give everyone **Strike** as a basic action so players can spend their first point on a passive and still fight. The 99-point budget covers skills learned from the tree. In the first progression test, let players use every active skill they learn and see how the strip handles growth before deciding whether to limit loadouts.
- **Conditional passives** activate when their conditions are met. **Bridge passives** connect disciplines and reward combining them. **Major passives** can change how you plan a turn, including trade-offs such as giving up early burn damage for stronger later ticks.
- **Always-on stat nodes** permanently raise a base value while allocated. Examples include maximum health, maximum mana, armor, attack power, critical chance, and critical damage. Show the increase on the character sheet as soon as a point is spent. Treat critical chance and critical damage additions as percentage points, so +5 critical chance moves 15% to 20%.
- Put combat conditions in the skill description and report important triggers in the battle log. If a shield counter inflicts Burn, tell the player which passive caused it. If a counter depends on blocking during the preceding enemy phase, show when it is ready.

## First slice of the graph

The browser demo has 200 unlockable nodes connected to the free origin. Routes lead into Guard, Weapons, Remedies, Fire, and Footwork. Outer branches add stat choices and links between disciplines. The atlas overview fits the whole graph. Zoom in to read every node name, or select a node to inspect it from the overview. The following 12-node design sketch illustrates longer cross-branch ideas for the first chapter.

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

The atlas is a full-screen paper map with visible routes and a common origin. Drag with the mouse or touch to pan. Scroll or use the zoom controls to inspect a cluster. Select a node to read its effect and invest from the note when a connecting node is owned. Green routes connect allocated nodes. A later pass can add search, route previews, and refund tools as the tree grows. [Path of Exile passive tree reference](https://www.pathofexile.com/passive-skill-tree)
