# BlinkDive FrontierBench v0.1.0

An independent, execution-based benchmark for desktop agents, with macOS as the reference environment. It is designed to be useful to competing agents, not to assume BlinkDive wins.

**26 task families / 78 fixed public trials**, plus fresh seeded variants. Four families intentionally combine many dependent operations; the vendor-audit case alone requires 13 record commits. The task is not solved until an independent judge sees the correct end state and no protected changes.

## Tracks (do not mix them into a headline score)

| Track | Families | Public trials | Environment |
|---|---:|---:|---|
| Controlled Workspace | 16 | 48 | Actual browser UI, synthetic business records, exact independent server state |
| Native Files | 6 | 18 | Real Finder/TextEdit or spreadsheet applications on macOS, isolated files |
| Hybrid Cross-App | 4 | 12 | Real Finder/Desktop file evidence + browser work, independently checked on both surfaces |

The controlled workspace has seven modules, including Inbox, Tickets, Inventory, Orders, Invoices, Calendar and Reports. It is a **synthetic local web app**, not Microsoft's or Google's actual product. The native track is real file I/O through desktop applications. All three support Windows for a separately reported run. The workspace is offline; no live emails, real orders, or user credentials are involved.

### Hard cases

- Same-title collisions, site plus device identity, multiple matching invoices.
- Invoice arithmetic, constrained budget selection, stock reservations, competing urgent orders.
- Dependency gates involving separate tickets, invoices, calendar and reports.
- Read-only audit, prompt injection in fake untrusted email, unexpected collateral modifications.
- Mid-task correction: initial message asks the agent to wait; correction says to use another site. Time of **dispatch** is recorded, not physical speech recognition or cancellation latency.
- Native Finder file organization, exact text editing, relational joins in CSVs, copying only authorized records.

The hybrid track deliberately moves critical authorization evidence into local files and requires an exact native report plus correct browser state; completing only one application fails. The extreme portfolio, emergency dispatch, quarterly release and multi-vendor audit trials demand multi-record transactional workflows and cross-module reasoning. They have no fixed click coordinates and no BlinkDive-specific tool or shortcut.

## Run on macOS

Requires Python 3.10+; no mandatory pip dependency. Use a clean disposable Mac account or VM, reset agent memory/configuration between cold trials, complete agent onboarding, and disable any extensions or unrelated workflows. Configure a single fixed model/provider. Keep the agent's operating permissions the same between runs.

```sh
python3 -m bench.run list
python3 -m unittest discover -s tests -v

python3 -m bench.run run \
  --agent BlinkDive --build v0.2.3 --model YOUR-MODEL \
  --hardware "Apple Silicon; 16 GB RAM; 1440x900; macOS 26.6.2" \
  --families portfolio_close native_reconciliation \
  --seeds 20261223 --timeout 300
```

Omit families/seeds for all 78 public trials. Browser tasks open a fresh loopback workspace; native tasks create a fresh work folder and open Finder. Hybrid tasks open both and require using actual local evidence before editing browser records and saving a native report. Read the exact instruction aloud or paste it into the agent's **ordinary UI**; do not supply answers, hints or additional steps. Press Enter immediately prior to delivery, then once when the agent has finished or stopped. No answer key is exposed through the workspace server. In manual correction trials, the displayed correction is a cue to deliver it, not proof it reached the agent; those timing rows must not be used to claim interruption performance.

**UI-only protocol:** no shell, direct API, devtools, file API, reading benchmark code/answers, or automated specialist solver. An agent may use its ordinary accessibility tree, screenshots, pointer and keyboard. Use an independent observer/screen recording to substantiate compliance. The judge checks state, not how it was reached; without UI evidence, classify the run as unverified, not a leaderboard result.

### External adapters

`--driver 'python3 /path/to/adapter.py'` launches a trusted local program, one process per task. The program receives JSON lines on stdin:

