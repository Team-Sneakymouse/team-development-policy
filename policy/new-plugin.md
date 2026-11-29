# Starting a new plugin

Every new Paper plugin starts from the current [EmptyPlugin](https://github.com/Team-Sneakymouse/EmptyPlugin) template. A plugin made from an old copy starts life with outdated team-policy stubs and build setup, and nothing updates those afterwards except the [stub check](./stub-check.md).

## Steps

1. **Start from the current template.** Either create the repository on GitHub from the template (`gh repo create Team-Sneakymouse/<Name> --private --template Team-Sneakymouse/EmptyPlugin`, private as [core policy](./core.md) requires), or update your local EmptyPlugin checkout with `git pull --ff-only` before copying it. Also pull this policy checkout, so the stub check below compares against the current stubs.
2. **Rename with the template's script.** Run `bash scripts/rename-template.sh <PluginName> [plugin-id]` and review the staged result. Do not rename by copying files and replacing names by hand: the script also removes template-only files and instruction blocks, and points the GitHub URLs and publish check at the real repository.
3. **If the script refuses a stale copy, update and start over.** The script compares the copy with the template's current `main` on GitHub and stops when they differ. Pull the template and copy again. Pass `--skip-template-check` only when the developer confirms the differences are their own deliberate edits made before renaming, and say so in the report.
4. **Finish the setup by hand.** Follow the list the script prints (description, Infisical secrets for private repositories, `./gradlew check`), then run the [stub check](./stub-check.md) against the new repository before the first commit.

## Changing the template

A change that every new plugin should get belongs in EmptyPlugin, not in each plugin's first commit. Projects that already exist pick up stub changes through the stub check; other template changes reach them only through [With your next change](./next-change.md) entries.
