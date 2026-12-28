# Items and GUIs

For custom items a player can hold, their YAML definitions, and inventory menus. Rules about using SneakyItems don't apply inside SneakyItems. Item stacks that are only shown, in an `ItemDisplay` or as a menu icon, need no identity.

## items-identity

Every custom item a player can hold is a registered SneakyItems magic item, recognised by its internal name (`SneakyItemsAPI.keyOf`), never by its model, `isSimilar` or the plugin's own PDC key. Own PDC keys hold data of one copy. [Policy](../../policy/paper-items.md#custom-look)

## items-names

The internal name of a merged magic item, its key under `magic-items:`, is never renamed: copies in the world carry it. [Policy](../../policy/paper-items.md#adding-a-magic-item)

## items-registration

Definitions are registered on enable and again on reload, after `SneakyItemsAPI.clearOwner(plugin)`, with the PDC namespace `magicspells`. [Policy](../../policy/paper-items.md#adding-a-magic-item)

## items-creation

Copies come from `SneakyItemsAPI.getByInternalName(name)` (cloned) or `createForPlayer`, not from a stack built by hand. Exception: building the stack that `registerFromStack` registers. [Policy](../../policy/paper-items.md#adding-a-magic-item)

## items-clicks

Clicks with a magic item are handled in `MagicItemClickEvent`, not in an own `PlayerInteractEvent` listener. [Policy](../../policy/paper-items.md#custom-look)

## items-carried

What a player holds or carries is read with the helpers of `SneakyItemsAPI` (`inMainHand`, `carries`, `count`, ...) or `CarriedItemChangeEvent`, and repeated work for holders runs through `whileHolding` or `whileCarrying`: no own inventory scans. [Policy](../../policy/paper-items.md#adding-a-magic-item), [triggers](../../policy/sneakyutils.md#shared-triggers-and-passive-replacement)

## items-legacy-copies

When a PR turns an item the plugin already gave out into a magic item, it also registers the old form with `registerLegacyKey` (old PDC key) or `registerLegacyPattern` (known only by its look). [Policy](../../policy/paper-items.md#custom-look)

## items-model

A look is set with `item_model` and an id in the `lom:` namespace, never with integer custom model data (`setCustomModelData(int)`, `custom-model-data: <int>`). Exceptions: existing items that already use an integer; the component's floats, flags, strings and colors feeding an `item_model`. [Policy](../../policy/paper-items.md#custom-look)

## items-craftengine

A plugin doesn't compile against CraftEngine or call its item manager; its ids are only model ids. Exception: the PR description says CraftEngine integration was asked for. [Policy](../../policy/paper-items.md#custom-look)

## items-lore

New lore follows the shared layout: name in `&a`, body in `&7`, then one line per action such as `&f\uE001&7 a block: Do the thing` or `&eShift+&f\uE000&7 Pick it up`. `\uE000` is the left and `\uE001` the right mouse button; "Left-click" and "Right-click" are not written out. [Policy](../../policy/paper-items.md#lore)

## items-ground-scale

For an item with `max-stack-size: 1` that sets ground scales, `grounditem_max_scale` equals `grounditem_min_scale`. [Policy](../../policy/paper-items.md#on-the-ground-and-in-item-frames)

## items-gui-container

A menu of plugin-built icons opens a virtual container (`MenuType.create`, or `Bukkit.createInventory` with a `DisplayOnlyInventoryHolder`), never a block's inventory, and cancels shift-clicks, drags and other transfers into its slots. [Policy](../../policy/sneakyutils.md#requirements-display-only)

## items-gui-updater

SneakyItems must skip a menu of icons: its holder implements `DisplayOnlyInventoryHolder`, or the plugin registers `registerMenuInventorySkip` once on enable, without matching titles. Inventories that store real items, such as vaults and bags, must not be marked. [Policy](../../policy/sneakyutils.md#requirements-display-only)
