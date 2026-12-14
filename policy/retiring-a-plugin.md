# Retiring a plugin

Load when a change merges a plugin into another repository, replaces it with a different plugin, renames its artifact id, or retires it with no successor. A finished event plugin counts.

## The rule

A plugin repository that is no longer developed is **archived on GitHub**, and its artifact is **moved out of the `sneakymouse` Maven repository** to the private `archived` repository. Both, every time. An archived repository whose artifact is still in `sneakymouse` lets new builds keep depending on dead code without anyone noticing; after the move, those builds fail and say so.

This covers:

- **Merged:** the code now lives as a module or package of another plugin.
- **Superseded:** a different plugin replaced it.
- **Renamed:** the artifact id changed. The repository usually stays; only the old artifact id is moved.
- **Retired:** removed with no successor, such as an event plugin after the event.

Archiving the repository and moving the artifact are writes outside the repository. Do them only when the current task authorizes retiring the plugin ([core policy](./core.md#authorization-forms)). A task that only merges the code does not authorize archiving the old repository: finish the merge and ask.

## Steps

1. **Find the dependents.** Search the organization for builds that still depend on the artifact:

   ```sh
   gh search code "team-sneakymouse:<artifact-id>:" --owner Team-Sneakymouse
   ```

   Every hit in a build file of a repository that is not itself archived must be removed, or pointed at the successor, before step 4. Do not move the artifact while something still depends on it.
2. **Archive the repository** (not for a rename that keeps the repository). Set its description first, then archive it:

   ```sh
   gh repo edit Team-Sneakymouse/<Repo> --description "Archived: merged into Team-Sneakymouse/<X> (module: <y>)"
   gh repo archive Team-Sneakymouse/<Repo> --yes
   ```

   The description starts with one of:
   - `Archived: merged into Team-Sneakymouse/<X> (module: <y>)`
   - `Archived: superseded by Team-Sneakymouse/<X>`
   - `Archived: retired, no successor`

   Read the repository back (`gh repo view Team-Sneakymouse/<Repo> --json isArchived,description`) to confirm.
3. **Update lom-knowledge.** In `plugins/catalog.yml`, add a note to the plugin's entry that starts `Retired:` or `Merged into <X>` with the date and that the repository is archived, and the same on its page in `plugins/` if it has one. For a merge, the successor's entry says what it absorbed.
4. **Move the Maven artifact.** Developer tokens are read-only, so the move runs as the manual workflow [Archive a Maven artifact](https://github.com/Team-Sneakymouse/ci/actions/workflows/maven-archive.yml) in the ci repository ([how it works](https://github.com/Team-Sneakymouse/ci#archiving-a-maven-artifact)). Run it once as a dry run, check the listed versions, then run it again with `dry-run` off and `no-dependents` ticked. For a rename, `artifact-id` is the old id and `successor` the new one.

   The jars are backed up nowhere else; the workflow copies and verifies every file before it deletes anything. Do not move, copy or delete Maven files any other way.

## After the move

Nothing reads `archived` except the publishing token: builds of the archived repository's old commits fail, and so does any build that still depends on the artifact. That is intended. If a build fails because a dependency was archived, depend on the successor instead. Do not ask for read access to `archived` to make the old dependency work.
