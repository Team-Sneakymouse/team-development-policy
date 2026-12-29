# SneakyUtils (shared Paper utilities)

Team-Sneakymouse Paper plugins share portable helpers and in-memory managers through **SneakyUtils** (`Team-Sneakymouse/SneakyUtils`). It is a live Paper plugin on the server, not a shade-only library. Repo-local build facts and `SneakyUtils/AGENTS.md` own architecture details; this policy owns when to **use** and **contribute**.

## Use (consumer plugins)

When editing a Team-Sneakymouse Paper plugin:

1. Prefer existing `com.sneakyutils.util.*` APIs (and managers such as `AlteredBlockManager`) over new local copies of the same helper.
2. Depend with `compileOnly("io.github.team-sneakymouse:sneakyutils:<published-version>")` from `https://maven.sneakyrp.com/sneakymouse` ([Maven access](./maven-access.md)). Use the newest published version from Maven metadata ([choosing a version](./maven-access.md#choosing-a-version)) — do not invent coordinates.
3. Declare `SneakyUtils` in `paper-plugin.yml` under `dependencies: server:` with `load: BEFORE`, `join-classpath: true` and, unless your plugin works without it, `required: true`, so its classes and manager memory exist at runtime.
4. Keep domain-specific helpers in the consumer. Thin wrappers that call SneakyUtils and add plugin-only behavior are fine; duplicated TextUtility/InventoryUtility implementations are not. One class is meant to be copied where SneakyUtils isn't a required dependency: `ExecutorCommand`, see [Converting a plugin.yml plugin](./converting-plugin-yml.md#commands).
5. Any plugin that causes block damage or makes any temporary change to block state must use `SneakyUtils.getAlteredBlockManager()` for shared tracking and restoration. This is not limited to MagicSpells or spells; a facade is acceptable only when it delegates to the same shared manager. See [block damage and restoration](#block-damage-and-restoration).

Done when: the consumer builds against a published artifact, declares the runtime dependency, and has no fresh duplicate of a shared util already in SneakyUtils, apart from the copy item 4 allows.

## Shared triggers and passive replacement

Do not build new local passive engines or movement handlers for behavior covered by the shared services. Reactions to where players walk or ride, what they click or break, and per-player timed behavior must subscribe through **`SneakyUtils.getTriggers()`** (`com.sneakyutils.triggers`), not a consumer `PlayerMoveEvent` listener or a recurring loop over every online player. The shared service routes frequent events to applicable subscriptions instead of repeating every feature's checks for every player.

- Use areas for place-bound enter/exit/step behavior, block watches for relevant block steps, indexed block/entity click or break subscriptions, and shared per-player/global timers as appropriate. Read [the trigger guide](https://github.com/Team-Sneakymouse/SneakyUtils/blob/main/docs/triggers.md) before choosing options: rider, teleport, pass-through, hand, and cancellation defaults are not interchangeable with old passives.
- Subscribe only while the relevant state is active. Add only participating players to timers; avoid `ALL_ONLINE`, interval-1 per-player polling, and watches on everyone “just in case.” Keep callbacks short and move database/HTTP/file work to the consumer's async path. Existing effect-recipient eligibility and protection rules still apply; trigger delivery is not permission to affect a player or block.
- Register with the enabled consumer plugin as owner and call the service only on the server thread, including `close()`. Close obsolete subscriptions when a feature ends or reloads before replacing them. Owner disable closes subscriptions silently, so perform consumer state cleanup explicitly rather than relying on exit callbacks during disable. Do not implement the provider-owned `Triggers`, `Subscription`, or `PlayerTimer` interfaces; implement handler interfaces or test behind a consumer-owned seam instead.
- For carried magic-item state, use **`SneakyItemsAPI.carries(...)`** or **`CarriedItemChangeEvent`**, not repeated inventory scans. Keep item identity and click handling with SneakyItems; shared world-click subscriptions do not replace `MagicItemClickEvent` for magic-item activation.
- Report crimes through **`SneakyCrimeAPI.fire(...)`**, not by casting crime spells. SneakyCrime's `CrimeCommitEvent` owns that contract; do not invent a competing crime signal in SneakyUtils. Use `com.sneakyutils.signals` for the shared events it actually supplies (`ArrestEvent`, `ChainedEvent`, `DutyChangedEvent`, `ActivityEvent`, and `ChronicleEvent` for [the admins' record](#reporting-gameplay-events)).
- Features without their proper owning plugin yet live in **SneakyHoldover** until that plugin takes ownership. This is a transition home, not a reason to disable existing spells prematurely or move domain behavior into SneakyUtils. Preserve required behavior during an authorized migration; this rule does not authorize a repository-wide migration by itself.

Resolve the published APIs and normal runtime dependencies before use; do not copy shared implementations into consumers. If a required behavior is not covered, report the concrete gap and propose a shared extension or scoped design decision instead of silently rebuilding a passive engine. `/triggers stats|top` provides shared diagnostics; source inspection or benchmark claims from a PR are not proof of live-server performance.

Sources: [team direction](https://discord.com/channels/391355330241757205/808030927937994772/1571939928366125247), [SneakyUtils PR #25](https://github.com/Team-Sneakymouse/SneakyUtils/pull/25), and [trigger guide at its reviewed revision](https://github.com/Team-Sneakymouse/SneakyUtils/blob/cc14b9af9f18e03be6f5c68036d52830b288a84c/docs/triggers.md).

## Reporting gameplay events

The admins keep a record of what happens on the server between streams. The recorder plugin, SneakyChronicle, stores it, and digests and tools read it. A plugin contributes by reporting through **`com.sneakyutils.signals.ChronicleEvent`**. No plugin depends on SneakyChronicle, and SneakyChronicle adds no listener for an in-house plugin's own event classes: the owning plugin adds the report.

- **Report where the moment happens, when you add or rework it.** A moment belongs in the record when a unique or important thing changes state or hands, a player does something to another player, a character reaches something (a level, a quest, a win), or a player speaks or writes in character. This includes behaviour re-implemented from disabled MagicSpells scripts. Don't sweep unrelated code for missing reports, and don't report what repeats many times a minute for one player (XP gains, movement, single hits).
- **Type ids are contracts.** A type is `<plugin id>.<what_happened>` in lower case with underscores, or a shared subject such as `chat.message`. Readers match on it, so never rename one or change what its things and details mean; add a new type instead. List a plugin's types, with their things and details, in its README.
- **Things have a history, details don't.** Give a thing that someone will search for (an orb, a plot, an item) as `thing(kind, id)` with the same kind and id every time. Facts about the one event are details.
- **Speech goes in `text`.** Never copy what a player said or typed into a detail. SneakyChronicle never stores out-of-character lines or speech in private places, and it applies those rules to `text` only. The rules are hard-coded in the recorder; a reporter does not decide them.
- **Say only what your plugin knows.** The recorder adds the server, the position, the plot and zones, and the character an account wears. Off the server thread, report by account UUID and read nothing from a live `Player`.
- **Don't guard the call.** It works on any thread, never throws, and does nothing on a server without the recorder. Check `ChronicleEvent.hasListeners()` only to skip arguments that are costly to build.

[The chronicle guide](https://github.com/Team-Sneakymouse/SneakyUtils/blob/main/docs/chronicle.md) has the calls and their limits.

Done when: the moment is reported once, after it happened, with a stable type id that the plugin's README lists.

## Block damage and restoration

Route all plugin-caused block damage (including destruction, removal, and damaging replacements) and **any temporary change to block state** through SneakyUtils' shared `com.sneakyutils.util.AlteredBlockManager`, accessed via `SneakyUtils.getAlteredBlockManager()`. Temporary changes need not cause damage or change the block's material: block-data properties and tile-entity state are also covered. Do not instantiate a private manager, keep a competing original-state/undo store, or perform untracked damage or temporary state changes through direct block writes, explosions, or external editing APIs.

Use the manager's `apply(internalName, block, newDataOrMaterial, applyPhysics)` when it performs the change: it captures the current block data and state, applies the replacement, and registers a reversible change. If an external API performs the edit, capture the original `BlockData` and `BlockState` **before** mutation, then register that change with `register(internalName, block, fromData, fromState)`; `register` itself does not mutate the world. Event-driven damage must also be controlled so affected blocks are tracked, rather than allowing an untracked vanilla destruction path.

Tag changes with what caused them, using the trailing cause argument of `apply` / `register` (MagicSpells spells: `block-causes`). Causes come from the fixed set in `com.sneakyutils.util.AlteredBlockCauses`; the manager rejects any other string:

- `damage`: blocks broken, removed or spoiled (smashed windows, holes, cobwebs, graffiti).
- `explosion`: damage from an explosion. Implies `damage`.
- `fire`: damage from fire, including placed fire. Implies `damage`.
- `decoration`: a temporary change that is not damage.

Give a change only its most specific cause (`explosion`, not `explosion` and `damage`). Damage must carry `damage`, `explosion` or `fire`: the paladin wrench and SneakyPaladins' repair tools mend everything matching `damage`, so untagged damage cannot be mended. Temporary decoration carries `decoration`. Other temporary changes that fit none of the causes (an opened door, a moving platform) may stay untagged. Tools that undo by kind use the cause APIs (`getByCause`, `getBlocksInBoxByCause`, `undoAllByCause`, per-block `undoByCause` / `previewUndoByCause`), not lists of other features' internal names. If a new kind of change needs a cause outside the set, add it to `AlteredBlockCauses` in SneakyUtils rather than leaving the change untagged or reusing an ill-fitting one.

Keep mutations and manager access on the server thread. Use feature-specific internal names and the shared `Change.undo(applyPhysics)` / `undoAll(internalName, applyPhysics)` APIs for restoration; consumer cleanup must not call global `restoreAll()` and undo unrelated plugins' changes. Preserve the shared marker/PDC recovery mechanism rather than replacing it with consumer-only timers or snapshots. Verify the required block-state recovery behavior against the actual manager support; do not assume every tile-state field is persisted. Missing support is a blocker to resolve in the shared manager, not an exemption permitting untracked temporary changes or a private restoration implementation.

## Placeholders

When a Team-Sneakymouse Paper plugin needs PlaceholderAPI `setPlaceholders` (or equivalent expansion of `%…%` text for a player), use `com.sneakyutils.util.PlaceholderUtil` rather than a local PAPI compile dependency, a local soft-dep wrapper, or reflective `Class.forName("me.clip.placeholderapi.PlaceholderAPI")`.

- Call on the **server thread**.
- `PlaceholderUtil.setPlaceholders(player, text)` returns `text` unchanged when PlaceholderAPI is missing/disabled, `text` is null/blank, or it contains no `%`. Linkage/runtime failures also return `text` unchanged.
- `PlaceholderUtil.isAvailable()` reports whether PlaceholderAPI is enabled; use it only when the caller needs a distinct absent-vs-unresolved branch.
- Consumers keep their normal SneakyUtils dependency. SneakyUtils already owns the optional joined-classpath PAPI integration; do not re-declare PAPI solely for `setPlaceholders`. Registering a `PlaceholderExpansion` still requires a direct PAPI compile dependency in that plugin.
- Prefer specialized helpers when they already exist: character names via `PlayerUtil.getCharacterName`, target eligibility via `PlayerUtil.canTarget`, and dispatch/paladin duty via `PlayerUtil.onDuty`.

Done when: placeholder expansion goes through `PlaceholderUtil` (or a specialized `PlayerUtil` helper), with no fresh local reflective PAPI bridge for the same job.

## Player-facing character names

All player-facing names identifying players (messages, menus, labels, scoreboards, and similar output) must use character names instead of Minecraft account names. The only exceptions are **admin/moderation tools** and **command auto-completion**, which may use Minecraft names. An ordinary player command's response is still player-facing output; the completion exception does not extend to that response.

Use `com.sneakyutils.util.PlayerUtil.getCharacterName(player)` rather than `player.getName()` / `player.name`, a local SCM bridge, or a PlaceholderAPI workaround. Call it on the **server thread**; capture the returned string there before any asynchronous work that needs it. Insert the result as literal text, not as MiniMessage or placeholder input.

The getter is `PlayerUtil.getCharacterName`. SneakyUtils has no `PlayerNameUtils` class; code that still references it must switch to `PlayerUtil` and compile against a published SneakyUtils version that has it.

The getter reads SCM's current `%sneakycharacters_character_name_noformat%` output through optional PlaceholderAPI. It preserves provider output exactly: no local stripping, trimming, formatting repairs, or recursive placeholder expansion. It uses the character name, not the display name's prefix/title/gender suffix. When SCM/PAPI is absent or disabled, or the result is blank/unresolved, it falls back to the Minecraft name, or to the default you pass: `PlayerUtil.getCharacterName(player, "Unknown")`. Pass a default where the Minecraft name must not show. The fallback is never a reason to bypass the getter for player-facing output. Consumers retain their normal SneakyUtils dependency; SneakyUtils owns the optional joined-classpath PAPI integration. Do not add a reverse dependency on SCM or duplicate its integration in consumers.

Player helper contracts checked against [SneakyUtils PR #7 at `e7e795ef3f4fa9cbccdb8f766e2a31aed68ad238`](https://github.com/Team-Sneakymouse/SneakyUtils/blob/e7e795ef3f4fa9cbccdb8f766e2a31aed68ad238/src/main/kotlin/com/sneakyutils/util/PlayerUtil.kt); the default parameter came with [`9c1b359`](https://github.com/Team-Sneakymouse/SneakyUtils/commit/9c1b359091bb8aa051b91d30853fdd555b7d7f68). Character names are presentation, not stable identifiers, and players can change them: store the character's UUID (`PlayerUtil.characterId(player)`) and look the name up when you show it, rather than storing the name; do not replace UUIDs or account-based lookup contracts with character-name keys. `PlayerUtil.getPlayerExact` and `getPlayer` retain Bukkit's Minecraft-account-name lookup semantics; they do not resolve character names.

## Player eligibility for targeted and random effects

Plugins must use `com.sneakyutils.util.PlayerUtil.canTarget(player)` to decide whether a player is an eligible **effect recipient**: someone who may be hit, pulled, drained, buffed, scared, counted in an AOE/prey/encounter pool, randomly chosen for a gameplay effect, or otherwise acted on by shared combat/event logic. Apply it to explicit targets and to filtered nearby/`onlinePlayers` candidate pools. Call on the **server thread**. Recheck before delayed application so a later game-mode or vanish change is respected.

Feature-specific checks (range, permissions, world, alive/online, NPC tags, race disguises, etc.) stay as **additional** requirements beside this gate, never as a replacement for shared game-mode/vanish eligibility.

### Contract

- `canTarget(player)` is the team default: Survival and Adventure are eligible; **Creative is excluded**; Spectator is never eligible.
- `canTarget(player, true)` allows Creative only when a plugin maintainer explicitly opts in (prefer a named config such as `affect-creative`). Do not invent creative targeting.
- A resolved, nonempty `%cmi_user_vanished_symbol%` excludes the player. This is a symbol, not a boolean: whitespace and the literal `false` are nonempty and therefore exclude.
- Missing/disabled PAPI, an unavailable expansion, or an unresolved response does **not** establish vanish: vanish fails open while game-mode restrictions still apply.
- The helper does not check dead/offline state, permissions, or viewer-specific visibility.

### What stays local (not `canTarget`)

Keep these as ordinary feature logic; leave them alone when migrating recipients:

- Self gates: “may this player use / fly / regen / spend mana / hold this tool?”
- Creative item-consume or infinite-stack exemptions
- Packet-entity / display visibility (`canSee` for hats, auras, plates, props)
- Viewer-relative hide for a **specific caster** (`viewer.canSee(target)`): keep as an extra check **beside** `canTarget`, not instead of it
- MagicSpells’ own targeting rules (MagicSpells keeps local targeting; other plugins still use `canTarget`)

### Product exceptions

These are intentional non-recipient flows. Do not force `canTarget` onto them; hunt/effect prey pools elsewhere still use it:

- **SneakyKnives Knife Fairy** (`Raffle`): may visit every owed online player. Neighbor “alone” checks may exclude spectators only; they are not effect-target gates.
- **SneakyHaunted ghost-hunter stations** (`StationModule`): countdown, kit-out, and call include every player in the station. Ghost-hunt prey eligibility still goes through `Prey.ok` / `canTarget`.

### Anti-patterns

Review failures for effect-recipient code:

- Local `Vanish` helpers or `getMetadata("vanished")` loops that reimplement CMI vanish
- Inverting `canTarget(..., true)` (or any overload) as a homemade “isVanished” helper
- Recipient filters that only skip Spectator (or only Creative) and omit the shared vanish + default creative gate

Done when: every new or touched effect-recipient path uses `canTarget` (default overload unless a documented creative opt-in exists), feature checks remain separate, and the product exceptions above are left intact.

## Contribute (expanding the shared plugin)

When a helper would serve **more than one** Team-Sneakymouse Paper plugin, or already exists as near-copies across plugins:

1. Add or extend it in the **SneakyUtils** repository under `com.sneakyutils.util` (or a manager package when working memory / listeners are required).
2. Accept only portable code: Bukkit/Paper/Adventure/Java (and declared soft deps). No MagicSpells spell types, no consumer plugin singletons, no game-mode domain models.
3. Cover behavior with tests in SneakyUtils; run `./gradlew check`; publish via the repo’s normal `main` publish flow before pinning a new version in consumers.
4. Migrate consumers to the published version in a follow-up (or the same authorized multi-repo task). Leave MagicSpells-only or single-plugin peels until a second consumer needs them.

Ask before: large MagicSpells peels, changing marker/PDC identity, or forcing a hard depend on plugins that only need static helpers at compile time in unusual loaders.

Done when: the shared API is published, tested, and at least the requesting consumer (preferably peers with copies) depends on it.

## Display-only GUI inventories

A **display-only GUI** is an inventory that shows plugin-built icons for browsing, picking, paging, or confirming. Players do not own those stacks: the plugin cancels transfers that would put a real item into a GUI slot. Examples: MagicSpells `MenuSpell`, SneakyRacials turtle reward / catalog-style screens. This is distinct from a **storage inventory**, where item movement in and out is the product (SneakyVaults, SCM `charadmin`, bags of holding, ender chests, the player inventory itself).

### Requirements (display-only)

1. **Location-free virtual container.** Open the menu with Paper `MenuType.GENERIC_9X1` … `GENERIC_9X6` and `MenuType.create(player, title)` so the view has no block location and never borrows a world chest. Reference implementation: MagicSpells `MenuSpell` (`createMenuView`, weak inventory set, open via the returned `InventoryView`). When a custom `InventoryHolder` is required, `Bukkit.createInventory(holder, size, title)` still yields a virtual chest inventory — use that only with a display-only holder, and never open a block inventory (or any location-bound container) as a GUI.
2. **SneakyItems updater skip.** GUI icons must not be tagged, version-stamped, rebuilt, expired, or rewritten by SneakyItems' whole-inventory scans (`MagicItemUpdater.processInventory`, expiration `InventoryOpenEvent`). Two supported marks:
   - **Preferred when you own a custom holder:** implement `com.sneakyutils.util.DisplayOnlyInventoryHolder` on that holder. `SneakyItemsHooks.isMenuInventory` treats those inventories as menus without a registered predicate.
   - **When `MenuType.create` leaves no custom holder:** register a skip via `SneakyItemsAPI.registerMenuInventorySkip` (or `SneakyItemsHooks.registerMenuInventorySkip`) against a plugin-local weak inventory set, as MagicSpells does for `MenuSpell.isMenuInventory`. Register once at plugin enable/load; do not rely on title-string matching.
3. **Click safety.** Cancel shift-clicks, drags, and other transfers that would place a real item into a GUI slot. Per-item click handling for options still runs in the owning plugin.

### Storage exceptions

Do **not** implement `DisplayOnlyInventoryHolder` or register a menu-inventory skip on an inventory that stores or transfers real player items. Those inventories keep the normal updater path so magic items inside them stay current. Known intentional storage UIs include SneakyVaults and SCM character-admin inventories; bags and similar storage features follow the same rule.

### Consumer checklist

- Depend on published SneakyUtils (for the marker) and, when registering a skip predicate, on SneakyItems' public API.
- Declare each plugin you use of the two in `paper-plugin.yml` with `load: BEFORE` and `join-classpath: true`.
- Prefer contributing shared menu helpers to SneakyUtils only when a second plugin needs the same creation/skip pattern; until then, copy the MenuSpell / `DisplayOnlyInventoryHolder` pattern locally.

Done when: every new or touched display-only GUI opens a location-free virtual container, is skipped by `SneakyItemsHooks.isMenuInventory`, cancels real-item transfers into GUI slots, and leaves storage UIs unmarked.

## What stays local

Plugin feature managers, protocol/proxy messaging, PocketBase clients, MagicSpells spell/config domain types, and one-off helpers with a single consumer stay in that plugin until a second real consumer appears. Shared magic-item registry, YAML/section/stack registration, matching, fingerprinting, inventory updating, and soulbound/expiration enforcement belong in **SneakyItems**, not SneakyUtils.
