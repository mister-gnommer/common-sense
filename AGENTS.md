# Common Sense

## Scope and design

- Follow the active milestone in [README.md](README.md) and the active OpenSpec change.
- Treat the [design handoff](docs/common-sense-design/README.md) as the approved visual baseline. Read the relevant HTML and inspect the previews before planning or implementing UI. Match the layout, controls, labels, and styling for features in scope. Agree on material visual departures with the user and record them in the active OpenSpec change before implementing them.
- During verification, compare screenshots of the running UI with the matching handoff previews. Report differences and mark visual verification pending if a running build is unavailable.
- Keep sensor features offline and ad-free. Store preferences and saved calibrations on-device with Zustand and MMKV.
- Write Polish translations without diacritics. See [Polish copy](README.md#polish-copy).
- Check whether each sensor is available on the device before reading it.

## Mobile development

- Check the installed Expo SDK and read its version-matched docs before using Expo, EAS, or React Native APIs.
- Use Expo Router for navigation. Keep components and sensor logic outside the route directory.
- Configure generated native projects through Expo app config and config plugins.
- Use predictable sensor readings in Maestro to test navigation and calibration recall. Verify real sensor behavior on a physical Android phone. The maintainer has no iOS device. Physical iOS testing is optional when a device is available.

## OpenSpec workflow

1. **Propose and plan.** Create the change branch with `git switch -c <change>`. Use `/opsx:explore` when the problem is fuzzy. Run `/opsx:propose <change>` to write the proposal, specs, optional design, and tasks. Review the artifacts for gaps, scenarios, testability, and scope.
2. **Lightweight spec review.** The human skims the problem, scope, definition of done, and design, then edits or gives feedback. Commit the reviewed planning artifacts.
3. **Apply.** Run `/opsx:apply`, implement the change, and tick completed tasks. Make logical commits and get tests, lint, and typecheck passing.
4. **Verify and review.** Run `/opsx:verify` for completeness, correctness, and coherence. Get an independent agent code review. Fix findings, then rerun the checks and verification. Resolve every critical finding and fix or justify each warning. Commit and open a PR with the proposal summary, spec delta, and verification results.
5. **Handle human PR review.** The human reviews the code and leaves feedback in the PR. Resolve the feedback and use `openspec-reconcile` to keep the active change artifacts aligned with the fixes. Verify, push, and reply with the fixes and spec impact. The human reviews the fixes and resolves ambiguities. Keep the change active until approval.
6. **Verify and archive.** Run `/opsx:verify` again, then `/opsx:archive` to sync the specs and archive the change. Commit the archive on the PR branch before merging.

Commit, push, open PRs, and post replies only when authorized by the user.

## OpenSpec mental model

- The human owns intent. The agent owns synchronization.
- Code is the product. Specs are its behavioral contract.
- `openspec/specs/` holds accepted behavior. `openspec/changes/` holds work in progress.
- Fix incorrect code against the spec. Change the spec when the intended behavior changes.
- Keep human-only work out of `tasks.md`.
