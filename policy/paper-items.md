# Paper items and displays (LoM)

Load when the ask is a **custom look**, **animated model**, a **new item a player can hold**, a **server resource pack**, or **ItemDisplay** place/orient, or how an item looks **in an item frame or on the ground**. Prefer the matching branch; leave `src/` alone when `run/` or a data component is enough.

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
9. **On the ground and in item frames**: set the model's `fixed` view and the item's ground scale ([below](#on-the-ground-and-in-item-frames)).

### On the ground and in item frames

Every magic item must look right in an item frame and on the ground, and be the same size on the ground as in a hand. SneakyGroundItems shows a dropped or placed item as an `ItemDisplay` with the `FIXED` transform, the same view an item frame uses, tipped flat on a floor. **What it looks like in a frame is what it looks like on the ground**, so check it in a frame on a wall (a glass block shows clipping best).

**1. The model's `fixed` display** (blueprint `display.fixed`, or `display.fixed` in the item model JSON):

- In a frame, the model's −Z faces the viewer and +Z points into the wall; on the floor, −Z faces up. The frame plane is the model's centre (8, 8, 8).
- A model built **facing the viewer** (thin front to back: a sign, a card, a flat 2D item) keeps the usual `rotation: [0, 180, 0]` or `[0, 0, 0]`, whichever shows its front.
- A model built **standing on its base** (its bottom at y = 0, like a thing on a table: food, a figurine, a bottle) must be tipped over and lifted so its bottom rests on the frame:

  ```json
  "fixed": { "rotation": [-90, 180, 0], "translation": [0, 0, -8 * S], "scale": [S, S, S] }
  ```

  `S` is the fixed scale. With the bottom at `minY` instead of 0, the lift is `-(8 - minY) * S`. Both signs matter: `90` shows it upside down and a positive lift sinks it into the block. Generators write this for every standing item.

**2. The ground size** (`pdc-permanent` on the magic item, read by SneakyGroundItems; defaults 0.5 and 2.0):

```yaml
    pdc-permanent:
      grounditem_min_scale: "0.61"   # thirdperson_righthand scale / fixed scale
      grounditem_max_scale: "1.2"    # a full stack; about twice the minimum
```

- `grounditem_min_scale` is the size of one item on the ground. Set it to the model's `thirdperson_righthand` scale divided by its `fixed` scale, so one item on the ground is as big as in a player's hand.
- `grounditem_max_scale` is a full stack. Use about twice the minimum; for an item with `max-stack-size: 1`, set it equal to the minimum.

Reference: the SneakyHorses treats (`tools/pony-assets/pieces_treats.py`, `magic-items.yml`), confirmed in game by Rob 2026-12-10.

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
