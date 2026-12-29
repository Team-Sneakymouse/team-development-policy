# Paper plugin conventions

Baseline rules for any change to a Team-Sneakymouse Paper plugin, however small. For larger design questions, see [Paper plugin maintainability](./paper-plugin-maintainability.md).

## Main thread

Do disk, database, Pocketbase and HTTP calls in async tasks; return to the main thread only to touch Bukkit state. No blocking calls in event handlers.

## Reload

When adding config fields, caches, tasks or listeners, clear and rebuild them in the reload path. Cancel old scheduled tasks before starting new ones.

## Shared triggers, not local passives

For reactions to where players walk or ride, what they click or break, and per-player timers, subscribe through `SneakyUtils.getTriggers()` rather than adding `PlayerMoveEvent` handlers or loops over every player. Use `SneakyItemsAPI.carries(...)` / `CarriedItemChangeEvent` for carried magic-item state and `SneakyCrimeAPI.fire(...)` for crimes, not inventory scans or crime-spell casts. Features awaiting a proper owning plugin belong in SneakyHoldover. See [shared triggers and passive replacement](./sneakyutils.md#shared-triggers-and-passive-replacement).

## Boss bars / MythicHUD

Reserve yellow boss bars for MythicHUD; other plugins must choose a non-yellow bar color (`BossBar.Color.YELLOW` / Bukkit `BarColor.YELLOW` must not be used for ordinary plugin bars). MythicHUD's resource pack makes the yellow boss bar background transparent regardless of its `boss-bar.color` setting, so yellow cannot provide the expected visible background. Apply this to defaults and configurable bar colors; explain the reserved color and use a non-yellow fallback or reject yellow explicitly. Do not work around it by overriding MythicHUD's pack assets. See [MythicHUD architecture](https://github.com/Team-Sneakymouse/craftengine-resources/blob/main/docs/architecture.md#mythichud).

## Animated visuals

Prefer ModelEngine for anything that needs animation or would benefit from it; proactively suggest useful animation rather than defaulting to static visuals or bespoke display-entity rigs. Keep optional work within agreed scope. See [animation and blueprint ownership](./paper-items.md#animation-prefer-modelengine).

## Block damage and temporary state

Any plugin that causes block damage or makes any temporary change to block state must route it through SneakyUtils' shared `AlteredBlockManager`, obtained via `SneakyUtils.getAlteredBlockManager()`. This includes non-destructive changes, even when the block material stays the same. Do not bypass shared tracking or introduce a separate restoration manager. Tag damage with its cause (`damage`, `explosion`, `fire`) so repair tools can mend it. See [block damage and restoration](./sneakyutils.md#block-damage-and-restoration).

## Build protection

SneakyPlots decides what a player may place, break or use where. A plugin whose players place, remove or use its own things in the world (canvases, furniture, machines) asks SneakyPlots rather than querying regions or plots itself. When the player acts, call `SneakyPlotsApi.attempt(player, action, thing, location)` with a key of your plugin (`<plugin>:<thing>`) and stop when it returns false; it shows the deny feedback itself. To ask ahead (a menu, a preview), call the silent `allows(...)`. Don't fire a test `BlockPlaceEvent` or `BlockBreakEvent` to ask: the event carries whatever block is there (air before a placement, a barrier standing in for your thing), so the rules check `place: air` and can't tell your thing apart from anyone else's. Mark every entity of the thing a player can click with the PDC key `sneakyplots:thing` (a string holding that id), so SneakyPlots checks clicks and damage against the id and not the entity type. Items need no mark: a SneakyItems magic item is `sneakyitems:<name>`. The id is a stable id named in `rules.yml`, and only a grant for that id or `*` allows it, so report which rule entries a new thing needs. SneakyPlots' `README.md` ("For other plugins") documents the API.

## The admins' record

When a change adds or reworks a moment the admins would want to read about later (a unique thing changes hands, a player does something to another player, a character reaches something, in-character speech), report it with SneakyUtils `ChronicleEvent.of("<plugin id>.<what_happened>")…fire()` in the plugin that owns the moment. Type ids are stable ids. Not for anything that repeats many times a minute per player. See [reporting gameplay events](./sneakyutils.md#reporting-gameplay-events).

## Public hooks

MagicSpells spell names, variables and dispatched console commands are an API used by MagicSpells-Data (branch `dev`) and other plugins. Search those callers before renaming or changing arguments.

## Worn models

A model worn on a player outside an equipment slot (backpack, shell, hat over a helmet) is a SneakyCosmetics back or head item, not a plugin-local riding `ItemDisplay` with its own pose/remount/visibility loop. See [SneakyCosmetics](./sneakycosmetics.md).

## Teleports and riders

Teleport a player with a plain `player.teleport(location)` or `teleportAsync(location)`, to another world too. Everything riding them (nameplate, cosmetics, mobs, players) comes along and is back on before `PlayerChangedWorldEvent`; SneakyPatches' [world-change-riders](https://github.com/Team-Sneakymouse/SneakyPatches/blob/main/patches/world-change-riders/README.md) does this on every server. Write no eject, dismount, retry, remount or `TeleportFlag.EntityState` around a teleport. Where a rider must stay behind, or a world change ends the effect, the plugin that put it on takes it off in a `PlayerTeleportEvent` handler (`MONITOR`, `ignoreCancelled`) when the two worlds differ. Respawning after death still drops riders. An entity that changes world gets a new entity id, so read the id when you send a packet. Plain Paper (a local `runServer` without SneakyPatches) and MockBukkit refuse to teleport a player with riders to another world: that is the test setup, not something to work around in the plugin.

## Display-only GUIs

A menu that shows plugin-built icons (not a place players store items) must open a location-free virtual container and must be skipped by SneakyItems' magic-item updater/expiration. See [display-only GUI inventories](./sneakyutils.md#display-only-gui-inventories). Storage UIs that intentionally move real items (vaults, charadmin, bags) stay ordinary inventories.

## Player-facing names

Show character names via SneakyUtils `PlayerUtil.getCharacterName(player)`, not Minecraft account names. The only exceptions are admin/moderation tools and command auto-completion, which may use Minecraft names. See [the shared getter contract](./sneakyutils.md#player-facing-character-names).

## Stable ids

Don't rename `lom:` `item_model` ids or PDC keys; existing items and entities depend on them. Add a migration or keep the old key.

## Item identity

Every custom item a player can hold is a registered SneakyItems magic item (stamped `magicspells:magicitem`), including items with per-copy data; a plugin's own PDC key is per-copy data, never the identity. Look stays on `item_model`, never legacy integer `CustomModelData`. Click handling goes through SneakyItems' `MagicItemClickEvent`. See [custom look / identity](./paper-items.md#custom-look).

## Effect recipients

Use SneakyUtils `PlayerUtil.canTarget(player)` for who may be hit, pulled, drained, randomly chosen, or counted in an AOE/prey pool. Default excludes Creative; Spectator is never eligible; keep self-ability gates, item-consume creative exemptions, and viewer `canSee` separate. Known product exceptions (Knives Knife Fairy visits; Haunted station wait/kit/call) and anti-patterns are in [target eligibility](./sneakyutils.md#player-eligibility-for-targeted-and-random-effects).

## Plugin dependencies

Class access and load order are two things in `paper-plugin.yml`: `join-classpath: true` lets you use the other plugin's classes, `load` asks Paper for an order. Every order between two plugins can become part of a loop with others, and Paper sometimes crashes on a loop ("Circular plugin loading detected"). So ask for an order only where startup or shutdown needs it.

- **Declare every plugin whose classes you use**, with `join-classpath: true`. Without the entry, a plugin with a `paper-plugin.yml` misses the class at runtime (`NoClassDefFoundError`), or it is found only because some other dependency happens to declare it, until that one changes. This goes for `Class.forName("...")` too. The shared publish workflow fails the build of such a plugin when it uses an undeclared plugin's classes, and prints the lines to add; a plugin with a `plugin.yml` gets a warning ([class access](https://github.com/Team-Sneakymouse/ci#class-access)).
- **Another feature plugin** gets this entry by default (`OMIT` is also what Paper assumes when `load` is missing). `required: true` is for a plugin yours can't work without:

  ```yaml
  dependencies:
    server:
      SneakyNPCs:
        load: OMIT
        required: false
        join-classpath: true
  ```

- **`load: BEFORE`** only if your plugin really needs the other one in its constructor, `onLoad`, `onEnable` or `onDisable`: a call, a placeholder it fills, data it has to take back. Shutdown counts because Paper disables plugins in reverse load order. Say in a comment on the entry what needs it. A call that can wait until the other plugin is enabled doesn't need `BEFORE`: use `Plugins.whenEnabled`, below.
- **Base and third-party plugins may stay `BEFORE`.** Base plugins are SneakyUtils, SneakyDB, SneakyVariables, SneakyItems, SneakyCharacterManager, SneakyDiagnostics and SneakyEconomy. A base plugin never orders itself after a feature plugin.
- **`load: AFTER` towards a `plugin.yml` plugin that needs yours at startup or shutdown.** Paper drops the `depend` or `softdepend` order of a `plugin.yml` plugin towards every plugin that names it with class access, whatever `load` says. So when you declare such a plugin, and it calls yours while starting or stopping, `AFTER` gives that order back: it loads after you.
- **With `OMIT`, check when you use it.** Paper promises no order, so a check done once in `onEnable` can come too early. Check `isPluginEnabled` at each use, or set up listeners and the like with SneakyUtils [`Plugins.whenEnabled(owner, pluginName, action)`](https://github.com/Team-Sneakymouse/SneakyUtils#other-plugins-without-a-load-order), which runs the action once the other plugin is enabled.
- **A loop is fixed by taking an order out**, not by dropping the dependency and using [reflection](#reflection). Take out one that neither startup nor shutdown needs: a `BEFORE` that can be `OMIT`, or a `depend` or `softdepend` of a plugin that is no longer used. When every order in the loop is needed, move a startup call of a plugin with a `paper-plugin.yml` to `Plugins.whenEnabled`, and then its order can go.

**A new plugin gets a `paper-plugin.yml`, not a `plugin.yml`**, which can't separate the two: its `depend` and `softdepend` give class access and order. A plugin that still has a `plugin.yml` keeps declaring other plugins there until it is converted. Don't convert it along the way in another change: that is a change of its own, see [Converting a plugin.yml plugin](./converting-plugin-yml.md).

Mother Mouse refuses to deliver a jar that closes a loop on the server, and a lom-release run fails when its plugin set has one. Both messages name the loop. A jar they can't read is left out of the check and named in the delivery message or the run's report.

## Reflection

Use compile-time imports and Gradle dependencies (`compileOnly` plus a [declared dependency](#plugin-dependencies)) instead of `Class.forName`, `getMethod`/`getDeclaredMethod`, or MethodHandles for any type you can resolve at build time. Soft optional plugins that publish artifacts still use imports plus runtime enablement checks, not reflective lookup. Placeholder expansion goes through SneakyUtils `PlaceholderUtil` rather than local PAPI reflection or a local PAPI compile dependency solely for `setPlaceholders`. **NMS / CraftBukkit packet and entity internals may keep reflective lookup** — those surfaces are volatile across Minecraft versions and typed imports win little over the existing update burden. Outside NMS, reserve reflection for unpublished foreign APIs with no practical typed alternative, and put a comment at every lookup that says why the class can't be imported (no published API or artifact, or private internals) and what happens when the class or member is missing: a broken lookup only shows at runtime. Avoiding a [load-order loop](#plugin-dependencies) is no reason either: `load: OMIT` gives typed access without an order. See [cross-plugin contracts](./paper-plugin-maintainability.md#cross-plugin-contracts) and [placeholders](./sneakyutils.md#placeholders).

## Java / Kotlin

Write new code in the language of the package it joins; don't convert existing code just to switch languages or add a second toolchain for one file. APIs other plugins call must be Java-callable (no Kotlin types in signatures). See [language: Java and Kotlin](./paper-plugin-maintainability.md#language-java-and-kotlin).

## Docs

When commands, permissions or config keys change, update the relevant documentation in the same commit. Update AGENTS.md only when its instructions or context pointers change; keep shared conventions in this policy and implementation details beside the code or in task-specific documentation.
