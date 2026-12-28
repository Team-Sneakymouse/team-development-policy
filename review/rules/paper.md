# Paper code

For the Java and Kotlin code of Paper plugins. Rules about Bukkit don't apply to proxy plugins or standalone tools.

## paper-main-thread

Event handlers and tasks on the server thread make no blocking disk, database, Pocketbase or HTTP call. Code off the server thread, coroutines included, touches no Bukkit state. [Policy](../../policy/paper-conventions.md#main-thread)

## paper-reload

Where a plugin has a reload path, new config fields, caches, tasks and listeners are cleared and rebuilt there, and old tasks and coroutine scopes are cancelled before new ones start. [Policy](../../policy/paper-conventions.md#reload)

## paper-database

In a plugin with `db/migrations/`, those scripts are the only place its schema is defined: no `CREATE TABLE` or other DDL in code. The plugin uses its tables only after the future of `migrate(...)` completes, starts nothing that needs them when it fails, and doesn't touch another plugin's tables during its own enable. [Policy](../../policy/database-migrations.md#writing-a-script), [startup](../../policy/database-migrations.md#how-it-works), [other tables](../../policy/database-migrations.md#versions-and-rollouts)

## paper-boss-bar

Boss bars are never yellow, by default or through config (reject it or fall back): MythicHUD's pack makes yellow bars transparent. Exception: MythicHUD's own bars. [Policy](../../policy/paper-conventions.md#boss-bars--mythichud)

## paper-teleport

A player is teleported with a plain `teleport` or `teleportAsync`: no eject, dismount, retry, remount or `TeleportFlag.EntityState` around it. Riders come along on every server. Exception: a plugin whose rider must stay behind takes it off in a `PlayerTeleportEvent` handler with priority `MONITOR` and `ignoreCancelled = true` when the two worlds differ. [Policy](../../policy/paper-conventions.md#teleports-and-riders)

## paper-build-protection

Before a player places, removes or uses a plugin's own thing in the world, the plugin calls `SneakyPlotsApi.attempt(...)` and stops on false (`allows(...)` to ask silently). It doesn't query regions or plots itself or fire a test `BlockPlaceEvent` or `BlockBreakEvent`. Clickable entities of the thing carry the PDC key `sneakyplots:thing`; SneakyPlots then checks clicks and damage on them itself, so those need no call. Exceptions: SneakyPlots itself; magic items need no mark. [Policy](../../policy/paper-conventions.md#build-protection)

## paper-stable-ids

Merged ids stay as they are: `lom:` item model ids, PDC keys, `ChronicleEvent` types, player setting ids. Exception: a model id or PDC key may change with a migration, or while the old one still works. [Policy](../../policy/paper-conventions.md#stable-ids), [events](../../policy/sneakyutils.md#reporting-gameplay-events), [settings](../../policy/sneakyvariables.md#player-settings)

## paper-character-names

Text players see names other players by `PlayerUtil.getCharacterName(player)`, called on the server thread and inserted as literal text, not by `player.name`. Where the Minecraft name must not show, a default is passed: `getCharacterName(player, "Unknown")`. Exceptions: admin and moderation tools, and command auto-completion. [Policy](../../policy/sneakyutils.md#player-facing-character-names)

## paper-reflection

A class that isn't NMS or CraftBukkit is imported (`compileOnly`, plus an enabled check for an optional plugin), not looked up with `Class.forName`, `getMethod`, `getDeclaredMethod` or MethodHandles. Exception: a comment at the lookup says why it can't be imported (no published API or artifact, or private internals) and what happens when the class or member is missing. Avoiding a load-order loop is no such reason. [Policy](../../policy/paper-conventions.md#reflection), [contracts](../../policy/paper-plugin-maintainability.md#cross-plugin-contracts)

## paper-optional-plugin

Code that uses a plugin declared with `load: OMIT` or no `load` checks that it is enabled at the time of use, or runs through SneakyUtils `Plugins.whenEnabled(...)`; a check made only once in `onEnable` can come before the other plugin is enabled. [Policy](../../policy/paper-conventions.md#plugin-dependencies)

## paper-api-types

An API that other plugins call (an `api` package, or what the README offers other plugins) has no Kotlin types in its signatures: no `(T) -> Unit`, and no default arguments without `@JvmOverloads`. Each plugin shades its own Kotlin, so these fail at runtime. Static entry points have `@JvmStatic`, and Java API types annotate nullability. [Policy](../../policy/paper-plugin-maintainability.md#language-java-and-kotlin)

## paper-language

New code uses the language of the package it joins, and existing code isn't converted only to switch languages. The first Kotlin in a plugin that is all Java, or the first Java in one that is all Kotlin, needs a concrete reason in the PR description. [Policy](../../policy/paper-plugin-maintainability.md#language-java-and-kotlin)

## paper-docs

A changed command, permission or config key is also changed in the repository's documentation that mentions it. [Policy](../../policy/paper-conventions.md#docs)

## paper-tuning-tests

Tests don't pin tuning values such as damage, cooldowns, prices or drop chances; they test the logic or an invariant. Exception: values that are contracts, such as ids, persisted keys and protocol numbers. [Policy](../../policy/scope-and-testing.md#classification-examples)

## paper-age-question

Nothing weakens or skips the age question of SneakyChildProtection, and an error there keeps the player out. [Policy](../../policy/core.md#adults-only-18)
