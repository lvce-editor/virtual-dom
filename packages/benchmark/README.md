# Virtual DOM benchmark

This package runs Krausest-style table operations in Chromium with Playwright.
The timed region starts immediately before the virtual DOM diff and ends after
the browser has applied the resulting DOM and layout changes.

From the repository root:

```sh
npm run benchmark
```

The command writes a static report to `packages/benchmark/dist`. By default it
runs five fresh browser processes and reports the median of each operation's
per-run medians. The number of independent runs, warmup samples, and measured
samples can be adjusted with `BENCHMARK_REPEATS`,
`BENCHMARK_WARMUP_ITERATIONS`, and `BENCHMARK_ITERATIONS`.

Alongside the Krausest-style table operations, focused cases measure
`setProps` on 10,000 pre-created elements and native creation of 10,000
detached DOM elements.

## Real-world benchmarks

The Explorer benchmark downloads the explorer-view e2e tests, starts
`@lvce-editor/server`, loads `/tests/_all.html` once using Explorer's
`--reuse-page` mode, applies Explorer's per-test workspace and sidebar reset,
and records browser-wide V8 CPU samples for the page and its workers. The
workload is pinned to the explorer-view `v7.70.1` release and verified against
commit `2dc6be798639d0f7c0cc25b9af7dc631239cea11`:

```sh
npm run benchmark:detailed
```

Before the tests run, the benchmark builds explorer-view's git-ignored
`sample.directory-cache` extension fixture with esbuild. The fixture bundles
`@lvce-editor/api` from `fixture-dependencies/`, which pins the same API and
`@lvce-editor/rpc` versions as explorer-view `v7.70.1`. npm installs that
directory on first use, so the benchmark's own dependency tree does not change
the fixture runtime.

The report is written to `packages/benchmark/dist/detailed-benchmark`. It
includes downloadable Chrome CPU profiles for each execution context, the
slowest e2e tests, and virtual-DOM-related CPU hotspots with unrelated
functions filtered out.

Native browser functions such as `document.createElement` are not virtual DOM
JavaScript frames, so they do not appear as standalone filtered hotspots.
Their sampled cost is included in the inclusive time of a virtual DOM caller
when that caller is present on the stack.

The activity bar benchmark uses the same profiling process with the
activity-bar-worker e2e suite. The workload is pinned to
activity-bar-worker `v7.34.0` at commit
`ff3741b82cd9d9a18f054fac401966194f42be5e`:

```sh
npm run benchmark:activity-bar
```

Its report is written to
`packages/benchmark/dist/activity-bar-benchmark`, which is published as a
separate GitHub Pages route. Tests that cannot pass on the generic benchmark
server, such as those needing bundled extension fixtures, are retained in the
profile and reported as allowed failures. Any other test failure still fails the
benchmark job.

The About benchmark profiles the about-view e2e suite. The workload is pinned
to about-view `v7.43.2` at commit
`f5f32c73e370735b085b0c9ff3d0c65f97955fd1`:

```sh
npm run benchmark:about-view
```

Its report is written to `packages/benchmark/dist/about-view-benchmark` and is
published as a separate GitHub Pages route.

The Title Bar benchmark profiles the title-bar-worker e2e suite. The workload
is pinned to title-bar-worker `v4.36.0` at commit
`82f44b398dd476ac00e0d4076cd4edc6906216ad`:

```sh
npm run benchmark:title-bar
```

Its report is written to `packages/benchmark/dist/title-bar-benchmark` and is
published as a separate GitHub Pages route.

The Status bar and Text search benchmarks follow the same pattern. Each profiles
its view's e2e suite and is published as a separate GitHub Pages route:

```sh
npm run benchmark:status-bar
npm run benchmark:text-search-view
```

| Workload          | Pinned release | Commit                                     | Report                                               |
| ----------------- | -------------- | ------------------------------------------ | ---------------------------------------------------- |
| status-bar-worker | `v3.43.0`      | `fedfe7cbfb9f924beb97c34632ec1eb517c12a9e` | `packages/benchmark/dist/status-bar-benchmark`       |
| text-search-view  | `v1.35.3`      | `ebcf8281b938cb976e6bc0a4e6f3bfdb384b31b7` | `packages/benchmark/dist/text-search-view-benchmark` |

