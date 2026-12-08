# Paper items and displays (LoM)

Load when the ask is a **custom look**, **animated model**, a **new item a player can hold**, a **server resource pack**, or **ItemDisplay** place/orient. Prefer the matching branch; leave `src/` alone when `run/` or a data component is enough.

## Animation: prefer ModelEngine

For anything that needs animation **or would benefit from it**, prefer **ModelEngine** as the visual implementation. Proactively consider animated creatures, props, machines, vehicles, articulated objects, idle motion, and interaction feedback even when the request does not explicitly say “animate.” Explain the useful animation opportunity rather than silently settling for a static model. Prefer authored ModelEngine models/animations over building a bespoke per-bone ItemDisplay/armor-stand rig or plugin-side animation scheduler.

This is a design preference, not permission to expand scope: propose optional animation when it materially adds work, and do not automatically migrate existing static content or add unrelated animation. Plain static `item_model` assets and simple display placement remain appropriate when animation adds no value. If ModelEngine is unsuitable, explain the concrete constraint before choosing a custom animation implementation. Keep gameplay authority and lifecycle ownership in the plugin; verify the target ModelEngine version/API and runtime availability rather than guessing integration calls or dependencies.

Follow the resource repository's [ModelEngine instructions](https://github.com/Team-Sneakymouse/craftengine-resources/blob/main/README.md#modelengine) and [architecture](https://github.com/Team-Sneakymouse/craftengine-resources/blob/main/docs/architecture.md#modelengine):

