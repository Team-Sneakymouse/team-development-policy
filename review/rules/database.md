# Database migrations

For the numbered SQL scripts a plugin ships in its jar under `db/migrations/`. "Merged" means the script exists on the base branch.

## database-merged-script

A merged script is never edited, renamed or deleted, not even its whitespace or a comment: SneakyDB compares checksums and the plugin stops loading. A fix is a new script. [Policy](../../policy/database-migrations.md#writing-a-script)

## database-numbering

Scripts are named `V<number>__<name>.sql`, start at 1 and have no gaps or duplicates, counting the merged ones. [Policy](../../policy/database-migrations.md#how-it-works)

## database-transactions

A script has no transaction control (`BEGIN;`, `COMMIT`, `ROLLBACK`) and nothing that can't run inside a transaction, such as `CREATE INDEX CONCURRENTLY`. SneakyDB wraps each script in one transaction. `BEGIN ... END` inside a function body is fine. [Policy](../../policy/database-migrations.md#writing-a-script)

## database-existing-rows

A script works on tables that already hold rows: a `NOT NULL` column, or a constraint that existing rows could break, comes with a default or a backfill in the same script. Exceptions: tables created in the same script; constraints that existing rows can't break, such as a check on a new nullable column or a foreign key put back after a retype. [Policy](../../policy/database-migrations.md#writing-a-script)

## database-own-tables

A script changes only its own plugin's tables, the ones that plugin's scripts create, and never creates or drops a schema. Exception: a plugin that takes over another plugin's tables does so in a script. [Policy](../../policy/database-migrations.md#writing-a-script)

## database-requires

A script that uses a table none of its plugin's scripts create, for example in a foreign key, declares the owning plugin in its top comment block: `-- requires: <plugin id> >= <version>`, or `-- requires-if-present: ...` when that plugin is optional. [Policy](../../policy/database-migrations.md#changes-that-span-plugins)

## database-test

A plugin's first script comes with a test that applies all its scripts in order to an empty PostgreSQL and then exercises the store, without a shared or production database. [Policy](../../policy/database-migrations.md#tests)
