# LeetCode Foundations — Project Continuation Skill

## Purpose
This app builds Python + DS&A foundations before LeetCode/OA practice. Preserve user progress above all else. Make small sequential changes and verify them.

## Architecture direction — authoritative
**Supabase/Postgres is the source of truth for application data. JavaScript is view/controller code.**
New curriculum/content/configuration data must live in the DB, not JS. Existing hard-coded curriculum in JS is legacy-to-migrate; do not delete it until DB parity is built and verified.

JS may own rendering, DOM interaction, local Python execution, auth/session orchestration, transient view state, and adapters. JS must not become the canonical owner of exercises, dependencies, tests, lessons, hints, answer libraries, concept mappings, or other durable curriculum data.

Read:
- `docs/DATABASE_DESIGN_LESSONS.md` — target schema, identity, RLS, migrations, DB-driven migration plan.
- `docs/DESIGN_LESSONS.md` — module boundaries, ownership, reliability, validation.
- `docs/BUG_POSTMORTEMS.md` — important failures and lessons.

## Canonical identity
Exercise identity is immutable `(exercise_type, exercise_number)`.
Display ID is derived: `B1`, `C1`, `LC217`.
Current/reserved families: B, C, LC, P, CPP.
Never use array position or packed magic integers as durable identity.
Do not reintroduce `problem_id`.

Until curriculum data is fully moved to DB, the compatibility app still derives some B/C positions from legacy arrays. Treat this as migration debt, not the desired design.

## Persistence
Cloud progress uses `solutions(user_id, exercise_type, exercise_number)`. Supabase is authoritative. There is no local→cloud merge/reconciliation path. Progress state is session memory only; authenticated startup hydrates it from cloud. localStorage is allowed only for disposable UI preferences such as the last selected question, not code/history/complexity/mastery/help progress. User actions may save directly to cloud, but the existence of local cache data must never cause an upload. Every DB write must inspect Supabase `error`.

Completion has one meaning: any saved attempt with `passed:true`. Checkmarks, map state, admin state, and editor locking must derive from that same state.

## Completed editor
Previously passed Foundation work is read-only immediately after local/cloud restore. Run becomes Edit. Edit intentionally unlocks the same editor; a successful run locks it again. `editor-lock.js` consumes `window.foundationCompleted`; it must not read persistence keys itself.

## Admin
Admin UI is read-only for other users. It must never switch auth identity or write another user's data.
Admin user progress comes from `admin_progress()`.
Admin DB Structure comes from `admin_db_structure()` and displays metadata only: public tables, columns, constraints, indexes, RLS policies, and public functions.

Privileged RPCs must enforce authorization inside Postgres. Hiding UI is never authorization. `admin_progress()` and `admin_db_structure()` intentionally use SECURITY DEFINER, controlled `search_path`, an internal admin-email check, PUBLIC/anon EXECUTE revoked, and explicit authenticated EXECUTE. Supabase's generic SECURITY DEFINER advisor will still warn because authenticated can call the RPC endpoint; treat that warning as expected only while the internal check remains verified.

## Module ownership
Keep separate because responsibilities differ:
- `python-runtime.js`: Pyodide loading/runtime.
- `python-editor.js`: editor keyboard behavior.
- `editor-lock.js`: completed-editor lock only.
- `admin-readonly.js`: admin read-only presentation.
- `menu-controller.js`: menu presentation.
- `page-init.js`: Mermaid/page bootstrap only. Auth/session state has one owner: `app.js`; other modules consume the `foundation-auth` event.
- `dsa-map-v6.js` + adapters: map/view behavior.

Single owners:
- `progressive-solutions-v1.js`: all progressive solution data/rendering until that data migrates to DB.
- `dsa-teaching-details.js`: DSA teaching refinements until DB migration.
- Static question corrections belong in the canonical exercise data, never patch scripts.

Retired files must not return:
- `graph-question-clarity.js`
- `progressive-solutions-extra.js`
- `curriculum-clarity-v9.js`

## DSA curriculum contract — 2026-10-01
Python Training keeps Essentials, Core Python, and DSA Python, then exposes **Data Structures** and **Algorithms / Patterns** as separate top-level curriculum tabs. Do not mix algorithm lessons into the Data Structures tab or vice versa.

Canonical Data Structures order/names:
`Array → String → Linked List → Hashing → Set → Map / dict → Stack → Queue → Tree → Graph → Heap / Priority Queue`.

