# Build and Maven

For Gradle files, GitHub workflows and plugin descriptors. "Team artifacts" are `io.github.team-sneakymouse:*`.

## build-maven-url

Build files and workflows use `https://maven.sneakyrp.com/sneakymouse`, not the old `/releases`. [Policy](../../policy/maven-access.md#how-builds-authenticate)

## build-credentials

No file in the repository holds or passes credentials for reading `maven.sneakyrp.com`; builds get them from outside. Exception: the credentials block of the publishing repository `sneakyrp`. [Policy](../../policy/maven-access.md#how-builds-authenticate)

## build-artifact-source

Team artifacts are resolved from that Maven server, not from `mavenLocal()`, `files(...)` or a jar in the repository. [Policy](../../policy/maven-access.md#a-build-fails-with-401-or-403)

## build-shared-workflow

A workflow that builds with Gradle calls the shared workflow of `Team-Sneakymouse/ci`; a GitHub-hosted runner can't resolve team artifacts. Exception: builds that use no team artifact. [Policy](../../policy/maven-access.md#ci)

## build-runtime-dependency

A team plugin used from code is a `compileOnly` dependency (`testImplementation` for tests), not bundled, and is declared in `paper-plugin.yml` under `dependencies: server:` with `join-classpath: true` (in a plugin that still has a `plugin.yml`: under `depend` or `softdepend`). A plugin whose classes are looked up with a plain `Class.forName("...")` is declared there too. This is about plugins: a library that isn't one may be bundled. [Policy](../../policy/sneakyutils.md#use-consumer-plugins), [dependencies](../../policy/paper-conventions.md#plugin-dependencies)

## build-descriptor

A new plugin has a `paper-plugin.yml`, not a `plugin.yml`. [Policy](../../policy/paper-conventions.md#plugin-dependencies)

## build-load-order

In `paper-plugin.yml`, a new or changed entry for another team feature plugin has `load: OMIT` (or no `load`) and `required: false`. `load: BEFORE` needs a use of the other plugin in the constructor, `onLoad`, `onEnable` or `onDisable` (a call, a placeholder it fills, data it has to take back), and a comment that names it. A base plugin has no `BEFORE` for a feature plugin. Exceptions: the base plugins SneakyUtils, SneakyDB, SneakyVariables, SneakyItems, SneakyCharacterManager, SneakyDiagnostics and SneakyEconomy, and third-party plugins, may be `BEFORE` and required; a plugin this one can't work without may be required; `load: AFTER` is right for a plugin with a `plugin.yml` that needs this one at startup or shutdown. Converting a `plugin.yml` is not asked for in another change. [Policy](../../policy/paper-conventions.md#plugin-dependencies)
