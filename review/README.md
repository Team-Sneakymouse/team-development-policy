# Rules for the PR reviewer

The organization's automatic PR reviewer (`MotherMouse`) reports changed lines that break a rule in [`rules/`](rules/), in repositories that have `.team-policy/pointer.json`. Violations are minor and don't block a merge, unless the violation itself causes a real defect.

The pages in [`policy/`](../policy/) are the source of truth. The rule files are a short extract for a reader who has only the diff, the PR's title and description, and a read-only checkout.

## Which rules apply: `reviewer.json`

- `version` is 1. It changes only when the format does.
- `rules` lists the rule files, most important first. When they don't fit in what the reviewer accepts, files are dropped whole from the end.
- `file` is a path from the root of this repository.
- `when` lists globs for paths from the root of the reviewed repository. The file applies when one changed file matches one glob. `*` stays within a folder and `**` spans any number of folders, including none, as in Node's `path.posix.matchesGlob`.

## Writing a rule

- **Decidable:** someone with only the diff and that repository can answer yes or no. Name the sign to look for in the code. What needs another repository, a running server or a conversation ends up as "possible, not confirmed", and matters of taste are ignored, so leave them out. Rules about process (PR bodies, commits, authorization) don't belong here either.
- **Id:** the heading, `<file name>-<short-name>`. Review comments link to it, so keep it once merged.
- **Text:** first one sentence that states the rule by itself, because the reviewer must quote the exact words it applies. Then details and all exceptions, which it checks before it reports, then a link to the policy section it comes from. A rule adds nothing the policy doesn't say.
- **In step:** a change to a policy section changes the rules that link to it in the same PR. `git grep -n "<page>.md" review/rules` finds them.

`node review/check-rules.mjs` checks the manifest, the ids, that every linked section exists, and the sizes (6 KB per file, 24 KB together, because every review pays for reading them). CI runs it on every PR.