Canonical Algorithms / Patterns order/names:
`Traversal → Two Pointers → Sorting → Sliding Window → Prefix Sum → Binary Search → Search → Math & Bitwise → Recursion → DFS → BFS → Divide & Conquer → Greedy → Backtracking → Dynamic Programming`.

`Hashing` teaches only the hash-table foundation and may point to Set and Map / dict; detailed Set/Map behavior stays in those lessons. Recursion and Backtracking are separate lessons. DFS and BFS are separate lessons.

The DSA roadmap must use these exact canonical names and its topic links must resolve to the matching Python lesson. Do not maintain stale aliases such as `Array patterns`, `Binary tree`, `Graph representation`, `Recursion & backtracking`, `Dynamic programming`, or combined `DFS / BFS` in the visible curriculum/map.

Each DSA lesson should be visual-first and concise: **short basic concept → diagram → tiny code/example → expandable Deep discussion → practice**. Keep the initial explanation brief; move implementation details, tradeoffs, complexity reasoning, and relationships into the embedded expandable Deep discussion. Prefer a diagram over extra prose when the diagram communicates the concept clearly.

`assets/dsa-visuals.js` owns presentation diagrams for every canonical DSA lesson. Preserve semantic accuracy: arrays/strings are contiguous indexed cells, linked lists show explicit links, stack is LIFO, queue FIFO, tree/heap hierarchy is accurate, graph edges are explicit, traversal/search/pattern diagrams reflect the actual operation. When canonical lesson names change, update visual keys and DSA-map links in the same change so diagrams and navigation do not silently disappear.

## Teaching contract
Teach concrete problem → tiny example → visual/state → discover pattern → name/explain DSA → Python implementation → complexity.
Learn basics stays small and neutral; do not leak the current answer.
Arrays render as contiguous cells, not pointer-linked nodes. Linked lists use explicit links. Other visuals must preserve actual structure semantics.

Foundation Basics are atomic building blocks. Combinations compose Basics. LeetCode applies them. Dependencies should ultimately use semantic exercise references from DB, not JS array indexes.

## Current curated LeetCode set
LC1, 217, 242, 125, 121, 704, 35, 3, 20, 155, 206, 141, 104, 226, 102, 200, 733, 215, 703, 70, 198, 78, 46, 347, 56.

## OA/mastery
LeetCode states: New → Passed → Mastered, with review scheduling. OA mode uses eligible unlocked/unmastered problems, balanced families, timer, Next/End, and hides help/answer/pattern explanation. OA session state remains a known future improvement if not persisted.

## DB-driven migration sequence
1. Define DB curriculum/content tables.
2. Seed from currently verified JS data without changing behavior.
3. Compare DB payload to JS source with automated parity checks.
4. Switch reads domain-by-domain.
5. Make dependencies semantic DB references.
6. Remove migrated JS data only after source CI + DB verification + live behavior verification.
7. End state: JS contains behavior/view code; DB contains durable app data.

Do not perform a big-bang rewrite.

## Safe workflow
1. Fetch the latest file immediately before editing.
2. Make one coherent change/commit at a time; never parallel writes to the same dependency chain.
3. Preserve canonical IDs and existing progress.
4. Run syntax/preflight after risky changes.
5. Inspect latest GitHub Action; only call it passed when the latest run succeeds.
6. For DB work, inspect live schema/data first, use a migration for DDL, verify afterward, and run security/performance advisors when relevant.
7. Distinguish source/CI verification, DB verification, and deployed browser verification. Never claim one proves another.

## Preflight invariants
Preflight must protect local asset existence, JS syntax, shared Python runtime ownership, canonical exercise identity, curated LC IDs/coverage, canonical cloud reads/writes, editor lock completion source, canonical local-key ownership, retired patch absence, and required DOM contracts.

## Known structural debt
- Foundation curriculum/data still largely lives in `app.js`.
- Python/DSA/solution curriculum still contains hard-coded JS data.
- Some dependencies/mappings still use legacy array indexes.
- `app.js` is large because legacy curriculum data and behavior are mixed. Do not add more durable data there; migrate DB-backed domains incrementally, then split behavior by ownership after parity.
- Foundation and LeetCode progress are now cloud + in-memory session state; do not reintroduce progress localStorage.
- OA session state is not yet cloud-backed. LeetCode mastery/review is derived from cloud-backed attempt history rather than separate local durable flags.
- Exact-output tests can reject alternate valid outputs in some exercises.
- No source CI can substitute for a real deployed-browser startup test.

