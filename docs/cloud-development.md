# Cloud development

## Prepare the environment

Connect the Codex Cloud environment to `jlundycom/deduction-lab`. Use Node 24
with npm and allow package registry access during installation. Run the
following from the repository root as the install command once the branch
containing this script is available.

```sh
sh scripts/cloud-setup.sh
```

The script installs the lockfile, including development dependencies. Run it
again after lockfile changes. It replaces the checkout's local `node_modules`.
No application secrets are needed. Keep GitHub credentials out of the script.

Smoke-test a fresh environment with `npm run check` and `npm run build`.
For UI work, use `npm run dev` and the environment's preview if available.
Record any interactions that could not be verified.

## Take a task from issue to review

1. Use the feature, bug or puzzle form under **Issues → New issue**.
   Include a concrete acceptance test. Refer to the issue in the task.
2. Read [AGENTS.md](../AGENTS.md). Use a clean worktree and a dedicated
   `codex/<short-description>` branch per task. Continue on the existing
   branch for PR revisions. For a new task, for example, run

   ```sh
   git fetch origin main
   git switch --no-track -c codex/add-distance-clue origin/main
   git status -sb
   ```

3. Implement the change, update tests and documentation, then run
   `npm run check` and `npm run build`. Stage and inspect just the intended
   files. Commit on the task branch and push that branch by name.
4. Open a draft PR targeting `main`. Include verification results and risks.
   The **Verify Deduction Lab** job runs on PRs to main and pushes to main.
   It installs dependencies, checks lint and types, verifies engine isolation,
   runs Vitest and builds the app. It has read-only repository access.
5. Stop for a human. The maintainer checks the diff, results and commit SHA,
   and marks the PR ready for review. With a separate reviewer, obtain an
   approving GitHub review. If the sole maintainer is the PR author, GitHub
   prevents self-approval. The maintainer must explicitly record approval in
   a PR comment identifying the latest commit, then merge manually.
6. Any new commit invalidates earlier approval. Repeat CI and human review.
   Agents must never approve, merge, queue a merge or push to main.

## What GitHub enforces

These files define the team process and run checks. They do not change
repository settings. A comment is an audit record and cannot satisfy a
GitHub required-review rule.

For server-side enforcement, configure an active branch ruleset for `main`
requiring a PR and the **Verify Deduction Lab** check after its first run.
Block force pushes and deletion. When a separate eligible human reviewer is
available, require at least one approval and dismiss stale approvals. Avoid
bypass grants. Requiring an independent review while the sole eligible
reviewer authors every PR would block those PRs.

An agent using the maintainer's credentials shares the maintainer's GitHub
identity. For strict separation, keep merge authority with the human and
use a separate restricted identity for automation.