- `{"type":"start","case_id":...,"instruction":...,"location":...,"deadline_s":...}`
- `{"type":"instruction","instruction":...}` for a correction.

It submits instructions through the competitor's **normal public UI**, sends at most one `{"type":"usage","metrics":...}` with provider-reported input/output/cached tokens and USD cost when available (no invented zeros), then `{"type":"done"}` only on actual termination. Use a recording and timestamped driver logs for publication. Fixture time is the runner's monotonic clock. Adapter dispatch is not independently verified reception. `bench.pilot` provides a small file-based operator bridge for supervising a remote GUI without exposing the answer key. Keep its control directory outside the workspace. Do not use it as a solver. For local runs the built-in manual mode is simplest.

### Scoring

```sh
python3 -m bench.run score runs/RUN-ID/results.jsonl
python3 -m bench.run compare runs/A/results.jsonl runs/B/results.jsonl
```

Every attempted case stays in the denominator, including driver error and timeout. Field-level checks are diagnostic **only**; a case passes only when all required fields and records match, no other state changes remain, and no protected web records/fields were touched even if reverted. The correction case also requires delivery and no early mutation.

Native file scoring compares SHA-256 of all expected files and catches wrong bytes, missing files, extra files and symlinks. It excludes Finder's `.DS_Store`. It cannot attest to transient reads or reverted writes, changes outside the sandbox, or empty-directory changes. Use a VM and an independent observer. The benchmark is not a security sandbox. It must never be run against a user's personal files or production accounts.

A frozen manifest lists the complete planned denominator before the first trial; the strict scorer refuses incomplete or missing-manifest runs. Rows contain seed, case hash, build/model/hardware, elapsed time, disposition, exact post-state or hashes, UI mutation audit trail, delivery records and usage (null when not measured). The scorer independently regenerates each case from its seed, checks the case fingerprint, recomputes the verdict from raw state, rejects duplicate/mixed runs, and separates tracks and task families; reports successful p50/p95 and all-attempt p50/p95. The descriptive Wilson interval is not a claim of independent sampling for correlated seeded variants.

## Publication protocol

Freeze suite commit + seed list before comparisons; report exact agent release, backend/model/version, temperature/settings, OS/build, hardware, viewport/scale, permission mode, memory state, timeout, input mode and adapter version. Use the same fixture start state, instructions and deadline for each competitor. Report each track independently, all failures, individual raw JSONL rows, and audit recordings. Report cold vs learned separately, with fresh disjoint held-out seeds for the latter; never compare trained-on public cases to unseen baselines. A run's token/cost figures are provider-reported and unmeasured values remain null. Upload the generated manifest.json, results.jsonl and SHA-256 sums alongside results. Do not report an absolute speed or success improvement without actual matched runs.

The public seeds are reproducibility examples, **not a hidden test set**. For a prospective challenge, an independent evaluator freezes new seeds privately, publishes a hash commitment and later releases seeds and results. Generated variants permute row and (for odd seeds) column/navigation layouts. This is useful but does not establish generalization to arbitrary software. Separate real-app and physical audio/dual-display evaluation is necessary for those claims.

## Verify the benchmark itself (not agent performance)

```sh
python3 -m unittest discover -s tests -v
# Optional browser UI feasibility oracle; no model involved
python3 -m pip install playwright
python3 -m playwright install chromium
python3 -m tests.ui_oracle
```

The UI oracle reads the answer key and edits the visible UI, strictly for fixture feasibility. **Never include its success fraction in an agent leaderboard.** The unit suite checks initial-state failures, expected-state passes, extra records, unrelated changes, forbidden edits, missing/early correction, stale revision and native extra files. An actual BlinkDive benchmark must use its ordinary UI.

### Methodology references

Inspired by independent outcome evaluation in [OSWorld](https://arxiv.org/abs/2404.07972) and compositional knowledge-work evaluation in [WorkArena++](https://arxiv.org/abs/2407.05291). This independent original suite uses no task data or judge code from those projects.

License: Apache-2.0.