## Recovery
Use Git history and small commits for recovery. Never discard current user progress to fix a code issue. Compatibility/migration code may be removed only after the relevant old state has been migrated and verified in real use.

## Review browser
- Review is a separate read-only browsing experience, not the Practice solver UI.
- The top-level Review control opens a compact catalog of completed Foundation questions.
- Review reads the already hydrated Supabase-authoritative progress state; it must not save, mutate, or sync progress.
- Completed questions can be searched and filtered by topic and Basics/Combinations, and sorted by question order, recent completion, or attempts.
- Each compact row expands inline to show the problem, saved final code, saved Time/Space complexity, reference answer, attempts, last pass, and learning notes.
- Do not reintroduce a Review-done mode into the normal question picker. Practice remains one-question-at-a-time; Review is optimized for scanning many completed questions.
- The main Foundations page has no Practice/Review mode selector; solving is always Practice.
- Review defaults to only the user's saved code and saved Time/Space complexity.
- Problem statement, reference answer, learning notes, and attempt history are secondary opt-in details under collapsed More options.
- Recommendation also exposes a separate `Next not solved` action when an unlocked unfinished question exists. It selects the next unfinished unlocked question after the current position, wrapping to the first unfinished unlocked question when needed; locked questions are never selected.

## Authentication invariants (regression-critical)
- The application is **fail closed**. Until Supabase confirms an authenticated session, `body.auth-locked` remains active and only the sign-in/create-account card may be usable.
- A brand-new/signed-out user must be prompted to sign in before seeing or using the roadmap, questions, editor, Run, Review, recommendations, learning panels, or admin features.
- Never remove `auth-locked` as an error fallback. If auth initialization fails or session state is uncertain, keep the app locked and show the auth card.
- `app.js` is the only Supabase auth/session owner on the Foundations page. `setUser()` is the authoritative auth UI transition, synchronizes `body.auth-locked`, and emits `foundation-auth` for presentation modules. Do not add duplicate `getSession()` / `onAuthStateChange()` listeners in `page-init.js`, menus, or feature modules.
- Interactive entry points that can bypass ordinary card visibility (Run, Review, roadmap popups/question navigation, recommendation navigation) must call `foundationRequireUser()` / `requireUser()` before doing work.
- Signed-out state must never be a usable local-practice mode. Progress is cloud/Supabase authoritative; no offline/local practice mode exists.
- Regression check after UI/auth changes: fresh/incognito load => only auth UI; signed-in load => cloud hydrate before normal work; sign-out => practice UI immediately locks; auth lookup failure => remains locked.

### Secondary-page auth startup
- `python.html` and `leetcode.html` are direct-entry pages and must independently enforce authentication; never assume the user arrived through `index.html`.
- Their training UI and Python runtime must not initialize until an authenticated Supabase session is confirmed. Auth lookup failure remains signed-out/locked.
- Regression review note: Python Training currently has legacy localStorage-backed lesson code/completion. Do not copy this pattern into Foundations or new features; migrate it deliberately to Supabase before treating Python Training progress as cross-device/cloud authoritative.

### Login visibility invariant
- The primary login card must be visible from initial HTML/CSS whenever `body.auth-locked` is active. Do not depend on successful JavaScript startup, `getSession()`, or `setUser()` to reveal the sign-in controls.
- `authCard` therefore starts visible in markup; authenticated `setUser()` hides it. CSS for `body.auth-locked #authCard` must override ordinary visibility so auth failures still leave a usable login form.
- Regression test: disable/block a late script or Mermaid import and reload signed out; email/password/Sign in must still be visible and usable.

### JavaScript parse integrity (regression-critical)
- Authentication depends on `assets/app.js` parsing completely. A syntax error anywhere in that file prevents login handlers from being installed even if the login card is visible.
- Never insert escaped source separators such as a literal `\n` between JavaScript statements. Use an actual newline.
- After automated source edits, inspect the exact edited region and verify that the login handler (`signInWithPassword`) remains reachable in a parseable script. Login-card visibility alone is not a sufficient auth regression test.

### Recommendation action labeling
- Keep recommendation explanation out of the surrounding panel when the button can communicate the action.
- The recommendation button must be the complete recommendation: action + exercise ID + question name, e.g. `Review B4 · Reverse string`, `Practice B12 · Binary search boundaries`, or `Practice again B7 · Contains duplicate`. Do not duplicate the question in a separate `Recommended:` heading. `Next not solved` should likewise show its target question.

