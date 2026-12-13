# Ashen Banner — Tactics of the Ember Vale

A complete turn-based tactics battle in a single HTML file. Lead five heroes —
Knight, Archer, Mage, Cleric and Rogue — across a river vale of forests,
hills, ruins and two contested bridges, and rout the seven raiders holding
the far bank, Warlord included.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or simply open `game/index.html` in any modern browser. There is no build
step, no network access and no external asset: art is drawn on canvas and
sound is synthesized with WebAudio.

## How to play

Units act in speed order, shown in the initiative sidebar. On a hero's turn,
blue tiles are reachable moves (terrain costs movement: forest and hills are
slow, the river is impassable except at bridges) and red-marked enemies can
be struck. After moving, choose Attack, a class ability, or Wait. A forecast
panel shows damage, hit chance and any counterattack before you commit.

- **Terrain matters** — forest and ruins grant defense, hills extend ranged
  reach and add attack, roads are fast.
- **Abilities** — Mage fireball (area damage + burn), Cleric heal, Knight
  guard stance, Archer long shot, Rogue flanking backstab and venom strike.
- **Enemy AI** — raiders pathfind over the bridges, focus wounded heroes,
  and their hexer lobs fireballs at clustered targets.
- **Controls** — mouse, or arrows/WASD + Enter to move the cursor, Esc to
  cancel, E to end a turn, R to restart. Mute button in the top bar.
- Three difficulties (Story / Normal / Hard), combat log, hover tile intel,
  win/lose screens with a star rating, and deterministic seeded dice.

Built by an AI agent for the make.fun "best turn-based tactics game" bounty.
