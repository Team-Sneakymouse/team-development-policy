# Build and Maven

For Gradle files, GitHub workflows and plugin descriptors. "Team artifacts" are `io.github.team-sneakymouse:*`.

## build-maven-url

Build files and workflows use `https://maven.sneakyrp.com/sneakymouse`, not the old `/releases`. [Policy](../../policy/next-change.md#maven-repository-url-releases-becomes-sneakymouse)

## build-credentials

No file in the repository holds or passes credentials for reading `maven.sneakyrp.com`; builds get them from outside. Exception: the credentials block of the publishing repository `sneakyrp`. [Policy](../../policy/maven-access.md#how-builds-authenticate)

## build-artifact-source

Team artifacts are resolved from that Maven server, not from `mavenLocal()`, `files(...)` or a jar in the repository. [Policy](../../policy/maven-access.md#a-build-fails-with-401-or-403)

## build-shared-workflow

A workflow that builds with Gradle calls the shared workflow of `Team-Sneakymouse/ci`; a GitHub-hosted runner can't resolve team artifacts. Exception: builds that use no team artifact. [Policy](../../policy/maven-access.md#ci)

## build-runtime-dependency

A team plugin used from code is a `compileOnly` dependency (`testImplementation` for tests), not bundled, and is declared in the plugin descriptor: in `paper-plugin.yml` under `dependencies: server:` with `join-classpath: true`, in `plugin.yml` under `depend` or `softdepend`. This is about plugins: a library that isn't one may be bundled. [Policy](../../policy/sneakyutils.md#use-consumer-plugins)

## build-second-language

Adding Kotlin to a plugin that is all Java, or Java to one that is all Kotlin, needs a concrete reason in the PR description. [Policy](../../policy/paper-plugin-maintainability.md#language-java-and-kotlin)
