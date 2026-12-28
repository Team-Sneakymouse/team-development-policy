# Shared services

For Paper plugins that use what another team plugin already provides. A rule doesn't apply inside the plugin that owns the service it names, for example SneakyUtils for triggers and block changes.

## services-triggers

Reactions to where players walk or ride, what blocks or entities they click or break, and per-player timers subscribe through `SneakyUtils.getTriggers()`: no `PlayerMoveEvent` listener and no repeating loop over all online players. Exceptions: magic item clicks, see `items-clicks`; behaviour the triggers don't cover, such as one pass that compares the positions of all players. [Policy](../../policy/sneakyutils.md#shared-triggers-and-passive-replacement)

## services-trigger-lifecycle

Trigger subscriptions are opened and closed on the server thread, exist only while the feature is active, and are closed before a reload replaces them. Timers hold only the participating players, not `ALL_ONLINE`. State is cleaned up explicitly on disable, because exit callbacks don't fire then. [Policy](../../policy/sneakyutils.md#shared-triggers-and-passive-replacement)

## services-crimes

Crimes are reported with `SneakyCrimeAPI.fire(...)`, not by casting a crime spell or through a new event. [Policy](../../policy/sneakyutils.md#shared-triggers-and-passive-replacement)

## services-block-changes

Block damage and every temporary change to a block's type, data or tile state go through the manager from `SneakyUtils.getAlteredBlockManager()`, for example with `apply(...)`, or with `register(...)` and the state captured before the change. No direct writes, untracked explosions or private undo store. [Policy](../../policy/sneakyutils.md#block-damage-and-restoration)

## services-block-causes

Block damage passes its most specific cause from `AlteredBlockCauses` (`damage`, `explosion` or `fire`), and temporary decoration passes `decoration`. Exception: other temporary changes, such as an opened door, may stay untagged. [Policy](../../policy/sneakyutils.md#block-damage-and-restoration)

## services-block-undo

A plugin undoes its own changes by internal name or cause. It never calls `restoreAll()`, which undoes other plugins' changes too. [Policy](../../policy/sneakyutils.md#block-damage-and-restoration)

## services-can-target

Whoever can be hit, pulled, buffed, picked at random or counted by an effect passes `PlayerUtil.canTarget(player)`, again right before a delayed effect. `canTarget(player, true)` needs a documented opt-in: a config key, or a comment that says why. No own vanish or game mode check replaces it. Exceptions: checks on the player's own ability, creative item use, display visibility (`canSee`), MagicSpells targeting, SneakyKnives' Knife Fairy visits, SneakyHaunted's station countdown, kit and call. [Policy](../../policy/sneakyutils.md#player-eligibility-for-targeted-and-random-effects)

## services-placeholders

`%...%` text is expanded with `PlaceholderUtil.setPlaceholders` on the server thread, not with an own PlaceholderAPI bridge. Exception: registering a `PlaceholderExpansion`. [Policy](../../policy/sneakyutils.md#placeholders)

## services-chronicle

A `ChronicleEvent` puts what a player said or typed in `text`, never in a detail. It isn't fired for movement, XP gains, single hits or anything else that repeats many times a minute per player. Its type is `<plugin id>.<what_happened>` or a shared subject such as `chat.message`, and the plugin's README lists it. [Policy](../../policy/sneakyutils.md#reporting-gameplay-events)

## services-variables

A generic number or string that gameplay changes and that is kept per player, per character or globally lives in SneakyVariables, not in MagicSpells' `VariableManager`, Pocketbase, a file or an own table. Exception: config values. Reads and writes for online players happen on the main thread; `offline()` futures are never waited on there. Definitions are registered on enable and removed with `undefineAll(plugin)` on disable or before registering again. [Policy](../../policy/sneakyvariables.md#use-consumer-plugins)

## services-settings

A choice players make for themselves (a switch, a mode, a style) is declared with `SneakyVariables.api().settings().define(...)`, which is its only store: no PDC, YAML or own table. A null value means the default. Exception: code that moves an old store into the setting. It copies a value once, when the player or character is loaded and while the setting is still at its default, and deletes the old value only after the copy succeeded. [Policy](../../policy/sneakyvariables.md#player-settings)

## services-worn-models

A model worn outside an equipment slot is a SneakyCosmetics `BackItems` or `HeadItems` item, worn once under a key of the plugin: no own riding `ItemDisplay`, remount or visibility loop, and no `wear` every tick. [Policy](../../policy/sneakycosmetics.md#use)

## services-copies

A plugin has no own copy of SneakyUtils' `TextUtility` or `InventoryUtility`. Exception: thin wrappers that call the shared one and add plugin behaviour. [Policy](../../policy/sneakyutils.md#use-consumer-plugins)