- Author ModelEngine-compatible Blockbench `.bbmodel` blueprints in the plugin's folder in the resource repository, **`craftengine-resources/plugins/<plugin>/modelengine`** (`<plugin>` is the plugin repository's name in lowercase), not `resources/modelengine` or a live server folder. Blueprints that no plugin owns go in `craftengine-resources/modelengine/blueprints`. This is a separate authored-blueprint path from static Java block/item model exports.
- A plugin's blueprints reach production when its name is in `live` in `craftengine-resources/manifests/plugins.json`; until then only dev servers get them. New or reworked blueprints of a live plugin that production must not get yet go in `plugins/<plugin>/dev/modelengine`. See the resource repository's [plugin folders](https://github.com/Team-Sneakymouse/craftengine-resources/blob/main/plugins/README.md).
- Blueprint IDs come from lowercase file names; keep names unique across subfolders and preserve existing referenced IDs.
- Do not commit ModelEngine-generated files or build a separate plugin-owned pack pipeline. The existing dev build generates the `modelengine` pack; promotion uses the frozen release and regenerates server models for it.
- Server blueprint directories are replaced by the repository contents during operations: server-only edits are not durable. ModelEngine owns the core entity shaders; do not add competing overrides in other packs.
- Dev's ModelEngine version and configuration are authoritative; production must match. Check the current resource-repository documentation instead of copying a version pin into this policy.

Validate blueprint registration and the plugin/model/animation references through the existing pipeline when authorized. Report pack generation and registration separately from live animation playback, transitions, viewer behavior, and cleanup; a valid `.bbmodel` or successful plugin build alone proves none of those runtime behaviors. Publishing assets or promoting a pack still requires the task's normal authorization.

## Custom look

CraftEngine (or pack) item ids are **model keys**, not a plugin API.

- The assets behind a plugin's ids (CraftEngine definitions and blueprints, models, textures, fonts, sounds) live in the plugin's folder in the resource repository, `craftengine-resources/plugins/<plugin>/`, and a generator writes them there. They reach production when the plugin's name is in `live` in `craftengine-resources/manifests/plugins.json`; unfinished work on a live plugin goes in `plugins/<plugin>/dev/`. Give every id the shared `lom:` namespace. See the resource repository's [plugin folders](https://github.com/Team-Sneakymouse/craftengine-resources/blob/main/plugins/README.md).
- Build a normal Bukkit/Paper stack (usually `Material.PAPER`).
- Set `item_model` / `ItemMeta.itemModel` to the id (`NamespacedKey`, e.g. `lom:racing_ring`).
- **No legacy integer custom model data:** select the look with the `item_model` component, not an integer `CustomModelData` (`ItemMeta.setCustomModelData(int)`, MagicSpells `custom-model-data: <int>`, pack `overrides` with a `custom_model_data` predicate on a vanilla item). New items, configs and pack assets must not add integer model data. The 1.21.4+ `custom_model_data` component's floats, flags, strings or colors may still feed an `item_model` definition (e.g. variants or tints), never replace it. Don't mass-convert existing integer-model items unprompted; when converting one that exists in the world, keep it matchable (see legacy mappings under identity below).
- Names and lore: SneakyUtils `TextUtility` — `&a` name, `&7` tooltip; click lines as in [Lore](#lore).
- Wearables: Paper `DataComponentTypes.EQUIPPABLE` (e.g. `HEAD`), not a real armor material required for the look.
- **Identity (place / use / give):** every custom item a player can hold is a SneakyItems magic item — not only placeable or usable ones. Use **SneakyItems** for definition registry, create/match, and inventory updating. Stamp and match the magic-item PDC key (`PersistentDataType.STRING` = the item internal name, e.g. `item-paladinNetGun`). Live LoM stacks almost always use the historical namespace `magicspells` — `new NamespacedKey("magicspells", "magicitem")` — even when MagicSpells is only a registering consumer; do not rewrite that namespace on existing items. The defining plugin and the PDC namespace may differ: register with both. Listeners and `isX` helpers read that key only — not `item_model` alone, and not full `ItemStack` / `isSimilar` equality. Config should name the magic-item id (e.g. `magic-item:`) beside the model. Neither a plugin's own PDC key nor a stamped name that no plugin registers counts as identity: the definition must be registered (YAML via `registerMagicItemsFile`, or `registerFromStack` for items built in code). Items with per-copy data (an award's winner, a polaroid's photo, a coin's serial) are still one definition: keep the per-copy values as extra PDC keys (the updater carries them over) and list per-copy name/lore/texture under `ignored-attributes`. When converting an item that already exists in the world, register a legacy mapping with the definition — `SneakyItemsAPI.registerLegacyKey` for the old PDC key, `registerLegacyPattern` for items known only by their look — so old copies get stamped. Click handlers listen to `MagicItemClickEvent` (and identify with `SneakyItemsAPI.keyOf`) instead of their own `PlayerInteractEvent` listeners. Display-only stacks (ItemDisplay visuals with no player use) stay model-only and need no stamp. Display-only **inventory GUIs** (menu icons, not stored items) must use location-free virtual containers and must be skipped by the updater — see [display-only GUI inventories](./sneakyutils.md#display-only-gui-inventories).
- **MagicSpells** remains a registering consumer: it parses its own `magic-items:` sections and registers them into SneakyItems (typically with PDC namespace `magicspells`). Other plugins should register their own definitions the same way rather than embedding MagicSpells item parsers. Mass migration of existing stamp helpers is gradual; new code should prefer SneakyItems.
- **Soulbound / expiration:** SneakyItems owns enforcement (`ItemBehaviors`, listeners, `ItemExpireEvent`). Persisted keys stay `magicspells:soulbound_owner` / `magicspells:expires_at`. Creative bypass is `sneakyitems.nosoulbound` plus Creative mode.
- Do **not** add CraftEngine as `compileOnly`, call its item manager, or dig its API unless the user asks for CraftEngine integration.

## Adding a magic item

The steps for a new item a player can hold. The rules behind them are under identity in [Custom look](#custom-look). SneakyBowling is the reference: `items/BowlingItems.kt`, `src/main/resources/magic-items.yml`.

1. **Dependency** (first item in the plugin): `compileOnly("io.github.team-sneakymouse:sneakyitems:<version>")` at the newest published version ([Maven access](./maven-access.md#choosing-a-version)), plus `testImplementation` if tests build items. In `paper-plugin.yml`, under `dependencies: server:`, add `SneakyItems` with `load: BEFORE`, `required: true`, `join-classpath: true`.
2. **Definition**: an entry in the plugin's `src/main/resources/magic-items.yml` under `magic-items:`. The key is the internal name (`item-<plugin>-<thing>`), the item's identity from then on; never rename it once copies exist.

   ```yaml
   magic-items:
       item-myplugin-widget:
           type: "paper"
           item-model: "lom:myplugin_widget"
           max-stack-size: 1            # omit for the default of 99
           name: "&aWidget"
           lore:
               - "&7Does a thing to a block."
               - "&f\uE001&7 a block: Do the thing"
               - "&eShift+&f\uE000&7 Pick it up"
   ```

   Per-copy name, lore or look go under `ignored-attributes`; per-copy data goes in the plugin's own PDC keys on the stack. Items built in code register with `registerFromStack` instead.
3. **Register** on enable and again on the plugin's reload: `SneakyItemsAPI.clearOwner(plugin)`, then `registerMagicItemsFile(plugin, "magicspells", file)` (or `registerFromRoot` for YAML edited in memory). The PDC namespace is `magicspells` for every plugin. SneakyItems then stamps and rebuilds copies in the world itself; don't trigger re-checks.
4. **Create** with `SneakyItemsAPI.getByInternalName(name)?.itemStack?.clone()`, or `createForPlayer`. Never build the stack by hand.
5. **Identify** with `SneakyItemsAPI.keyOf(stack)` and its helpers (`inMainHand`, `carries`, `count`, ...).
6. **Behaviour**: clicks through `MagicItemClickEvent`; repeated work for holders through `SneakyItemsAPI.whileHolding` / `whileCarrying` (see [carried-item reactions](./sneakyutils.md#shared-triggers-and-passive-replacement)); one-per-player, no-containers or unique-serial limits through `SneakyItemsAPI.itemRules`. The SneakyItems README documents each.
7. **Existing copies**: if the item already exists in the world without the stamp, register `registerLegacyKey` or `registerLegacyPattern` next to the definition.
8. **Model**: the `item-model` must exist in the resource pack ([Custom look](#custom-look)).

### Lore

Every item's lore follows the same layout and colours:

- `&a` name. Lore body in `&7`: what the item is or does, a sentence or two.
- One line per action, after the body. The lom font draws `\uE000` as the left mouse button and `\uE001` as the right; write the glyph, never "Left-click" / "Right-click" in words.
- Action line: `&f<glyph>&7 <target>: <Action>`, or `&f<glyph>&7 <Action>` when there is no target. With Shift: `&eShift+&f<glyph>&7 ...` (`Shift+`, no space).
- The target is lowercase and short (`a block`, `the floor`, `a lane`); the action is a short imperative starting with a capital (`Put it down`, `Pick it up`, `Open it`).
- Lines a plugin writes onto the stack in code (`TextUtility` or MiniMessage) use the same colours: `<white><glyph><gray>`, `<yellow>Shift+`.

## Server resource pack

When the ask is “serve a pack” or “blank pack with this model”:

- Put assets under `run/` (or point `server.properties` `resource-pack=` at a URL/zip).
- Do **not** add plugin pack-host services, pack-build scripts wired into the plugin, or new config keys for hosting unless the user asks the plugin to host the pack.

## ItemDisplay place

For a display **worn on a player** (riding them, following body or head), use [SneakyCosmetics](./sneakycosmetics.md) instead of the defaults below.

Defaults that matched live racing-ring playtesting; override only when the user says otherwise:

- Spawn at the **player eye** location (not the clicked block).
- **Yaw** = player yaw.
- **Pitch** = player pitch; if sneaking, pitch `0`.
- Consume the place item except in **creative**.
- Handle air right-click (`PlayerInteractEvent`, often `ignoreCancelled = false`) so placement is not block-hit only.
