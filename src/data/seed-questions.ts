import { hashPrompt } from '@/lib/utils';
import { Question } from '@/types';

type RawSeedQuestion = Omit<Question, 'contentHash' | 'source'>;

const RAW_SEED_QUESTIONS: RawSeedQuestion[] = [
  // =========================================================================
  // DIVISION 1: WEB & FULL STACK DEVELOPMENT (8 questions)
  // =========================================================================
  {
    id: 'seed-web-1',
    divisionId: 'web-fullstack',
    topic: 'JavaScript',
    difficulty: 'Medium',
    mode: 'OA Style',
    prompt: 'What is the exact console output order when the following JavaScript snippet executes?',
    codeSnippet: {
      language: 'javascript',
      code: `console.log("1");

setTimeout(() => console.log("2"), 0);

Promise.resolve().then(() => {
  console.log("3");
  Promise.resolve().then(() => console.log("4"));
});

console.log("5");`,
    },
    options: [
      '1, 5, 2, 3, 4',
      '1, 5, 3, 4, 2',
      '1, 5, 3, 2, 4',
      '1, 3, 4, 5, 2',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Synchronous logs ("1", "5") run first on the call stack. Next, the microtask queue is drained completely before the next macrotask: the first .then logs "3" and schedules another microtask ("4"), which also runs before setTimeout ("2").',
      whyWrongByOption: [
        'Incorrect: Microtasks (Promises) always execute before macrotasks (setTimeout), even with a 0ms delay.',
        'Correct: Call stack runs "1" and "5", then microtask queue drains "3" followed by chained "4", and finally macrotask "2" runs.',
        'Incorrect: Newly queued microtasks inside a microtask still run in the current microtask checkpoint before any macrotask.',
        'Incorrect: Promise.then callbacks are asynchronous microtasks and never run before synchronous console.log("5").',
      ],
      keyTakeaway:
        'The event loop drains the entire microtask queue (including microtasks queued during microtasks) before picking the next macrotask.',
    },
  },
  {
    id: 'seed-web-2',
    divisionId: 'web-fullstack',
    topic: 'React',
    difficulty: 'Medium',
    mode: 'Interview Concept',
    prompt:
      'In React, why does using an array index as the `key` prop cause subtle state bugs when items are inserted or reordered?',
    options: [
      'React refuses to render lists when keys are numeric values.',
      'Reconciliation matches elements by key across renders, so shifting indices causes React to reuse component state and DOM nodes for different items.',
      'Using an index key forces React to unmount and remount the entire parent component on every render.',
      'Array indices trigger infinite re-renders inside useEffect dependency arrays.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'React uses `key` to pair Fiber nodes between renders. If an item is prepended, index 0 now represents a new item, but React thinks key=0 is the same component instance and preserves the old uncontrolled input state or animations.',
      whyWrongByOption: [
        'Incorrect: React accepts numeric keys; the issue is semantic stability, not data type.',
        'Correct: Keys identify identity across renders; positional indices shift when list order changes, misaligning preserved state.',
        'Incorrect: Index keys cause improper reuse rather than full parent unmounting.',
        'Incorrect: List keys do not directly affect useEffect dependency arrays.',
      ],
      keyTakeaway:
        'Always use a stable, unique identifier (like database ID) as React `key` whenever list items can be added, removed, or reordered.',
    },
  },
  {
    id: 'seed-web-3',
    divisionId: 'web-fullstack',
    topic: 'Next.js',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'In the Next.js App Router, which statement accurately describes the boundary between Server Components and Client Components (`"use client"`)?',
    options: [
      'Client Components are rendered exclusively in the browser and never pre-rendered on the server.',
      'Importing a Server Component directly inside a Client Component file converts it into a Client Component module; instead, pass it via `children` or props.',
      'Server Components can use `useState` and `useEffect` as long as they are marked `async`.',
      'Adding `"use client"` to a page automatically disables static optimization for the entire application.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Any module imported directly into a `"use client"` file becomes part of the client bundle. To interleave a Server Component inside a Client wrapper, pass the Server Component as `children` or another JSX prop from a Server parent.',
      whyWrongByOption: [
        'Incorrect: Next.js still SSR pre-renders Client Components to HTML for the initial request before hydrating them in the browser.',
        'Correct: Direct imports pull modules into the client bundle, whereas passing Server Components as `children` keeps them server-only.',
        'Incorrect: Server Components run only on the server and cannot use client React state or lifecycle hooks.',
        'Incorrect: `"use client"` only creates a client boundary for that subtree; it does not disable static optimization app-wide.',
      ],
      keyTakeaway:
        'Keep `"use client"` leaves as small as possible and compose Server Components inside Client wrappers using the `children` slot.',
    },
  },
  {
    id: 'seed-web-4',
    divisionId: 'web-fullstack',
    topic: 'CSS',
    difficulty: 'Easy',
    mode: 'MCQ',
    prompt:
      'Which CSS selector has the highest specificity weight?',
    options: [
      'header nav ul li a.active',
      '#main-nav .nav-link:hover',
      'div[data-active="true"] > span::before',
      'body.dark-theme main article p',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Specificity is compared as (IDs, Classes/Attributes/Pseudo-classes, Elements/Pseudo-elements). `#main-nav .nav-link:hover` has 1 ID (1, 2, 0), which beats any selector with 0 IDs regardless of how many classes or elements it chains.',
      whyWrongByOption: [
        'Incorrect: Specificity is (0, 1, 5) — zero IDs.',
        'Correct: One ID selector (1, 2, 0) outranks all class-only and element-only selectors.',
        'Incorrect: Attribute selector + pseudo-element yields (0, 1, 3).',
        'Incorrect: One class and four elements yields (0, 1, 5).',
      ],
      keyTakeaway:
        'A single ID selector `(1, 0, 0)` always beats any number of classes `(0, N, 0)` or element selectors `(0, 0, N)`.',
    },
  },
  {
    id: 'seed-web-5',
    divisionId: 'web-fullstack',
    topic: 'HTML',
    difficulty: 'Easy',
    mode: 'MCQ',
    prompt:
      'What is the key difference between `<script defer>` and `<script async>` when loading external JavaScript in HTML?',
    options: [
      '`defer` blocks HTML parsing during download; `async` does not.',
      '`defer` executes scripts in document order after HTML parsing completes; `async` executes immediately once downloaded, potentially out of order.',
      '`async` waits for `DOMContentLoaded`; `defer` runs before CSSOM is built.',
      'Both attributes behave identically for inline `<script>` tags.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Both download scripts asynchronously without blocking HTML parsing, but `defer` preserves script order and runs right before `DOMContentLoaded`, whereas `async` pauses parsing to execute as soon as the script finishes downloading.',
      whyWrongByOption: [
        'Incorrect: Neither `defer` nor `async` blocks HTML parsing during network download.',
        'Correct: `defer` guarantees execution order after parsing; `async` executes immediately on download completion.',
        'Incorrect: `defer` runs right before `DOMContentLoaded` fires, and `async` ignores DOM parsing completion.',
        'Incorrect: Both attributes are ignored on classic inline scripts without a `src` attribute.',
      ],
      keyTakeaway:
        'Use `defer` for app scripts that depend on DOM or script order, and `async` for independent scripts like analytics.',
    },
  },
  {
    id: 'seed-web-6',
    divisionId: 'web-fullstack',
    topic: 'Node.js',
    difficulty: 'Medium',
    mode: 'Interview Concept',
    prompt:
      'In Node.js, why is `crypto.pbkdf2` offloaded cleanly across requests while a synchronous `for` loop of 10 billion iterations freezes the server?',
    options: [
      'Because Node.js runs every `crypto` function in a separate browser Web Worker.',
      'Async `crypto.pbkdf2` delegates CPU work to the libuv C++ thread pool, keeping the single JS event loop thread free; a synchronous JS loop blocks that single thread.',
      'V8 automatically parallelizes native JS `for` loops only when wrapped in `async function`.',
      'libuv intercepts synchronous JS loops and moves them to worker threads after 50ms.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Node.js executes JavaScript on one main thread. Async native operations like `crypto.pbkdf2` or `fs` calls run on libuv’s worker pool (default 4 threads), freeing the event loop to serve other requests. Synchronous JS blocks the main thread completely.',
      whyWrongByOption: [
        'Incorrect: Node.js uses libuv’s thread pool (or Worker Threads when explicitly created), not browser Web Workers.',
        'Correct: libuv offloads async native C++ tasks to its thread pool while JS execution remains single-threaded.',
        'Incorrect: Marking a function `async` does not make synchronous loops run in parallel.',
        'Incorrect: Node.js never auto-migrates blocking JS loops off the event loop.',
      ],
      keyTakeaway:
        'Never run heavy CPU-bound JavaScript synchronously on the main thread; offload it to Worker Threads or a job queue.',
    },
  },
  {
    id: 'seed-web-7',
    divisionId: 'web-fullstack',
    topic: 'Auth',
    difficulty: 'Hard',
    mode: 'Interview Concept',
    prompt:
      'When designing JWT-based authentication for a web app, which storage & rotation strategy best mitigates both XSS token theft and CSRF attacks?',
    options: [
      'Store a long-lived JWT in `localStorage` and send it in query parameters.',
      'Store a short-lived access token in memory (or HttpOnly cookie) and a rotating refresh token in an `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookie.',
      'Store the JWT in `sessionStorage` with `Access-Control-Allow-Origin: *`.',
      'Disable HTTPS in development and encode the user password inside the JWT payload.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'An `HttpOnly` cookie cannot be read by malicious JavaScript (protecting against XSS exfiltration), while `SameSite=Lax`/`Strict` (plus CSRF tokens for state-changing routes if needed) prevents cross-site request forgery. Refresh token rotation detects replay.',
      whyWrongByOption: [
        'Incorrect: `localStorage` is readable by any XSS script, and query parameters leak tokens in server logs and Referer headers.',
        'Correct: `HttpOnly` + `Secure` + `SameSite` cookies paired with short-lived access tokens and refresh rotation balance XSS and CSRF defense.',
        'Incorrect: `sessionStorage` is still vulnerable to XSS, and wildcard CORS weakens origin boundaries.',
        'Incorrect: JWT payloads are only Base64URL-encoded (readable by anyone), so passwords must never be placed inside them.',
      ],
      keyTakeaway:
        'Prefer `HttpOnly; Secure; SameSite` cookies for refresh tokens and keep JWT payloads free of secrets.',
    },
  },
  {
    id: 'seed-web-8',
    divisionId: 'web-fullstack',
    topic: 'System Design Basics',
    difficulty: 'Hard',
    mode: 'MCQ',
    prompt:
      'Which rate-limiting algorithm handles bursts smoothly at a fixed average rate while allowing short, bounded bursts without sudden boundary spikes?',
    options: [
      'Fixed Window Counter',
      'Token Bucket',
      'Round-Robin Load Balancing',
      'Consistent Hashing',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Token Bucket refills tokens at a steady rate up to a bucket capacity. Requests consume tokens, allowing bounded bursts up to capacity while enforcing the long-term average rate without the 2x boundary-edge spike of Fixed Window Counter.',
      whyWrongByOption: [
        'Incorrect: Fixed Window Counter suffers from boundary bursts (up to 2x limit right before and after a window reset).',
        'Correct: Token Bucket permits controlled bursts up to bucket size while smoothing the average refill rate.',
        'Incorrect: Round-Robin is a load-balancing strategy, not a rate-limiting algorithm.',
        'Incorrect: Consistent Hashing distributes keys across nodes/caches to minimize remapping.',
      ],
      keyTakeaway:
        'Use Token Bucket (or Sliding Window Log/Counter) in API gateways to avoid the edge-of-window double-burst flaw.',
    },
  },

  // =========================================================================
  // DIVISION 2: CS CORE CONCEPTS (8 questions)
  // =========================================================================
  {
    id: 'seed-cs-1',
    divisionId: 'cs-core',
    topic: 'OOPS',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'In C++ / Java OOP, what happens if a base class destructor is NOT declared `virtual` in C++ when deleting a derived object through a base pointer?',
    options: [
      'The compiler automatically converts it to a virtual destructor.',
      'Only the base class destructor runs (or undefined behavior occurs), risking memory/resource leaks from the derived class.',
      'The derived destructor runs twice to compensate.',
      'Polymorphic method overriding stops working for all member functions.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Without a `virtual` destructor on the polymorphic base class, `delete basePtr` resolves statically to the base destructor, failing to invoke the derived class destructor (formally undefined behavior in C++).',
      whyWrongByOption: [
        'Incorrect: C++ does not implicitly make destructors virtual unless a base class destructor is already virtual.',
        'Correct: Static dispatch skips the derived destructor, leaking resources owned by the derived class.',
        'Incorrect: Destructors never run twice from non-virtual dispatch.',
        'Incorrect: Other `virtual` methods still dispatch dynamically; only destruction fails to dispatch polymorphically.',
      ],
      keyTakeaway:
        'Always mark the base class destructor `virtual` whenever a class is intended to be inherited and deleted polymorphically.',
    },
  },
  {
    id: 'seed-cs-2',
    divisionId: 'cs-core',
    topic: 'DBMS',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'Which database isolation level prevents Dirty Reads and Non-Repeatable Reads, yet can still allow Phantom Reads under standard SQL definitions?',
    options: [
      'Read Uncommitted',
      'Read Committed',
      'Repeatable Read',
      'Serializable',
    ],
    correctIndex: 2,
    explanation: {
      whyCorrect:
        'Under the ANSI SQL standard, Repeatable Read guarantees that re-reading an existing row sees the same values (preventing dirty & non-repeatable reads), though newly inserted rows matching a `WHERE` range (phantoms) can still appear unless gap/range locks or MVCC snapshots prevent them.',
      whyWrongByOption: [
        'Incorrect: Read Uncommitted allows dirty, non-repeatable, and phantom reads.',
        'Incorrect: Read Committed prevents dirty reads but still allows non-repeatable and phantom reads.',
        'Correct: ANSI Repeatable Read prevents dirty and non-repeatable reads while permitting phantom reads.',
        'Incorrect: Serializable prevents all three anomalies.',
      ],
      keyTakeaway:
        'ANSI Isolation Ladder: Read Committed stops Dirty Reads -> Repeatable Read stops Non-Repeatable Reads -> Serializable stops Phantoms.',
    },
  },
  {
    id: 'seed-cs-3',
    divisionId: 'cs-core',
    topic: 'DBMS',
    difficulty: 'Hard',
    mode: 'Interview Concept',
    prompt:
      'Why do relational databases like InnoDB (MySQL) and PostgreSQL overwhelmingly use B+ Trees instead of standard B-Trees or Hash Indexes for primary indexes?',
    options: [
      'B+ Trees take O(1) worst-case time for every range query.',
      'B+ Trees store actual row pointers/data only in leaf nodes linked sequentially, giving higher fanout in internal nodes and fast ordered range scans.',
      'Hash indexes cannot perform equality lookups.',
      'B+ Trees never require disk I/O even when data exceeds RAM.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Because internal nodes in a B+ Tree store only routing keys (no row payloads), each disk page holds more keys (higher fanout -> shorter tree height). Furthermore, linked leaf nodes make `BETWEEN` and `ORDER BY` range scans sequential.',
      whyWrongByOption: [
        'Incorrect: Lookups take O(log_B N) disk/page accesses, not O(1).',
        'Correct: Higher branching factor reduces tree height, and doubly-linked leaves accelerate range queries.',
        'Incorrect: Hash indexes excel at O(1) equality lookups (`=`), but fail at range queries (`<`, `>`, `BETWEEN`).',
        'Incorrect: B+ Trees are specifically optimized to minimize disk page I/Os, not eliminate them.',
      ],
      keyTakeaway:
        'B+ Trees win in databases because high internal fanout keeps tree height tiny (3–4 levels) and linked leaves speed up range scans.',
    },
  },
  {
    id: 'seed-cs-4',
    divisionId: 'cs-core',
    topic: 'Operating Systems',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'Which of the following is NOT one of the four Coffman necessary conditions for a deadlock to occur?',
    options: [
      'Mutual Exclusion',
      'Hold and Wait',
      'Preemption',
      'Circular Wait',
    ],
    correctIndex: 2,
    explanation: {
      whyCorrect:
        'Deadlock requires **No Preemption** (resources cannot be forcibly taken away), not Preemption. Allowing preemption is actually a way to break or prevent deadlocks.',
      whyWrongByOption: [
        'Incorrect: Mutual Exclusion is one of the four necessary conditions.',
        'Incorrect: Hold and Wait is one of the four necessary conditions.',
        'Correct: The condition is "No Preemption", whereas "Preemption" helps resolve deadlocks.',
        'Incorrect: Circular Wait is the fourth Coffman condition.',
      ],
      keyTakeaway:
        'The 4 Coffman conditions are Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait — breaking any one prevents deadlock.',
    },
  },
  {
    id: 'seed-cs-5',
    divisionId: 'cs-core',
    topic: 'Operating Systems',
    difficulty: 'Hard',
    mode: 'OA Style',
    prompt:
      'A CPU scheduling system uses Round Robin with a time quantum q = 4 ms. Processes P1 (Burst=6ms), P2 (Burst=4ms), and P3 (Burst=2ms) all arrive at t = 0 in order P1, P2, P3. What is the Turnaround Time of P1?',
    options: ['6 ms', '10 ms', '12 ms', '8 ms'],
    correctIndex: 2,
    explanation: {
      whyCorrect:
        'Execution timeline: P1 runs [0..4] (2ms left), P2 runs [4..8] (finishes), P3 runs [8..10] (finishes), P1 runs [10..12] (finishes). Turnaround Time = Completion Time - Arrival Time = 12 - 0 = 12 ms.',
      whyWrongByOption: [
        'Incorrect: 6 ms is P1’s burst time, ignoring waiting while P2 and P3 execute.',
        'Incorrect: 10 ms is when P3 finishes, before P1’s second quantum.',
        'Correct: P1 completes at t = 12 ms and arrived at t = 0 ms, so TAT = 12 ms.',
        'Incorrect: 8 ms is when P2 finishes.',
      ],
      keyTakeaway:
        'In Round Robin, trace the Gantt chart carefully: Turnaround Time = Completion Time − Arrival Time.',
    },
  },
  {
    id: 'seed-cs-6',
    divisionId: 'cs-core',
    topic: 'Computer Networks',
    difficulty: 'Easy',
    mode: 'MCQ',
    prompt:
      'Which protocol operates at the Transport Layer and guarantees ordered, reliable, connection-oriented byte-stream delivery?',
    options: ['UDP', 'IP', 'TCP', 'ARP'],
    correctIndex: 2,
    explanation: {
      whyCorrect:
        'TCP (Transmission Control Protocol) operates at Layer 4 (Transport) and provides a 3-way handshake, sequence numbers, acknowledgments, retransmissions, flow control, and congestion control.',
      whyWrongByOption: [
        'Incorrect: UDP is Layer 4 but connectionless and best-effort (no reliability or ordering guarantees).',
        'Incorrect: IP operates at Layer 3 (Network) and is connectionless.',
        'Correct: TCP provides reliable, ordered, connection-oriented delivery at Layer 4.',
        'Incorrect: ARP resolves IP addresses to MAC addresses at the Network/Data Link boundary.',
      ],
      keyTakeaway:
        'TCP = reliable ordered stream (HTTP, SSH, DBs); UDP = low-overhead datagrams (DNS, WebRTC, gaming).',
    },
  },
  {
    id: 'seed-cs-7',
    divisionId: 'cs-core',
    topic: 'Computer Networks',
    difficulty: 'Medium',
    mode: 'Interview Concept',
    prompt:
      'What happens during a TCP 3-way handshake, and why does TCP use 3 steps instead of 2?',
    options: [
      'SYN -> ACK -> FIN; 3 steps encrypt the payload.',
      'SYN -> SYN-ACK -> ACK; 3 steps confirm that both client and server can send AND receive sequence numbers.',
      'ACK -> SYN -> RST; 3 steps allocate DNS cache entries.',
      'GET -> OK -> CLOSE; 3 steps negotiate HTTP headers.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Client sends SYN(seq=x), Server replies SYN-ACK(seq=y, ack=x+1), Client replies ACK(ack=y+1). A 2-way handshake wouldn’t let the server know the client received the server’s initial sequence number `y`.',
      whyWrongByOption: [
        'Incorrect: FIN closes connections, and TCP itself does not encrypt payloads (TLS does).',
        'Correct: SYN, SYN-ACK, ACK mutually synchronize and verify both directions of communication.',
        'Incorrect: RST aborts a connection and DNS is separate.',
        'Incorrect: GET/OK are HTTP-layer concepts, not TCP handshake flags.',
      ],
      keyTakeaway:
        'The 3-way handshake (SYN → SYN-ACK → ACK) proves bidirectional reachability and syncs both initial sequence numbers.',
    },
  },
  {
    id: 'seed-cs-8',
    divisionId: 'cs-core',
    topic: 'SDLC',
    difficulty: 'Easy',
    mode: 'MCQ',
    prompt:
      'In Agile/Scrum SDLC, which practice best describes Continuous Integration (CI)?',
    options: [
      'Deploying directly to production once every 6 months after manual QA.',
      'Developers merging code frequently into a shared repository with automated builds and tests running on every commit.',
      'Writing all requirements upfront before any prototype or code is written.',
      'Replacing unit tests with end-of-sprint retrospective meetings.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Continuous Integration encourages small, frequent merges to main/trunk backed by automated compilation, linting, and test suites to catch integration defects early.',
      whyWrongByOption: [
        'Incorrect: Infrequent big-bang releases describe Waterfall-style cycles, not CI.',
        'Correct: Frequent integration + automated build & test verification is the core of CI.',
        'Incorrect: Big upfront specification is characteristic of the Waterfall model.',
        'Incorrect: Retrospectives are process reviews and never replace automated testing.',
      ],
      keyTakeaway:
        'CI catches integration bugs within minutes via frequent merges and automated test pipelines.',
    },
  },

  // =========================================================================
  // DIVISION 3: DSA (8 questions)
  // =========================================================================
  {
    id: 'seed-dsa-1',
    divisionId: 'dsa',
    topic: 'Arrays',
    difficulty: 'Medium',
    mode: 'OA Style',
    prompt: 'What does this function return when called with `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]`?',
    codeSnippet: {
      language: 'python',
      code: `def solve(nums):
    curr = best = nums[0]
    for x in nums[1:]:
        curr = max(x, curr + x)
        best = max(best, curr)
    return best`,
    },
    options: ['5', '6', '7', '4'],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'This is Kadane’s Algorithm for Maximum Subarray Sum. The optimal contiguous subarray is `[4, -1, 2, 1]`, whose sum is `4 + (-1) + 2 + 1 = 6`.',
      whyWrongByOption: [
        'Incorrect: Check subarray `[4, -1, 2, 1]`; its sum exceeds 5.',
        'Correct: Kadane’s algorithm tracks `curr` ending at index i and finds max subarray `[4, -1, 2, 1]` = 6.',
        'Incorrect: No contiguous subarray reaches 7 because `-5` separates `[4, -1, 2, 1]` from the trailing `4`.',
        'Incorrect: 4 is a single element; extending to `[4, -1, 2, 1]` increases the sum to 6.',
      ],
      keyTakeaway:
        'Kadane’s Algorithm runs in O(N) time and O(1) space by deciding at each element whether to extend the current subarray or start fresh.',
    },
  },
  {
    id: 'seed-dsa-2',
    divisionId: 'dsa',
    topic: 'Strings',
    difficulty: 'Medium',
    mode: 'OA Style',
    prompt: 'What is the output of `longest_unique("abba")` using the sliding-window function below?',
    codeSnippet: {
      language: 'python',
      code: `def longest_unique(s):
    seen = {}
    left = ans = 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = right
        ans = max(ans, right - left + 1)
    return ans`,
    },
    options: ['1', '2', '3', '4'],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Trace on `"abba"`: r=0("a") -> left=0, ans=1; r=1("b") -> left=0, ans=2; r=2("b") -> left=2, ans=2; r=3("a") -> `seen["a"]=0 < left=2`, so `left` stays 2 (never moves backward!), ans = max(2, 3-2+1) = 2.',
      whyWrongByOption: [
        'Incorrect: `"ab"` and `"ba"` both have 2 unique characters.',
        'Correct: The longest substring without repeating characters in `"abba"` has length 2 (`"ab"` or `"ba"`).',
        'Incorrect: A common bug is forgetting `seen[ch] >= left`, which would wrongly move `left` backward to 1 on the second `"a"` and output 3.',
        'Incorrect: `"abba"` has duplicate characters.',
      ],
      keyTakeaway:
        'In sliding-window substring problems, ensure the left pointer is monotonically non-decreasing (`left = max(left, seen[ch] + 1)`).',
    },
  },
  {
    id: 'seed-dsa-3',
    divisionId: 'dsa',
    topic: 'Trees',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'Which traversal of a Binary Search Tree (BST) always visits node values in sorted non-decreasing order?',
    options: [
      'Preorder (Root, Left, Right)',
      'Inorder (Left, Root, Right)',
      'Postorder (Left, Right, Root)',
      'Level-order (BFS)',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'In a BST, every key in the left subtree is `<=` root and every key in the right subtree is `>=` root. Visiting Left → Root → Right (Inorder) therefore yields sorted ascending order.',
      whyWrongByOption: [
        'Incorrect: Preorder visits the root first, useful for serializing/cloning trees, not sorted output.',
        'Correct: Inorder traversal of a BST outputs elements in sorted order in O(N) time.',
        'Incorrect: Postorder visits children before root, useful for deleting trees or bottom-up DP.',
        'Incorrect: Level-order visits by depth, not key order.',
      ],
      keyTakeaway:
        'Inorder traversal of a BST produces a sorted sequence — useful for validating BSTs and finding the kth smallest element.',
    },
  },
  {
    id: 'seed-dsa-4',
    divisionId: 'dsa',
    topic: 'Graphs',
    difficulty: 'Hard',
    mode: 'Interview Concept',
    prompt:
      'Why does standard Dijkstra’s shortest-path algorithm fail when a graph contains negative-weight edges?',
    options: [
      'Priority queues cannot store negative integers.',
      'Dijkstra greedily finalizes the closest unvisited node assuming path lengths only increase; a later negative edge can create a shorter path to an already-finalized node.',
      'Dijkstra only works on directed acyclic graphs (DAGs).',
      'Negative edges always create an infinite loop even without cycles.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Dijkstra’s greedy invariant relies on non-negative edge weights (`w >= 0`), ensuring `dist[u]` cannot be improved after `u` is popped/settled. A negative edge downstream can invalidate that greedy choice.',
      whyWrongByOption: [
        'Incorrect: Heaps/priority queues handle negative numbers without issue.',
        'Correct: Negative edges violate the monotonic distance invariant, so settled nodes might later need relaxation.',
        'Incorrect: Dijkstra works on general cyclic graphs as long as weights are non-negative.',
        'Incorrect: Negative edges without negative cycles do not form infinite loops; Bellman-Ford handles them cleanly in O(V·E).',
      ],
      keyTakeaway:
        'Use Dijkstra for non-negative weights (O((V+E) log V)), and Bellman-Ford or SPFA when negative weights may exist.',
    },
  },
  {
    id: 'seed-dsa-5',
    divisionId: 'dsa',
    topic: 'Dynamic Programming',
    difficulty: 'Hard',
    mode: 'OA Style',
    prompt:
      'In the 0/1 Knapsack problem with capacity `W` and `N` items, why does the 1D space-optimized DP loop iterate capacity `w` BACKWARDS from `W` down to `weight[i]`?',
    codeSnippet: {
      language: 'cpp',
      code: `for (int i = 0; i < N; i++) {
    for (int w = W; w >= weight[i]; w--) {
        dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
    }
}`,
    },
    options: [
      'To improve CPU cache locality only; iterating forwards gives the exact same answer.',
      'So `dp[w - weight[i]]` still holds the value from the previous row (`i - 1`), ensuring each item is used at most once.',
      'Because `dp` must be sorted in descending order after each item.',
      'Iterating backwards turns 0/1 Knapsack into Unbounded Knapsack.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'When updating `dp[w]` using `dp[w - weight[i]]`, iterating from right to left ensures `dp[w - weight[i]]` has NOT yet been updated in iteration `i` — preserving the 2D recurrence `dp[i-1][w - weight[i]]` so item `i` is picked at most once.',
      whyWrongByOption: [
        'Incorrect: Iterating forwards reuses item `i` multiple times, solving Unbounded Knapsack instead of 0/1 Knapsack.',
        'Correct: Descending `w` prevents overwriting previous-row states needed by larger capacities.',
        'Incorrect: `dp` values are not sorted descending.',
        'Incorrect: The opposite is true: forward iteration gives Unbounded Knapsack.',
      ],
      keyTakeaway:
        '1D Knapsack rule of thumb: iterate capacity BACKWARDS for 0/1 Knapsack, FORWARDS for Unbounded Knapsack.',
    },
  },
  {
    id: 'seed-dsa-6',
    divisionId: 'dsa',
    topic: 'Time/Space Complexity',
    difficulty: 'Easy',
    mode: 'OA Style',
    prompt: 'What is the tightest Big-O time complexity of the nested loop below?',
    codeSnippet: {
      language: 'javascript',
      code: `for (let i = 1; i <= n; i++) {
  for (let j = i; j <= n; j += i) {
    count++;
  }
}`,
    },
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(n sqrt(n))'],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'For each `i`, the inner loop runs `n / i` times. Summing across `i = 1..n` gives `n * (1 + 1/2 + 1/3 + ... + 1/n)`, which is `n * H_n = O(n log n)` by the Harmonic Series.',
      whyWrongByOption: [
        'Incorrect: The harmonic sum grows logarithmically, so total iterations exceed linear O(n).',
        'Correct: Sum of n/i for i=1..n equals n·H_n = Θ(n log n).',
        'Incorrect: `j += i` jumps by `i` each step, far fewer than `n` steps for large `i`.',
        'Incorrect: The harmonic series evaluates to log n, not sqrt(n).',
      ],
      keyTakeaway:
        'Whenever an inner loop steps by `i` (`n/1 + n/2 + ... + n/n`), think Harmonic Series → `O(n log n)` (like Sieve multiples).',
    },
  },
  {
    id: 'seed-dsa-7',
    divisionId: 'dsa',
    topic: 'Trees',
    difficulty: 'Hard',
    mode: 'Interview Concept',
    prompt:
      'What is the time complexity to find the Lowest Common Ancestor (LCA) of two nodes in a general Binary Tree (not necessarily a BST) with `N` nodes using a single DFS?',
    options: [
      'O(log N) worst-case time',
      'O(N) worst-case time and O(H) recursion stack space',
      'O(N^2) worst-case time',
      'O(1) time without preprocessing',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Without parent pointers or BST ordering, a single post-order DFS checks left and right subtrees in O(N) time, returning the first node where both targets diverge, using O(H) stack space (H = tree height).',
      whyWrongByOption: [
        'Incorrect: O(log N) applies to balanced BSTs or Binary Lifting after O(N log N) preprocessing.',
        'Correct: A single recursive DFS visits each node at most once -> O(N) time and O(H) call stack.',
        'Incorrect: You do not need to re-search subtrees at each node.',
        'Incorrect: O(1) requires Euler Tour + Sparse Table RMQ preprocessing.',
      ],
      keyTakeaway:
        'General Binary Tree LCA takes O(N) with one DFS; for many repeated LCA queries on static trees, preprocess with Binary Lifting for O(log N) per query.',
    },
  },
  {
    id: 'seed-dsa-8',
    divisionId: 'dsa',
    topic: 'Arrays',
    difficulty: 'Easy',
    mode: 'MCQ',
    prompt:
      'Which technique solves "Find two numbers in a SORTED array that sum to target" in O(N) time and O(1) extra space?',
    options: [
      'Hash Map lookup',
      'Two Pointers (left at 0, right at n - 1)',
      'Merge Sort followed by nested loops',
      'Depth-First Search',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'Because the array is already sorted, placing `left = 0` and `right = n - 1` lets you shrink the window monotonically (`left++` if sum < target, `right--` if sum > target) in O(N) time and O(1) space.',
      whyWrongByOption: [
        'Incorrect: Hash Map takes O(N) extra space, whereas sorted Two Pointers takes O(1) space.',
        'Correct: Sorted Two Pointers finds the pair in one linear pass with constant memory.',
        'Incorrect: Nested loops take O(N^2) time.',
        'Incorrect: DFS is unnecessary and suboptimal here.',
      ],
      keyTakeaway:
        'Sorted array + pair target -> Two Pointers for O(N) time and O(1) space; unsorted array -> Hash Map for O(N) time and O(N) space.',
    },
  },

  // =========================================================================
  // DIVISION 4: DATA & AI (8 questions)
  // =========================================================================
  {
    id: 'seed-data-1',
    divisionId: 'data-ai',
    topic: 'SQL',
    difficulty: 'Medium',
    mode: 'OA Style',
    prompt: 'What is the logical execution order of SQL clauses when a database evaluates a `SELECT` query?',
    codeSnippet: {
      language: 'sql',
      code: `SELECT department, COUNT(*) AS emp_count
FROM employees
WHERE salary > 60000
GROUP BY department
HAVING COUNT(*) >= 3
ORDER BY emp_count DESC;`,
    },
    options: [
      'SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY',
      'FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY',
      'FROM -> GROUP BY -> WHERE -> SELECT -> HAVING -> ORDER BY',
      'WHERE -> FROM -> SELECT -> GROUP BY -> HAVING -> ORDER BY',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'SQL evaluates `FROM` (gather rows) -> `WHERE` (filter individual rows) -> `GROUP BY` (aggregate buckets) -> `HAVING` (filter groups) -> `SELECT` (project expressions/aliases) -> `ORDER BY` (sort result). That is why `WHERE` cannot use `SELECT` aliases, while `ORDER BY` can.',
      whyWrongByOption: [
        'Incorrect: `SELECT` is written first syntactically, but evaluated after `HAVING`.',
        'Correct: `FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY` is the standard SQL logical pipeline.',
        'Incorrect: `WHERE` filters rows BEFORE `GROUP BY` forms groups.',
        'Incorrect: `FROM` must identify the source table before `WHERE` can filter rows.',
      ],
      keyTakeaway:
        'Remember SQL logical order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
    },
  },
  {
    id: 'seed-data-2',
    divisionId: 'data-ai',
    topic: 'Python',
    difficulty: 'Medium',
    mode: 'OA Style',
    prompt: 'What will the following Python code print?',
    codeSnippet: {
      language: 'python',
      code: `def add_item(val, bucket=[]):
    bucket.append(val)
    return bucket

print(add_item(1))
print(add_item(2))`,
    },
    options: [
      '[1] and [2]',
      '[1] and [1, 2]',
      '[1] and TypeError',
      '[] and [2]',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'In Python, default argument values are evaluated ONCE when `def` executes, not on each function call. Both calls mutate the exact same list object `bucket`, printing `[1]` then `[1, 2]`.',
      whyWrongByOption: [
        'Incorrect: A fresh list is NOT created per call when `[]` is used as a default parameter.',
        'Correct: Mutable default arguments persist across calls, accumulating `[1]` then `[1, 2]`.',
        'Incorrect: No error is raised; mutating a default list is valid Python (though an anti-pattern).',
        'Incorrect: `bucket.append(1)` mutates and returns the list with `1` inside.',
      ],
      keyTakeaway:
        'Never use mutable default arguments (`[]`, `{}`) in Python; use `bucket=None` and initialize `if bucket is None: bucket = []`.',
    },
  },
  {
    id: 'seed-data-3',
    divisionId: 'data-ai',
    topic: 'Statistics & Probability',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'A screening test for a rare bug has 99% sensitivity (true positive rate) and 99% specificity (true negative rate). If only 1% of builds actually have the bug, roughly what is the probability a build flagged positive truly has the bug?',
    options: ['99%', '50%', '10%', '75%'],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'By Bayes’ Theorem, out of 10,000 builds: 100 have the bug (99 flag positive), and 9,900 do not (1% false positive = 99 flag positive). Precision = 99 / (99 + 99) = 50%!',
      whyWrongByOption: [
        'Incorrect: 99% ignores the low base rate (base-rate fallacy).',
        'Correct: True Positives (0.99×0.01) equal False Positives (0.01×0.99), giving P(Bug | +) = 50%.',
        'Incorrect: Re-evaluate `0.0099 / (0.0099 + 0.0099)`.',
        'Incorrect: Equal TP and FP counts yield 50%, not 75%.',
      ],
      keyTakeaway:
        'Always apply Bayes’ Theorem when base rates are imbalanced — high accuracy/specificity alone can still yield low precision.',
    },
  },
  {
    id: 'seed-data-4',
    divisionId: 'data-ai',
    topic: 'Machine Learning',
    difficulty: 'Medium',
    mode: 'Interview Concept',
    prompt:
      'For a fraud detection classifier where only 0.5% of transactions are fraudulent, which evaluation metric pair is most informative?',
    options: [
      'Raw Accuracy and Mean Squared Error',
      'Precision-Recall AUC (PR-AUC) and F1 / Recall at fixed precision',
      'R-squared (R^2) and Adjusted R-squared',
      'Silhouette Score and Elbow Inertia',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'With 99.5% negative samples, predicting "not fraud" always achieves 99.5% accuracy while catching zero fraud. PR-AUC focuses directly on minority-class precision and recall without being inflated by huge true-negative counts.',
      whyWrongByOption: [
        'Incorrect: Accuracy is misleading on heavily imbalanced classes, and MSE is for regression.',
        'Correct: PR-AUC and Precision/Recall tradeoffs directly evaluate minority-class detection.',
        'Incorrect: R-squared is a regression goodness-of-fit metric.',
        'Incorrect: Silhouette Score and Inertia evaluate unsupervised clustering, not binary classification.',
      ],
      keyTakeaway:
        'On highly imbalanced classification tasks, prefer PR-AUC, F1, and recall@precision over raw accuracy.',
    },
  },
  {
    id: 'seed-data-5',
    divisionId: 'data-ai',
    topic: 'Machine Learning',
    difficulty: 'Easy',
    mode: 'MCQ',
    prompt:
      'What is the primary effect of L1 (Lasso) regularization compared to L2 (Ridge) regularization?',
    options: [
      'L1 shrinks all weights equally without ever setting any to exact zero.',
      'L1 drives less important feature weights to exact zero, performing implicit feature selection.',
      'L1 increases model variance to reduce training bias.',
      'L1 can only be applied to tree-based models like Random Forests.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'The diamond-shaped constraint region of L1 (`λ Σ|w_i|`) causes optimal solutions to intersect at axes corners, setting irrelevant weights to exact zero (sparse models).',
      whyWrongByOption: [
        'Incorrect: Shrinking weights smoothly toward zero without exact zeros describes L2 (Ridge).',
        'Correct: L1 produces sparse weights (zeros), acting as built-in feature selection.',
        'Incorrect: Regularization reduces variance (overfitting), not increases it.',
        'Incorrect: L1/L2 penalties apply to parametric models (linear/logistic regression, neural nets), not decision tree splits.',
      ],
      keyTakeaway:
        'L1 (Lasso) = sparsity & feature selection; L2 (Ridge) = smooth weight decay & handling multicollinearity.',
    },
  },
  {
    id: 'seed-data-6',
    divisionId: 'data-ai',
    topic: 'Deep Learning',
    difficulty: 'Hard',
    mode: 'Interview Concept',
    prompt:
      'In Transformer self-attention, why are the dot products `Q · K^T` divided by `sqrt(d_k)` before applying Softmax?',
    options: [
      'To convert attention scores into integer token indices.',
      'To prevent large dot-product magnitudes for high `d_k` from pushing Softmax into regions with vanishingly small gradients.',
      'To make the attention matrix symmetric.',
      'To eliminate the need for positional encodings.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'If `q` and `k` have unit variance components, their dot product has variance `d_k`. For large `d_k`, large logits saturate Softmax (putting almost all probability on one element), resulting in tiny gradients. Scaling by `1/sqrt(d_k)` restores unit variance.',
      whyWrongByOption: [
        'Incorrect: Attention weights remain continuous floats between 0 and 1.',
        'Correct: Scaling by `sqrt(d_k)` stabilizes Softmax variance and avoids vanishing gradients.',
        'Incorrect: `Q` and `K` use separate projections, so `Q·K^T` is intentionally asymmetric.',
        'Incorrect: Positional encodings are still required because self-attention is permutation-equivariant.',
      ],
      keyTakeaway:
        'Scaled Dot-Product Attention divides by `sqrt(d_k)` to keep pre-Softmax variance at 1 and prevent gradient saturation.',
    },
  },
  {
    id: 'seed-data-7',
    divisionId: 'data-ai',
    topic: 'Power BI',
    difficulty: 'Medium',
    mode: 'MCQ',
    prompt:
      'In Power BI data modeling, why is a Star Schema preferred over a single flat denormalized table or deep snowflake chains?',
    options: [
      'Star Schemas disable DAX measures so visuals load faster.',
      'Separating clean Dimension tables (filters/slicers) from Fact tables (metrics) simplifies DAX filter propagation, reduces model size, and improves VertiPaq compression.',
      'Power BI cannot create relationships unless every table is connected many-to-many.',
      'Star Schemas store images inside SQL Views automatically.',
    ],
    correctIndex: 1,
    explanation: {
      whyCorrect:
        'The VertiPaq columnar engine compresses numeric fact columns efficiently and propagates 1-to-many single-direction filters cleanly from small Dimension tables to Fact tables, preventing ambiguous filter paths.',
      whyWrongByOption: [
        'Incorrect: Star Schemas actually empower clean, accurate DAX measures (like `CALCULATE`).',
        'Correct: Dimension-to-Fact 1:* relationships optimize VertiPaq compression, query speed, and DAX clarity.',
        'Incorrect: 1-to-many single-direction relationships are preferred over many-to-many.',
        'Incorrect: Star Schema is a dimensional modeling pattern, unrelated to storing images.',
      ],
      keyTakeaway:
        'Model Power BI datasets as Star Schemas: 1-to-many relationships flowing from Dimension tables down into Fact tables.',
    },
  },
  {
    id: 'seed-data-8',
    divisionId: 'data-ai',
    topic: 'SQL',
    difficulty: 'Hard',
    mode: 'OA Style',
    prompt: 'What is the key difference between `RANK()` and `DENSE_RANK()` for scores `[100, 100, 90]` ordered descending?',
    codeSnippet: {
      language: 'sql',
      code: `SELECT player, score,
  RANK() OVER (ORDER BY score DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY score DESC) AS drnk
FROM scores;`,
    },
    options: [
      'RANK() gives [1, 1, 3]; DENSE_RANK() gives [1, 1, 2].',
      'RANK() gives [1, 2, 3]; DENSE_RANK() gives [1, 1, 2].',
      'RANK() gives [1, 1, 2]; DENSE_RANK() gives [1, 1, 3].',
      'Both return [1, 1, 3] whenever ties exist.',
    ],
    correctIndex: 0,
    explanation: {
      whyCorrect:
        'Both assign identical ranks (`1, 1`) to tied rows, but `RANK()` leaves a gap equal to the number of tied rows (jumping to `3`), whereas `DENSE_RANK()` leaves no gaps (continuing at `2`).',
      whyWrongByOption: [
        'Correct: `RANK()` skips rank 2 -> [1, 1, 3]; `DENSE_RANK()` has no gaps -> [1, 1, 2].',
        'Incorrect: [1, 2, 3] is produced by `ROW_NUMBER()`, not `RANK()`.',
        'Incorrect: The definitions of `RANK()` and `DENSE_RANK()` are swapped here.',
        'Incorrect: `DENSE_RANK()` never skips rank numbers.',
      ],
      keyTakeaway:
        'Window ranking cheat-sheet on `[100, 100, 90]`: `ROW_NUMBER` = 1,2,3 | `RANK` = 1,1,3 | `DENSE_RANK` = 1,1,2.',
    },
  },
];

export const SEED_QUESTIONS: Question[] = RAW_SEED_QUESTIONS.map((q) => ({
  ...q,
  contentHash: hashPrompt(q.prompt),
  source: 'seed',
}));
