# Team development policy

Shared Team-Sneakymouse / rawb.tv development policy and an agent-assisted development lifecycle (ADLC), independent of a particular agent. Enrolled projects point at a sibling checkout of this repository (see adapters); they do not supersede local instructions until that bootstrap is present.

## Start here

Agents in enrolled projects: read the documents below whose condition matches the change. Do not load the rest.

**Every implementation task**

- [Core policy](policy/core.md): scope, authorization forms, instruction conflicts, and evidence. Reread it whenever authorization or risk is unclear.
- [With your next change](policy/next-change.md): small one-time migrations to apply to the repository together with the change you are making.
- [Stub check](policy/stub-check.md): confirm the project's bootstrap stubs and pointer still match the canonical ones, so it keeps following this policy as it changes.

**Read when the change…**

- …creates a new plugin repository: [Starting a new plugin](policy/new-plugin.md) (current EmptyPlugin, rename script, stale-copy refusals).
- …merges a plugin into another repository, replaces it, renames its artifact id, or retires it: [Retiring a plugin](policy/retiring-a-plugin.md) (archive the repository, move the Maven artifact with the ci workflow, dependents check, lom-knowledge note).
- …replaces a plugin's `plugin.yml` with a `paper-plugin.yml`: [Converting a plugin.yml plugin](policy/converting-plugin-yml.md) (commands in code, class access and load order from the code, what to compare).
- …fails to build with 401 or 403 from `maven.sneakyrp.com` or cannot find a team artifact, adds or bumps a dependency on a team artifact, or adds a CI workflow that builds with Gradle: [Maven access](policy/maven-access.md) (how builds get their read token, what to do when it is missing, what never goes into a build file, which version to pick).
- …changes behaviour, or you need to classify its risk or decide on checks and tests: [Scope and testing](policy/scope-and-testing.md) (proportional verification, risk examples, test implementation).
- …is nontrivial or multi-step: [Development workflow](workflows/development.md) (lightweight stages, risk gates, nontrivial evidence shape).
- …ends in a pull request: [Pull requests](policy/pull-requests.md) (PR body template: summary view, before-and-after evidence, merge danger).
- …touches a Paper plugin at all: [Paper plugin conventions](policy/paper-conventions.md) (threads, reload, dependencies on other plugins, public hooks, stable ids, docs).
- …is a substantial Paper feature, adds persistent world state, or spans components or plugins: [Paper plugin maintainability](policy/paper-plugin-maintainability.md) (feature boundaries, lifecycle ownership, cross-plugin contracts, config review). Also read its [Java / Kotlin section](policy/paper-plugin-maintainability.md#language-java-and-kotlin) when starting a plugin, adding sources in a new language, converting code, or shaping an API other plugins call.
- …adds, changes or reads database tables, or calls SneakyDB: [Database migrations](policy/database-migrations.md) (numbered scripts in the jar, strict versions and rollouts, changes that span plugins, tests, adopting migrations).
- …adds movement/area/click/break triggers, per-player timed behavior, carried-item reactions or crime reporting: [Shared triggers and passive replacement](policy/sneakyutils.md#shared-triggers-and-passive-replacement).
- …adds or reworks a gameplay moment the admins would want on record (a unique thing changes hands, something done to another player, a milestone, in-character speech): [Reporting gameplay events](policy/sneakyutils.md#reporting-gameplay-events) (`ChronicleEvent`: when to report, type ids, speech).
- …adds or shares Paper util or manager code, or builds a display-only GUI inventory: [SneakyUtils](policy/sneakyutils.md) (when to use and contribute shared utilities; [display-only GUI inventories](policy/sneakyutils.md#display-only-gui-inventories): virtual containers + SneakyItems updater skip).
- …adds an item a player can hold, or involves custom item looks, resource packs or ItemDisplay: [Paper items / packs / ItemDisplay](policy/paper-items.md) ([adding a magic item](policy/paper-items.md#adding-a-magic-item) step by step, [lore](policy/paper-items.md#lore) with the click symbols, [ground and item-frame look and size](policy/paper-items.md#on-the-ground-and-in-item-frames), `item_model` looks, `magicspells:magicitem` place/use identity, server packs without plugin hosting, place defaults).
- …puts models on players (back items, hats over the head slot): [SneakyCosmetics](policy/sneakycosmetics.md) (riding displays; cross-plugin Kotlin API shape).
- …stores or reads **generic player / character / global** numbers or strings (or replaces Magics `VariableManager` for that): [SneakyVariables](policy/sneakyvariables.md) (shared PostgreSQL-backed variables; not Magics-only).
- …lets players switch something on or off for themselves, or keeps any other per-player or per-character preference, or adds a More menu setting: [Player settings](policy/sneakyvariables.md#player-settings) (declared in SneakyVariables by the owning plugin; never PDC, YAML or reflection).
- …is under review, or started as a pack-only or model-id ask: [Diff scope (review)](review/diff-scope.md) (judgement for asks that grew into APIs or services).

**Optional skills** (load only when relevant; not installed by this repository)

- [Efficiency-review skill](skills/efficiency-review/SKILL.md): Minecraft/Paper and JVM hot-path reviews.
- [SneakySlideDecks authoring skill](skills/sneakyslidedecks-authoring/SKILL.md): illustrated slide decks built locally to a PDF whose art and colours are all Minecraft map colours, for SneakySlideDecks map screens.

**About this repository**

- [Adapter design](adapters/README.md): discovery adapters and sibling-checkout source of truth.
- [Installer design](installer/DESIGN.md): pointer + bootstrap enrollment; `installer/sync-stubs.ps1` or `installer/sync-stubs.sh` rewrites the stubs in enrolled projects (dry run by default).
- [Project context example](examples/project-context.md): local facts, not duplicated team policy.
- [Rules for the PR reviewer](review/README.md): what the automatic reviewer checks in enrolled repositories. When you change a page in `policy/`, update the rules in `review/rules/` that link to it in the same PR.
- [Review scenarios](review/scenarios.md): human/agent behavioral acceptance checks.
- [Approval checklist](review/approval.md): pilot vs general enrollment gates.

## Boundaries

Enrolled plugin repositories carry `.team-policy/pointer.json` and the bootstrap stubs from `adapters/examples/`, written by `installer/sync-stubs.ps1` or `installer/sync-stubs.sh`. Nothing is installed into developer memory or org Hermes profiles. No runtime agent tests or cross-platform installer tests have been performed. No upstream skills are copied; licensing and skill selection remain review items. No license is selected yet: do not assume permission for external redistribution.

**Agent status**

- **Design targets with docs retrieved:** Hermes, Cursor, Codex — adapters drafted; not conformance-verified.
- **Design-scope, validation blocked:** Claude Code, Antigravity — included in design only until fresh-session validation succeeds.
- Developer OSes and supported product versions are not yet specified.

A shared policy governs *when* to use a procedure; optional skills explain *how*. Skills must not introduce unconditional test or approval requirements that contradict the approved policy. Repository files continue to own build commands, architecture constraints, target versions, and explicit local exceptions.