## Current DB optimization state — 2026-09-29
- Public app tables: `solutions` and `intern_prep`; both use RLS.
- Ownership policies target `authenticated`, not `public`, and use `(select auth.uid())` where applicable.
- `intern_prep` has one SELECT policy combining owner access with the existing admin exception, avoiding duplicate permissive SELECT policies.
- Admin RPC execute is revoked from PUBLIC/anon and granted to authenticated; internal admin authorization remains mandatory.
- Live hardening SQL is recorded in `supabase/security_hardening_2026-09-29.sql`.
- Leaked-password protection remains a Supabase project-setting recommendation, not an application-schema change.

### Authenticated startup visibility
- After Supabase confirms a user, keep the practice workspace hidden with `body.app-loading` until the authoritative `solutions` hydration finishes.
- Do not reveal stale/default question, recommendation, editor, or map state before hydration. Signed-out users still see the login card immediately.
- Do not make startup hydration wait for optional/heavy presentation work such as Mermaid rendering or Pyodide loading; those may finish asynchronously after authoritative progress is ready.
- Review is a separate completed-question browsing feature and stays in the top navigation. It must not be grouped with question navigation. Only Recommended and Next not solved belong immediately above the question.

### Canonical Foundation recommendation
- There is one recommendation rule owned by `app.js` and exposed as `window.foundationRecommendation`. The question UI and DSA map must consume the same result; feature modules must not implement private recommenders.
- Curriculum phase is Basic-first: while any Basic is unfinished, recommendations and Next not solved are restricted to unlocked Basics. Do not recommend a Combination merely because its immediate dependencies happen to be satisfied.
- After all Basics have been passed, Combinations may enter the recommendation pool.
- Never recommend a locked unfinished question as a fallback.

### Question description format
- Keep every exercise description compact and non-duplicative: **task → Input → Output**.
- Describe the expected transformation/behavior first, then name the input shape/type, then state exactly what the function returns.
- Do not repeat concrete sample inputs/outputs in the description; tests/examples already own those.
- Preserve only constraints that affect correctness (for example: non-empty, sorted, exactly one answer, allowed movement, or missing-node behavior).
- Teaching rationale, implementation suggestions, complexity, and Python alternatives belong in Learn/Hint/sample content, not the question description.
- Present the required function signature and compact task/Input/Output contract as one question-spec line/block. Do not render the signature as a separate standalone `<pre>` below the description. Keep `sig` in question data because runtime validation and AI-review prompts depend on it.

### Question vs Implementation
- Treat **Question** and **Implementation** as separate concepts.
- Question is short plain-English behavior: what the learner must accomplish. Do not repeat parameter names, Input/Output labels, samples, implementation advice, or teaching content unless essential to understanding the problem.
- Implementation is a formal Python contract: show the required `def ...:` exactly as the learner must implement it.
- Add Python comment lines only when they add information not obvious from the parameter name/signature: special representations (linked list/tree/graph), sorted/non-empty constraints, operation formats, special sentinel returns, indexes/coordinates, or similarly important contracts.
- Do not mechanically comment obvious parameters or returns. Avoid comments equivalent to “nums is the input list.”
- In the exercise UI, do not display literal "Question" or "Implementation" headings. The visual order itself communicates the distinction: short problem description first, Python function contract directly below.

### Recommendation menu
- Practice navigation uses one expandable **Recommend** control, not separate Recommended / Next-not-solved buttons.
- The menu may offer multiple useful unlocked choices: due review, next unfinished, practice again for mastery, prerequisite refresh, a follow-up that uses the current skill, related follow-up practice, mastered challenge, and additional eligible questions.
- The first menu item is the canonical recommendation exposed through `window.foundationRecommendation`; the DSA map must use that same item.
- Preserve Basic-first phase gating and never offer a locked question. While any Basic remains unfinished, recommendation choices stay within the Basic pool.
- Deduplicate questions in the menu even when one question qualifies for several reasons.
- Keep the Recommend menu concise: at most one **Practice again** item. Do not fill remaining menu space with completed questions. Include one **Random** action that chooses an eligible unlocked question from the active Basic-first pool, preferably excluding the current question.
- Question wording must describe the required behavior/result without assuming the learner already knows the intended algorithm. Avoid putting solution-technique phrases such as “using two pointers,” “with DP,” “with memoization,” or “using backtracking” in the question unless the exercise is explicitly testing that technique. Prefer concrete ordering/behavior rules. Keep it concise; add detail only to resolve a real ambiguity.
- Starter editor content must contain only the required Python function definition plus an indented blank line. Do not put `pass`, `# your code`, algorithm hints, data-structure hints, setup variables, or solution scaffolding in starter code. Hints belong only in the Hint/Learn surfaces.

