# Ancient Temple and patron progression

The first full release caps characters at **level 99** and concludes its road campaign at the Last Causeway. The Ancient Temple and its quest debut in the post-release expansion, which finishes the main story and opens progression through **level 250**. [Level-99 campaign plan](main-story.md)

## Main story finale

| Milestone | What happens |
| --- | --- |
| **Level 99** | XP gain stops at the launch cap. Once the expansion is available, a level-99 character who has finished the launch chapters receives a letter from Elowen. The final main quest sends them to the Ancient Temple. The player fights several enemies on the way and earns zero XP from those encounters. |
| **Level 100** | Defeating the Temple Guardian advances the player directly from level 99 to 100 as a story milestone. The guardian awards zero XP. Spending on the original skill tree closes, and existing allocations continue to apply. Inside the temple, the player meets the six gods and chooses a patron. XP gain remains paused during this choice. |
| **Level 101** | Confirming a patron advances the player directly from level 100 to 101, grants that god’s permanent blessing, and unlocks that god’s skill tree. This completes the main story. The new maps and towns open, XP gain resumes, and the player can progress to level 250. |

### The road to the temple

1. **The Witness Mark.** Elowen’s letter asks the player to bring the restored road charter to the Guild Hall. Elowen has found a rubbing of the same mark at an old sanctuary and gives the player the route. The player can reread the letter in the journal and follow the destination from there.
2. **The Temple Approach.** Fight through three authored encounters at the approach, the stair, and the outer court. The fights test sustained damage, reading enemy intent, and using healing or mana between encounters. Place a checkpoint before the Guardian. Health and mana follow the usual recovery rules. Each cleared story fight is saved once, and XP remains paused across every source in the world.
3. **The Temple Guardian.** Present the charter at the outer court. The Guardian asks what deeds make the player worthy to enter, and the scene recalls the caravan rescue, the repaired relay, and the open crossing. The fight alternates a telegraphed heavy attack and a protective stance that opens a recovery window. Any weapon family can finish it with the regular combat controls. The victory saves level 100 and opens the inner hall. The Guardian’s challenge verifies the bearer of the charter; it does not select a patron.
4. **Before the Six.** Meet all six gods at their shrines, hear their accounts of the original road oath, and preview each blessing and patron tree. The original tree shows existing allocations and is closed to spending. The player can leave the choice screen and return to the saved inner-hall checkpoint.
5. **The Final Oath.** Confirm a permanent choice after reviewing the blessing. The chosen god witnesses the renewed charter. Save the blessing, the patron tree, level 101, the expansion access, and the completed main quest together. The epilogue shows the people met along the roads reopening crossings. A route to the first expansion town opens, and local quests take over from there.

### Patron proposals

The God of the Sun, God of Blacksmiths, and God of Nature anchor the roster. The other three identities and all blessing effects below are proposed for balance testing. Every patron supports a classless character and is available regardless of weapon or original tree path.

| Patron | Permanent blessing draft | Tree emphasis |
| --- | --- | --- |
| God of the Sun | Once per battle, falling below half HP while alive restores 12% of maximum HP. | Healing, recovery thresholds, and retaliation after surviving a heavy hit. |
| God of Blacksmiths | Gain 2 additional Attack Power per equipped weapon upgrade rank and 1 additional Armor per equipped armor upgrade rank. | Equipment upgrades, defenses from gear, and matching weapon and armor bonuses. |
| God of Nature | The first damage-over-time effect the player applies in a battle lasts one extra turn. | Damage over time, sustained pressure, and recovery during longer battles. |
| God of Roads | The player’s first direct damaging action each battle deals 12% extra damage. | Opening moves, critical strikes, and follow-ups after a strong first turn. |
| God of the Moon | The first mana-costing action each battle costs 30% less mana. Round the new cost down with a minimum of one. | Mana efficiency, casting, and spending mana to amplify other actions. |
| God of Stone | The first enemy attack that would remove HP each battle deals 20% less damage after armor. | Guard, armor, high health, and standing through telegraphed attacks. |

## Patron skill trees

Each god has a separate tree. The character spends expansion points in their chosen patron’s tree. Size each patron tree at **three available nodes per spendable point** across the expansion. The launch tree continues to use its four-nodes-per-point rule. [Launch skill tree design](skill-tree.md)

The planning baseline is one patron point when the choice grants level 101 and one more at each level through 250. That gives the character **150 patron points** and each of the six trees **450 unlockable nodes**. Level 100 is the temple choice stage, with the original tree locked and the new tree available for preview. The first-point rule is proposed for approval alongside the blessings.

## Expansion handoff and verification

- Resume XP from zero at level 101 and raise the cap to 250. Tune expansion rewards against the time to level on field, dungeon, and mixed routes. If the 40% threshold continues, cumulative XP and level thresholds exceed JavaScript’s safe-integer range around these levels. Plan exact integer XP arithmetic and decimal-string save values for the expansion, with existing saves carried forward on load.
- Save the temple approach, guardian victory, and patron choice at separate checkpoints. A defeat or reload during the approach leaves earned clears intact. A reload after the Guardian returns the player to the level-100 choice. A repeated confirmation or reload after choosing keeps exactly one blessing, one patron tree, and one level-101 transition.
- Verify a capped launch save receives the letter only once the expansion is installed and the launch chapters are complete. Check zero XP during the journey and the Guardian fight, the original tree lock at level 100, and XP gain only after confirming the patron at level 101.
- Test every patron against a comparable set of battles and equipment builds. Check their triggers, confirm the choice screen explains permanence, and verify expansion towns and maps open after the final oath. Confirm saved characters can advance to level 250 and retain both their original allocations and their chosen patron tree.
