# Converting a plugin.yml plugin

Load when a change replaces a plugin's `plugin.yml` with a `paper-plugin.yml`. Players and admins notice nothing: same commands, permissions, data and gameplay. The conversion is a change of its own, without features or refactors in it.

[Plugin dependencies](./paper-conventions.md#plugin-dependencies) has the rules for class access and load order. This page is about what a conversion breaks, and how to find it.

## Steps

1. **Build the old jar and keep it** to compare against. Run the [class access](https://github.com/Team-Sneakymouse/ci#class-access) check on it: its warnings list the plugins whose classes are used without a declaration. Once the plugin has a `paper-plugin.yml`, they stop the build.
2. **Move the descriptor.** Name, main class, `api-version`, `provides` and permissions, with their defaults, descriptions and children, stay as they are. In `build.gradle.kts`, `filesMatching("plugin.yml")` in `processResources` becomes `paper-plugin.yml`, or the version stays a placeholder.
3. **Register the commands in code**, [below](#commands).
4. **Decide every dependency from the code**, [below](#dependencies).
5. **Look at each lookup by name** (`Class.forName`, `loadClass`, `getMethod`). A plugin with a published artifact gets an import and a declaration instead ([Reflection](./paper-conventions.md#reflection)).
6. **Compare old and new** on a local server, [below](#compare).

## Commands

Paper ignores `commands:` in a `paper-plugin.yml`, and `getCommand(...)` throws during `onEnable`. Register each command first thing in `onEnable` with SneakyUtils' `ExecutorCommand`; the handlers stay as they are. [Its README section](https://github.com/Team-Sneakymouse/SneakyUtils#commands-in-a-paper-plugin) explains the arguments and the traps: a command without a `setExecutor`, handlers that `onEnable` creates later, and the order of the calls.

- Copy name, aliases, permission, description and usage from the old `plugin.yml`. Other plugins, MagicSpells-Data, NPCs and command blocks call commands by name.
- Don't use Paper's `BasicCommand` for this. It loses the usage message, the label that was typed and the suggestions for an empty first argument, and it can take a label from another plugin.
- A plugin that doesn't depend on SneakyUtils carries a copy of the class with only the package changed, rather than a new dependency.
- The server needs a SneakyUtils that has the class (`2026.12.28-5918c5e2eafe` or newer), or the plugin doesn't start. For Live, both go into the same release.

## Dependencies

`depend` and `softdepend` gave class access and an order at once. Now each plugin gets its own decision:

| What the code does | Entry |
|---|---|
| Uses none of its classes, only its commands, items or `isPluginEnabled` | none |
| Uses its classes while the server runs | `load: OMIT`, `join-classpath: true` |
| Calls it in the constructor, `onLoad`, `onEnable` or `onDisable` | `load: BEFORE`, with a comment that names the call |
| It has a `plugin.yml` itself and needs this plugin while starting or stopping | `load: AFTER` |

What the code calls isn't always visible in `onEnable` itself:

- **Follow startup and shutdown through every call**, constructors, field initializers and listeners included. Shutdown counts for data too: a plugin that gives items back in `onDisable` has to do so before SneakyCharacterManager saves the characters in its own.
- **A check done once is the easiest thing to miss.** `isPluginEnabled` or `getPlugin` in `onEnable`, kept in a field or deciding whether a listener is registered, now runs before the other plugin is there. The feature is off and nothing says so. Ask at each use, or use `Plugins.whenEnabled`. Log lines such as "X found" have the same problem.
- **Load the plugin without each optional plugin.** The JVM may need a class of an absent plugin just to load yours, before any enabled check runs. Put the code that names its classes in a class of its own, and call that only behind the check. The old jar may have this bug already; fix it in a separate commit.
- **Who reacts first.** Two plugins that listen to the same event at the same priority react in the order they were enabled. Where it matters, set the priority if one is free, or keep the order the plugin already had and say so in the comment. Add no new order for it. A possible change is something to try in the game, not a reason to hold the conversion back.

## Compare

Start the old and the new jar on local servers, once with the optional plugins and once without, and compare:

- command labels, aliases, `plugin:label` forms, permissions, usage and suggestions, for an admin, a player without permission and the console
- registered permissions with default and children
- registered listeners, and the names of the files in the data folder
- warnings and errors, up to and including shutdown

A comparison from outside can't show a feature that a check done too early has switched off, or an `OMIT` that only works because the order happens to fit. Read the code for those two.

Done when: old and new show no difference a player or admin could notice, every `BEFORE` and `AFTER` says what needs it, the build passes with the class access check, and the report lists what only the game can show.