## Cross-chat repo editing workflow
- This file is the handoff/source of truth for future ChatGPT chats working on this project.
- When the user asks to change the DSA trainer, make the requested change directly in `bruce07182/Leecode1` with the GitHub connector when available; do not stop at instructions or sample code unless the user asks for that.
- Fetch the latest relevant file immediately before each edit and use its current SHA.
- Keep changes small and sequential. Never parallel-write the same file or dependency chain.
- After risky source edits, inspect the exact edited region and verify JavaScript parse integrity before claiming success.
- Keep the DSA map, Python DSA curriculum, visuals, and this skill synchronized when canonical lesson names or teaching structure changes.


## SQL Training — initial implementation (2026-10-10)
- SQL is a separate direct-entry page `sql.html`, linked from Foundations. It must fail closed until Supabase authentication succeeds.
- Teach visually and briefly: file → JSON → database, tables/rows/columns, relationships/keys, SQL query flow, and how Supabase/Postgres differs from a local SQLite practice sandbox. Use concise examples and expandable deep dives.
- SQL practice executes only against a disposable in-browser SQLite WASM sample database; never run arbitrary learner SQL against Supabase production. Browser reload resets sample data.
- The initial SQL page has an introductory playground and illustrative query examples, **not graded exercises**; do not display completion checks or claim durable progress yet.
- Before adding graded SQL exercises, establish DB-backed curriculum and tests (new distinct SQL exercise family, e.g. `SQL` with numeric IDs) and cloud-backed per-user attempts/progress with RLS, following `docs/DATABASE_DESIGN_LESSONS.md`. Do not hard-code new durable lesson/exercise catalogs in JS. Migrate the initial illustrative examples into DB when implementing that phase.
- Preserve all existing Python/DSA/LC identities and progress. Verify auth, browser runtime, navigation, and CI separately.
\n## SQL beginner-first teaching UX (2026-10-10)\n- Default SQL Training to Basic: SELECT, WHERE, ORDER BY, LIMIT. Advanced is opt-in and includes aggregate functions, GROUP BY, JOIN, HAVING, LEFT JOIN and subqueries.\n- Each topic teaches one plain-language idea, a short keyword-highlighted example, then practice. Provide a live highlighted SQL preview of the editable query; never confuse the preview with the editable editor.\n- Keep database/file/JSON diagrams short and deeper relational details expandable. Avoid introducing server installation or production SQL access to beginners.\n\n## SQL Advanced scope (2026-10-10)\n- Advanced mode hides Basic topic buttons (SELECT/WHERE/ORDER BY/LIMIT), while still assuming those commands are prerequisites.\n- SQL intro playground additionally demonstrates schema design, CREATE TABLE, INSERT, UPDATE, DELETE, ALTER TABLE, constraints, keys and relationships. Changes apply only to disposable browser SQLite. Warn that UPDATE/DELETE without WHERE affects all rows.\n- These are illustrative local examples, not yet graded or cloud-persisted curriculum. Move durable lessons to Supabase before extending graded content.\n\n## SQL Training three-track navigation (2026-10-10)\n- Keep three mutually exclusive SQL topic categories: Basic (SELECT, WHERE, ORDER BY, LIMIT), Advanced (aggregation, GROUP BY, JOIN, HAVING, LEFT JOIN, subqueries), and Tables & Data (schema design, CREATE TABLE, INSERT, UPDATE, DELETE, ALTER TABLE).\n- Each category shows only its own topic buttons. Keep the table design guide with Tables & Data, not mixed into Advanced.\n\n## SQL visual-first lesson order (2026-10-10)\n- Every SQL topic teaches in this order: short plain-language description → useful before/after visual (realistic sample data or relationship) → syntax-highlighted SQL command → editable practice.\n- Visuals should illustrate the effect of the command, not decorate the page. Keep simple and mobile-friendly; avoid dumping many SQL concepts into the intro.\n\n## SQL introductory real-world narrative (2026-10-10)\n- Teach file vs JSON vs relational database using one continuous online coffee-store scenario (customers and orders). Show concrete text/JSON samples and linked customer/order tables, then SQL runtime and commands.\n- Include a short optional history timeline: files, 1960s database systems, Codd's 1970 relational model, SQL, web databases, cloud/document systems. Explain JSON is a format, not a database substitute; databases may store JSON.\n- Keep history and technical details expandable so new learners see the story first.\n
## Foundation learning classification (2026-12-06)
- Basics are atomic skills; Extended adapts a basic skill; Combinations compose skills. Practice and Review expose all three categories independently.
- Maximum and linear search are Basics; minimum and running extrema are Extended; ordered/unordered maximum difference and extrema locations are Combinations.
- Classification is independent of immutable storage identity; never renumber existing exercises or migrate saved progress merely to change learning category.
- Basic-first recommendations consider only actual Basics. Preserve prerequisite gating and update map/LeetCode references when extending this model.