The status bar release is older than `v3.44.0` because the static-server
bundled by `@lvce-editor/server` 0.131.11 predates the language display-name
change, so the later suite's `EditorLanguage` tests fail. The suite's
`item-right-*` tests run on a reused page where earlier tests leave right-side
items behind, and the suite has no command to remove them. They are listed as
allowed failures in `AllowedFailures.ts`.

By default each real-world workload runs in five fresh browser profiles. Each
report shows the run with the median normalized virtual DOM CPU share and
includes the distribution across all runs.

## Renderer message benchmark

The renderer message benchmark runs the pinned Activity Bar, Explorer, About,
Title Bar, Status bar and Text search suites once each and measures the virtual
DOM data received by renderer-process:

```sh
npm run benchmark:renderer-messages
```

The benchmark instruments the renderer-process bundle included in the local
copy of `@lvce-editor/static-server`. It records messages from the
dedicated Renderer Worker and from directly connected view workers in
`globalThis.____receivedMessages`, then retrieves a
JSON-safe copy through Chromium's DevTools Protocol. Host objects such as
`MessagePort` are omitted.

Direct and batched `Viewlet.setDom`, `Viewlet.setDom2`, `Viewlet.setPatches`,
and `Viewlet.setTreePatches` calls are extracted. The reported size is the sum of the
compact JSON representation of each normalized call encoded as UTF-8. This
measures stable, comparable serialized payload bytes; it does not estimate
V8's engine-specific retained heap size.

The report also summarizes every direct and batched renderer command, including
empty patch sets, repeated stylesheet content, and the arrival spacing of
`Viewlet.sendMultiple` render batches. Message timing files are aligned with
the existing all-message files by their message index.

Typed arrays, `ArrayBuffer`s and `DataView`s in captured messages are recorded
as `{ type, byteLength, length, values }`. Typed array elements are listed as
values (`BigInt` as strings, non-finite numbers as `null`). Buffers and
`DataView`s list their bytes. The reported size therefore reflects the content
of these messages.

Each `Viewlet.queueCommands` message is counted as a queued message. A message
is no-change when every command in it is an empty `Viewlet.setPatches` or a
stylesheet identical to the previous content for its id. Stylesheet state is
tracked across direct, batched and queued messages in arrival order. A message
without commands is no-change, and any other command counts as a change. The
report shows the total and no-change counts for each workload.

Each workload in `benchmark-results.json` has a `messages.domRenders` list.
For every kind of view it separates first renders from updates that sent the
complete DOM again, and counts patches. Commands that view workers send
directly to renderer-process with `Viewlet.queueCommands` are included.

The report is written to
`packages/benchmark/dist/renderer-message-benchmark`. Downloadable JSON files
contain all JSON-safe renderer messages and the filtered virtual DOM calls for
each workload.

The explorer workload restores `accessibility.enabled` to its default before
each test. Settings persist on the reused page, and explorer-view's
accessibility-disabled test would otherwise break later aria tests.

For local development, `EXPLORER_VIEW_PATH`, `ACTIVITY_BAR_WORKER_PATH`,
`ABOUT_VIEW_PATH`, `TITLE_BAR_WORKER_PATH`, `STATUS_BAR_WORKER_PATH`, and
`TEXT_SEARCH_VIEW_PATH` can point at existing checkouts.
`EXPLORER_VIEW_REF`, `ACTIVITY_BAR_WORKER_REF`, `ABOUT_VIEW_REF`, and
`TITLE_BAR_WORKER_REF`, `STATUS_BAR_WORKER_REF`, and `TEXT_SEARCH_VIEW_REF` can
select different git refs, and
`DETAILED_BENCHMARK_FILTER` can select a smaller test subset.
`DETAILED_BENCHMARK_TIMEOUT_MS` controls the full-suite timeout,
`DETAILED_BENCHMARK_SAMPLING_INTERVAL_US` controls the V8 sampling interval,
and `DETAILED_BENCHMARK_REPEATS` controls the number of fresh browser runs.
`RENDERER_MESSAGE_BENCHMARK_FILTER` can select a smaller test subset for the
renderer message benchmark, and `RENDERER_MESSAGE_BENCHMARK_TIMEOUT_MS`
controls its per-suite timeout.
