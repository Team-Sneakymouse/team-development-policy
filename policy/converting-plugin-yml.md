# Converting a plugin.yml plugin

Load when a change replaces a plugin's `plugin.yml` with a `paper-plugin.yml`. Players and admins notice nothing: same commands, permissions, data and gameplay. The conversion is a change of its own, without features or refactors beyond the steps below.

[Plugin dependencies](./paper-conventions.md#plugin-dependencies) has the rules for class access and load order. This page is about what a conversion breaks, and how to find it.

## Steps

1. **Build the old jar and keep it** to compare against. Run the [class access](https://github.com/Team-Sneakymouse/ci#class-access) check on the unchanged checkout: its warnings list the plugins whose classes are used without a declaration, its notes the lookups through a class loader. Once the plugin has a `paper-plugin.yml`, the warnings stop the build.
2. **Move the descriptor.** Name, main class, `api-version`, `provides` and permissions, with their defaults, descriptions and children, stay as they are. In `build.gradle.kts`, `filesMatching("plugin.yml")` in `processResources` becomes `paper-plugin.yml`, or the version stays a placeholder.
3. **Register the commands in code**, [below](#commands).
4. **Decide every dependency from the code**, [below](#dependencies).
5. **Look at each lookup by name** (`Class.forName`, `loadClass`, `getMethod`). A plugin with a published artifact gets an import and a declaration instead. [Reflection](./paper-conventions.md#reflection) says which lookups may stay.
6. **Compare old and new** on a local server, [below](#compare).

## Commands

A `paper-plugin.yml` has no commands, and `getCommand(...)` throws in `onEnable`. Register each command first thing in `onEnable` with SneakyUtils' `ExecutorCommand`; the handlers stay as they are. [Its README section](https://github.com/Team-Sneakymouse/SneakyUtils#commands-in-a-paper-plugin) explains the arguments and the traps: a command without a `setExecutor`, handlers that `onEnable` creates later, and the order of the calls.

- Copy name, aliases, permission, description and usage from the old `plugin.yml`. Other plugins, MagicSpells-Data, NPCs and command blocks call commands by name.
- Don't use Paper's `BasicCommand` for this. It loses the usage message, the label that was typed and the suggestions for an empty first argument, and it can take a label from another plugin.
- A plugin that has SneakyUtils only in `softdepend`, or not at all, carries a copy of the class with only the package changed: it has to start without SneakyUtils.
- Compile against the newest SneakyUtils. The server needs that version too, or the plugin doesn't start; for Live, both go into the same release.

## Dependencies

`depend` and `softdepend` gave class access and an order at once. In a `paper-plugin.yml` they are separate, and `required` is `true` when the entry leaves it out. Take each plugin from the old lists, and each one the class access check named, and write its entry from what the code does:

| What the code does with it | Entry |
|---|---|
| Only its commands, its items or `isPluginEnabled`, none of its classes | none |
| Uses its classes, and it is a [base or third-party plugin](./paper-conventions.md#plugin-dependencies) | `load: BEFORE` may stay |
| Uses its classes, but not while starting or stopping | `load: OMIT` |
| Calls it in the constructor, `onLoad`, `onEnable` or `onDisable`, and that can't wait | `load: BEFORE`, with a comment that names the call |
| Uses its classes, and it has a `plugin.yml` itself and calls this plugin while starting or stopping | `load: AFTER`, whatever the rows above say |

- Every entry has `join-classpath: true`, and `required: true` for a plugin from `depend`, `required: false` for all others.
- For the last row, read the startup and shutdown code of each `plugin.yml` plugin you declare: naming it takes away the order it had.

What the code does isn't always visible in `onEnable`:

- **Follow startup and shutdown through every call**: constructors, field initializers, listeners. Some plugins do their shutdown work in a `PluginDisableEvent` handler instead of `onDisable`. Shutdown counts for data too: a plugin that gives items back when it stops has to do so before SneakyCharacterManager stops and saves the characters.
- **A check done once is the easiest thing to miss.** In `onEnable`, `getPlugin` already finds every installed plugin, but one that comes later isn't enabled yet. So `isPluginEnabled`, kept in a field or deciding whether a listener is registered, switches the feature off and nothing says so, and a call after `getPlugin(...) != null` reaches a plugin that hasn't started. Ask `isPluginEnabled` at each use, or set the feature up with SneakyUtils' [`Plugins.whenEnabled`](https://github.com/Team-Sneakymouse/SneakyUtils#other-plugins-without-a-load-order); in a plugin without SneakyUtils, in a task that runs one tick after `onEnable`, when every plugin has started.
- **Load the plugin without each optional plugin.** The JVM may need a class of an absent plugin just to load yours, before any check runs. Put the code that names its classes in a class of its own, and call that only behind the check. The old jar may have this bug already; fix it in a separate commit.
- **Who reacts first.** Two plugins that listen to the same event at the same priority react in the order they were enabled. Where it matters, set the priority if one is free, or keep the order the plugin already had and say so in the comment. Add no new order for it. A possible change is something to try in the game, not a reason to hold the conversion back.

## Compare

Start the old and the new jar on local servers, once with the optional plugins and once without, and compare:

- command labels, aliases, `plugin:label` forms, permissions, usage and suggestions, for an admin, a player without permission and the console
- registered permissions with default and children
- registered listeners, and the names of the files in the data folder
- warnings and errors, up to and including shutdown

Check the new jar for load-order loops with the plugins it will run with, by [lom-release's check](https://github.com/Team-Sneakymouse/lom-release#load-order). Mother Mouse refuses a jar that closes one.

A comparison from outside can't show a feature that a check done too early has switched off, or an `OMIT` that only works because the order happens to fit. Read the code for those two.

Done when: old and new show no difference a player or admin could notice, every `BEFORE` and `AFTER` says what needs it, the build passes with the class access check, no loop appears, and the report lists what only the game can show.