### Classify exercises by programming pattern, not mathematical expression

- **Basic:** introduces one genuinely new, reusable programming pattern. Choose one representative exercise per pattern, not per operator, formula, input type or problem wording.
- **Extended:** adapts a Basic or another Extended exercise without introducing an independent algorithmic pattern. Changes to comparison, arithmetic, modulo, constants, predicates, direction, or formula alone do not justify another Basic. Explicitly link to the representative Basic and explain only the difference.
- **Combination (Combined):** composes two or more independently reusable programming patterns. List the constituent skills and prerequisites, show how they compose, and optionally teach a fused or optimized implementation afterward.
- Decision procedure: identify the core control flow, state and data structure; compare against existing Basics; if only the expression changes, classify Extended; if independent skills are composed, classify Combination; otherwise introduce a new Basic only when a genuinely new reusable pattern is needed.
- Mathematical predicate family: Check positive (x > 0) is the sole representative Basic. Check negative, zero, even, odd, threshold and divisibility are Extended. Explain new operators such as modulo without creating a new Basic algorithm. Odd may build on even; both trace back to positive.
- Scalar arithmetic: addition is representative; subtraction, multiplication, division and other simple formula variations are Extended. Accumulation: sum is representative; product and cumulative sum are Extended when adapting the same state-update pattern. Extrema: maximum is Basic; minimum and running extrema are Extended.
- Search, count and append/list construction are independent Basics. Find first positive = search + positive predicate; count positives = count + predicate; find all positives = append + predicate; keep even numbers = append + even predicate; maximum among positives = maximum + predicate.
- Maximum difference unordered = minimum + maximum; ordered = running minimum + maximum gain; maximum/minimum location = extrema + search (teach composition before fused scan).
- Do not confuse mathematical novelty with algorithmic novelty: a genuinely new algorithm may still be Basic. Avoid duplicate Basics; retain useful variations as Extended practice.
- Keep Basic, Extended and Combination as independent Practice/Review categories; Basic-first recommendations use actual learning classification. Keep immutable storage IDs and saved progress independent of classification. Update prerequisites, maps, review, LeetCode references and complexity explanations consistently.
- Before declaring implementation complete, verify syntax, actual curriculum coverage, unique and stable storage IDs, dependency ordering, exercise tests, category navigation and successful GitHub Actions Preflight; distinguish CI from live deployment/browser verification.

### Fundamentals navigation
Use Fundamentals (formerly Basic) with All / Simple / Algorithms subfilters in Practice and Review. Extended and Combined remain standalone. Simple covers elementary conditions, loops, search and data operations; Algorithms covers fundamental algorithmic patterns. Preserve internal basic keys and B-series IDs. Prioritize Simple fundamentals, then prerequisite-ready learning. Philosophy: Learn → Adapt → Combine → Apply.

### Visible curriculum numbering
Use B1–Bn for Fundamentals (Simple before Algorithms), E1–En for Extended and C1–Cn for Combined, each in prerequisite order. LC IDs retain official problem numbers. Display IDs are not canonical storage IDs: preserve existing exercise identities, array indexes, answer/test association and progress. Update static learning references when renumbering; never use a display ID to look up persisted progress.

### Cross-category skill filters and learning families
Use Elementary / Algorithms / All for every category, not only Fundamentals. Provide All categories and a Learning Family filter so learners can follow related Fundamentals, Extended and Combined exercises in prerequisite order. Families may overlap; use explicit exercise membership, not title matching. Preserve B/E/C numbering and canonical storage IDs regardless of filter. Prefer family-based learning and connect to LeetCode applications when references are verified.
