const lessons = {
  Arrays: [
    'An array is an indexed sequence. Read by index in constant time; searching or inserting near the front usually takes a linear scan or shift.',
    'Track a running maximum in one pass through [4, 8, 2]. This takes O(n) time and O(1) extra space.',
    'Check bounds and do not assume lookup, insertion, and deletion have equal costs.',
  ],
  Hashing: [
    'A hash function maps keys to buckets so maps and sets can find values quickly on average. Collisions mean this is an expected, not absolute, guarantee.',
    'Count characters with a map, or use a set to detect a repeated value without rescanning earlier values.',
    'Use stable keys and account for equality semantics; a map is not necessarily ordered.',
  ],
  'Two Pointers': [
    'Two indices move through data under an invariant. Sorted or monotonic input often lets each pointer move only forward, replacing nested scans.',
    'On sorted values, compare the ends to a target sum. Move left up if the sum is small, and right down if it is large.',
    'Explain why discarding a range cannot discard a valid answer.',
  ],
  'Sliding Window': [
    'A window is a contiguous range whose state is updated as its endpoints move. Reusing state avoids recomputing every range.',
    'For the longest unique substring, expand the right edge and move the left edge past a duplicate while maintaining a set.',
    'Remove departing values from counts correctly; distinguish fixed-size from condition-based windows.',
  ],
  'Binary Search': [
    'Binary search halves an ordered search space. It needs a monotonic condition so one half can safely be discarded at every step.',
    'To find the first value >= x, maintain a half-open interval [low, high); move low when mid is too small, otherwise move high.',
    'Choose inclusive or half-open bounds deliberately to avoid off-by-one bugs.',
  ],
  'Linked Lists': [
    'Nodes link to their neighbors instead of relying on adjacent memory. Insertion after a known node is O(1), though finding it requires traversal.',
    'Reverse a list using previous, current, and next references. Save next before replacing current.next.',
    'Handle empty, single-node, and cyclic lists; do not overwrite a link before saving it.',
  ],
  'Stacks and Queues': [
    'Stacks are last-in first-out; queues are first-in first-out. Their access order makes them useful for parsing, traversal, and scheduling.',
    'A stack checks matching brackets. A queue drives breadth-first traversal one level at a time.',
    'Pick the structure from the required order and use an efficient deque for repeated front removals.',
  ],
  Trees: [
    'Trees model hierarchies. A binary search tree adds ordering; a balanced tree keeps height near log n for efficient operations.',
    'In-order traversal of a binary search tree visits values in sorted order.',
    'A skewed tree can have linear height; consider recursion limits and balancing guarantees.',
  ],
  Graphs: [
    'Graphs represent vertices and relationships. Edges may be directed, weighted, or disconnected; adjacency lists use O(V+E) space.',
    'BFS finds shortest paths in unweighted graphs; DFS explores components and can help detect cycles.',
    'Mark nodes visited when enqueuing or entering to prevent duplicate work.',
  ],
  'Dynamic Programming': [
    'DP stores results for overlapping subproblems. Define state, transition, base cases, and evaluation order; memoization caches recursion and tabulation fills a table.',
    'For one or two step climbs, ways[n] = ways[n-1] + ways[n-2], with the first two values as base cases.',
    'Prove the state contains enough information and that choices are neither skipped nor double counted.',
  ],
  'JavaScript Essentials': [
    'JavaScript uses lexical scope, first-class functions, objects, and an event loop. Promises and async functions represent asynchronous work.',
    'Closures retain surrounding variables; await makes promise continuation easier to read without blocking the event loop.',
    'Understand references, mutation, equality, and asynchronous ordering.',
  ],
  'ES6+ JavaScript': [
    'Modern syntax includes block-scoped let/const, destructuring, modules, spread, and array transformations.',
    'Use map to transform a list, filter to select items, and explicit import/export to define module boundaries.',
    'Spread makes only a shallow copy. Prefer clarity over long chains of array methods.',
  ],
  'React Fundamentals': [
    'React composes interfaces from components. Props pass inputs; state represents changing values; rendering derives UI from current data.',
    'Map a task list into elements with stable keys. A state setter triggers a render from updated state.',
    'Do not mutate state directly or use unstable list keys.',
  ],
  'React Hooks': [
    'Hooks add state and effects to function components. useState stores local state; useEffect synchronizes with external systems.',
    'Fetch when a query changes and clean up stale requests. A custom hook can reuse session logic.',
    'Call hooks at the top level and list reactive effect dependencies.',
  ],
  'Node.js': [
    'Node.js runs JavaScript on an event-driven server runtime. Async I/O lets the process serve other work while network or disk operations wait.',
    'Use streams for data larger than memory and async functions for I/O operations.',
    'CPU-heavy synchronous tasks can stall all requests. Handle rejected promises.',
  ],
  'Express REST APIs': [
    'Express connects HTTP routes to middleware and handlers. Middleware can authenticate, parse, validate, log, and pass failures to centralized handling.',
    'POST /tasks validates a title, creates a user-owned record, and returns 201.',
    'Validate IDs and inputs; scope private queries to the signed-in user, not just a supplied ID.',
  ],
  'MongoDB Modeling': [
    'MongoDB stores BSON documents. Embed data read together; reference large, shared, or independently changing records.',
    'Embed a small address in a user document; store many study sessions in their own collection with a user and date index.',
    'Design from query patterns and avoid unbounded arrays or duplicated facts without a consistency plan.',
  ],
  Authentication: [
    'Authentication verifies identity; authorization grants permissions. Passwords must be salted and hashed, never stored in plaintext.',
    'After password verification, issue a signed session cookie; middleware validates it before private controllers run.',
    'Use HTTP-only secure cookies in production, rate limits, and user-scoped record queries.',
  ],
};

Object.assign(lessons, {
  'DBMS Fundamentals': [
    'A DBMS coordinates durable storage, queries, concurrency, constraints, and recovery between application code and physical data.',
    'A transaction log lets a database restore committed work after a crash; the query planner selects an index or scan based on the request.',
    'Check transaction boundaries and access patterns, not just whether a query returns a result.',
  ],
  'SQL vs NoSQL': [
    'Relational databases use tables, constraints, and joins. NoSQL includes document, key-value, wide-column, and graph systems with different access models.',
    'Orders and line items can be relational tables with foreign keys, or a document with embedded items when that matches the common read.',
    'Choose from consistency, query shape, relationships, scale, and operational experience, not from a claim that one kind is always faster.',
  ],
  'Keys and Constraints': [
    'Primary keys identify rows; foreign keys preserve relationships. Unique, not-null, and check constraints protect data at its storage boundary.',
    'A unique email constraint prevents duplicate accounts even when two signup requests race at the same time.',
    'Application checks can race. Let database constraints be authoritative and return understandable conflict errors.',
  ],
  'SQL Joins': [
    'Joins combine rows through related columns. INNER keeps matching pairs; LEFT keeps every left row and supplies NULL for a missing right side.',
    'Join customers to orders on customer_id. Use LEFT JOIN to retain customers who have never ordered.',
    'One-to-many joins multiply rows. Aggregate at the intended level to avoid inflated counts and totals.',
  ],
  Normalization: [
    'Normalization separates facts to reduce duplication and update anomalies. It uses dependencies to determine which facts belong together.',
    'Store each customer address once instead of copying it to every order; an address update then has one authoritative record.',
    'Read-heavy products may deliberately duplicate data, but must define how copies stay consistent.',
  ],
  Indexes: [
    'An index is an auxiliary structure for finding rows without scanning all data. B-trees support ordered and range lookups; other types suit other predicates.',
    'An index on (user_id, created_at) can serve newest sessions for one user. Field order affects compound-index usefulness.',
    'Indexes cost storage and writes. Add them for measured query patterns and inspect execution plans.',
  ],
  'Transactions and ACID': [
    'Transactions group operations. ACID describes atomicity, consistency, isolation, and durability under partial failure and concurrent work.',
    'A transfer debits one account and credits another in one transaction; if either step fails, both changes roll back.',
    'Keep transactions short and understand actual isolation and retry behavior in your chosen database.',
  ],
  'MongoDB Aggregation': [
    'Aggregation pipelines transform documents: match filters, project shapes, group calculates summaries, and sort orders results.',
    'Match sessions for a date range, group by user, and sum durationMinutes to calculate study time.',
    'Pipeline order affects performance and output. Preserve needed fields and inspect explain results for expensive stages.',
  ],
  'Introduction to AI': [
    'AI covers systems that perform tasks associated with perception, reasoning, learning, and decisions. Some use explicit rules; others learn parameters from data.',
    'A route planner searches a graph using defined costs, while a classifier learns labels from examples. Both solve tasks commonly called AI.',
    'Define the task and success measure first. Outputs can be biased or uncertain, so consequential uses need oversight.',
  ],
  'Machine Learning': [
    'ML fits a model to examples to predict or organize unseen data. Supervised uses labels; unsupervised finds structure; reinforcement learns from rewards.',
    'Train a spam classifier on labeled messages, then evaluate it with separate examples it never saw during training.',
    'Watch for data leakage, imbalance, changing data, and metrics that hide costly mistakes.',
  ],
  'Neural Networks': [
    'Neural networks compose parameterized layers and nonlinear activations. Backpropagation computes gradients; an optimizer adjusts weights to reduce loss.',
    'An image classifier transforms pixel values through hidden layers into class scores and learns from cross-entropy error.',
    'More layers do not guarantee improvement. Check validation performance and data quality.',
  ],
  'Natural Language Processing': [
    'NLP represents and analyzes language for tasks such as classification, entity extraction, translation, search, and generation.',
    'A ticket classifier tokenizes support messages and learns to assign issue labels from reviewed examples.',
    'Language varies by domain and community. Evaluate subgroups and treat generated statements as unverified until checked.',
  ],
  'Large Language Models': [
    'LLMs predict likely next tokens from context. Tokenization creates model units; attention combines information across the context window.',
    'Given a passage and question, a model can generate an answer from learned patterns and the provided text.',
    'Fluent output may still be false. Ground important answers in trusted evidence and protect private input.',
  ],
  'Prompt Engineering': [
    'A prompt defines task, context, constraints, examples, and desired format. Reducing ambiguity makes model behavior easier to evaluate.',
    'Request a JSON object with named fields, define each field, show a valid example, and specify how unknown values should appear.',
    'Prompts do not guarantee correctness. Test representative edge cases and validate output programmatically.',
  ],
  Embeddings: [
    'Embeddings map text or other data to vectors where semantic similarity is represented by geometric closeness.',
    'Embed a query and document chunks, then rank by cosine similarity. The nearest chunk is a retrieval candidate, not proof.',
    'Keep models consistent between indexing and queries; measure relevance using real questions.',
  ],
  'Retrieval Augmented Generation': [
    'RAG retrieves source material at question time and supplies it to a language model, combining searchable knowledge with generation.',
    'Chunk documents, embed and index them, retrieve relevant passages, then ask the model to answer with citations to those passages.',
    'Poor retrieval cannot be solved by a longer prompt. Measure evidence coverage and handle questions with no adequate source.',
  ],
  'AI Agents': [
    'Agents use a model to choose actions, call tools, observe results, and continue toward a goal. The application controls available tools and stopping rules.',
    'A bounded research agent can search approved sources, summarize results, and stop after a limited number of calls.',
    'Treat tool arguments as untrusted. Enforce permissions, timeouts, action limits, and human approval for consequential changes.',
  ],
});

Object.assign(lessons, {
  'Client Server Architecture': [
    'A client requests capabilities from a server over a protocol. The server owns shared rules and data while clients present interfaces.',
    'A browser calls an HTTPS API; the server validates a session, reads a database, and returns JSON.',
    'Network calls fail, delay, or repeat. Design timeouts, safe retries, and clear trust boundaries.',
  ],
  'HTTP and HTTPS': [
    'HTTP defines methods, status codes, headers, and representations. HTTPS adds TLS encryption and server authentication in transit.',
    'GET /topics retrieves data; POST /topics creates a resource and commonly returns 201. Cache headers describe safe reuse.',
    'HTTPS does not provide authorization after data reaches your server. Validate and authorize there too.',
  ],
  'Load Balancing': [
    'A load balancer routes traffic among instances using a policy and health checks, helping distribute demand and bypass unavailable servers.',
    'A balancer can route across stateless API replicas and remove one that fails its readiness probe.',
    'It cannot fix a saturated database or stateful design. Monitor latency and remove single points of failure.',
  ],
  Caching: [
    'A cache stores reusable results to reduce latency and work. Cache-aside loads on misses; write-through updates cache during writes.',
    'Cache public topic articles by ID and invalidate them when an article changes.',
    'Staleness and invalidation are difficult. Include authorization context in private cache keys and set intentional expiry.',
  ],
  'Rate Limiting': [
    'Rate limits bound requests over time. Token buckets allow controlled bursts; fixed windows are simple but may burst at boundaries.',
    'Limit login attempts per account or client and return 429 with retry guidance when the budget is spent.',
    'Account for proxies and distributed servers. Limits complement authentication and abuse monitoring.',
  ],
  'Message Queues': [
    'Queues decouple producers and consumers and absorb bursts. Work completes asynchronously and may be delivered more than once.',
    'An API queues report generation and returns a job ID; a worker records completion for later retrieval.',
    'Make handlers idempotent and define retries, dead-letter behavior, and queue-age monitoring.',
  ],
  'Linux Fundamentals': [
    'Linux exposes files, processes, permissions, devices, and logs through standard interfaces. Shell tools compose with pipes and redirection.',
    'Use pwd and ls to inspect, rg to search, ps to check processes, and logs to diagnose a service.',
    'Check the working directory and permissions before recursive or privileged commands.',
  ],
  'Docker Containers': [
    'A container runs a process from an image while sharing the host kernel. Images are layered build artifacts; containers are runtime instances.',
    'A Dockerfile installs dependencies and defines a start command so the same image can run in test and deployment.',
    'Containers are not VMs and do not guarantee persistent data. Avoid embedding secrets in image layers.',
  ],
  'CI/CD': [
    'Continuous integration checks merged changes; delivery keeps releases ready; deployment can publish passing changes automatically.',
    'A pipeline installs dependencies, runs checks, builds one artifact, and promotes that same artifact through environments.',
    'Protect pipeline secrets and make deploys observable with a tested rollback plan.',
  ],
  'Kubernetes Basics': [
    'Kubernetes reconciles desired state. Deployments manage replicated Pods; Services provide stable networking to ready Pods.',
    'Declare three API replicas; failed Pods are replaced and a Service routes requests to healthy ones.',
    'It adds complexity. Set resource requests, probes, access controls, and use it only when needed.',
  ],
  'AWS Fundamentals': [
    'AWS offers on-demand compute, storage, databases, networking, and identity services. IAM policies define which identities may act on resources.',
    'An app can run on managed compute, store uploads in S3, use a database, and access the bucket through a limited role.',
    'Use least privilege, budgets, backups, and recovery plans; cloud resources can keep costing while idle.',
  ],
  'TCP and UDP': [
    'TCP provides an ordered reliable byte stream with retransmission. UDP sends datagrams without built-in delivery guarantees.',
    'File transfer values reliability; voice may prefer UDP so late packets do not delay fresh audio.',
    'Select based on application behavior. UDP apps must handle loss when reliability matters.',
  ],
  'DNS and HTTP': [
    'DNS resolves names to records; HTTP exchanges requests and responses. DNS caching reduces lookups but can delay changes.',
    'A browser resolves a hostname, connects, negotiates TLS, then requests a URL path over HTTP.',
    'Consider DNS TTLs, record type, certificate names, and the distinction between hostname and path.',
  ],
  'Processes and Threads': [
    'Processes have separate address spaces; threads share memory inside a process. Sharing is efficient but can cause races.',
    'A worker pool runs tasks concurrently; protect a shared counter from simultaneous updates.',
    'Bound worker counts and choose isolation versus shared-memory communication intentionally.',
  ],
  'Virtual Memory': [
    'Virtual memory maps each process address space to physical pages, providing isolation and flexible memory management.',
    'Page tables translate virtual addresses. A page fault may load a page or report invalid access.',
    'Large virtual address space is not physical RAM. Excessive paging causes severe slowdowns.',
  ],
  'Classes and Objects': [
    'Classes describe object shape and behavior; objects are instances. Encapsulation keeps state rules close to operations.',
    'A StudySession can validate duration through its constructor rather than allowing callers to create invalid values.',
    'Prefer focused responsibilities and make invalid states difficult to represent.',
  ],
  Composition: [
    'Composition combines smaller functions or objects into larger behavior, keeping parts replaceable without deep inheritance.',
    'A notification service can combine a sender, template renderer, and preference checker.',
    'Keep abstractions aligned with independently changing responsibilities.',
  ],
  'Data Representation': [
    'Bits encode numbers, text, images, and instructions. An encoding or type determines what those bit patterns mean.',
    'UTF-8 uses variable-length bytes, so a character count may differ from a byte count.',
    'Make encoding, precision, signedness, and byte order explicit across boundaries.',
  ],
  'Complexity Analysis': [
    'Complexity describes growth in resources as input grows. Big-O expresses asymptotic bounds while omitting constants and smaller terms.',
    'Nested scans may need O(n^2) comparisons; sorting often takes O(n log n).',
    'State what n measures and distinguish worst-case, average, and amortized cost.',
  ],
  'Web Security Basics': [
    'Web security protects data and availability across browsers, APIs, and stores. Threat modeling identifies assets and trust boundaries.',
    'Escape untrusted HTML, validate server input, and parameterize database queries to reduce injection risks.',
    'Client validation is for experience; authorization and validation must also happen server-side.',
  ],
  'Authentication and Authorization': [
    'Authentication establishes identity; authorization determines access to a resource. Both belong at trusted server boundaries.',
    'A valid session identifies the user; a note query still checks both note ID and that user ID.',
    'A valid session does not grant access to every record. Test object access with multiple users.',
  ],
  'Type Systems': [
    'Types constrain values and operations, detecting invalid combinations at compile time or runtime. They make interfaces and states explicit.',
    'A union can represent loading, success, and failure without ambiguous boolean combinations.',
    'Validate untrusted runtime data; static types cannot prove an external response is valid.',
  ],
  Compilation: [
    'Compilers parse, check, transform, optimize, and generate another representation. Interpreters evaluate a program representation at runtime.',
    'A web build resolves modules, transforms syntax, and bundles assets; a native compiler may emit machine code.',
    'Keep toolchains reproducible and distinguish build errors from runtime failures.',
  ],
  'Git Fundamentals': [
    'Git records content-addressed snapshots. Commits reference trees and parents; branches are movable names pointing to commits.',
    'Inspect status, stage intended files, and create a focused commit with a descriptive message.',
    'Review staged diffs and never commit secrets. Local commits are not pushed automatically.',
  ],
  'Branching and Merging': [
    'Branches let changes evolve independently from a shared commit. Merging combines histories and may require resolving overlap.',
    'Make a short-lived feature branch, review it, run checks, then merge it into the shared branch.',
    'Resolve conflicts by understanding intent from both sides; avoid rewriting shared history casually.',
  ],
});
const samples = {
  Arrays:
    'const values = [4, 8, 2];\nlet largest = values[0];\nfor (const value of values) largest = Math.max(largest, value);',
  Hashing:
    'const counts = new Map();\nfor (const char of "level") counts.set(char, (counts.get(char) || 0) + 1);',
  'Binary Search':
    'let low = 0, high = values.length;\nwhile (low < high) {\n  const mid = Math.floor((low + high) / 2);\n  if (values[mid] < target) low = mid + 1; else high = mid;\n}',
  'React Fundamentals': 'function Topic({ title }) {\n  return <h2>{title}</h2>;\n}',
  'Express REST APIs': "router.post('/tasks', requireAuth, validateTask, createTask);",
  'SQL Joins':
    'SELECT c.name, o.id\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id;',
  Indexes: 'CREATE INDEX sessions_user_date\nON sessions (user_id, created_at DESC);',
  'MongoDB Aggregation':
    '[\n  { $match: { user: userId } },\n  { $group: { _id: "$user", minutes: { $sum: "$durationMinutes" } } }\n]',
  'Docker Containers':
    'FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD ["npm", "start"]',
  'Git Fundamentals': 'git status\ngit add src/\ngit commit -m "Add topic progress endpoint"',
};
export function buildArticle(category, title, description) {
  const [explanation, example, pitfall] = lessons[title] || [
    `${title} is part of ${category}. Learn its vocabulary, assumptions, and role in a larger system.`,
    `Connect ${title} to a small practical problem, then explain why the chosen approach works.`,
    'Do not memorize a definition without checking assumptions. Compare an alternative and test an edge case.',
  ];
  const sample = samples[title];
  return `## Overview\n\n${description} This topic gives you a repeatable way to reason about a common engineering problem rather than relying on guesswork.\n\n## Core idea\n\n${explanation}\n\n## Worked example\n\n${example}${sample ? `\n\n\`\`\`js\n${sample}\n\`\`\`` : ''}\n\n## How to apply it\n\nDescribe the input, expected output, and constraints. Work through a small example, identify the invariant or boundary, then implement the simplest correct version. Test normal and boundary cases. Measure performance or correctness when this concept affects a real product.\n\n## Common mistakes\n\n${pitfall} Make assumptions explicit: data shape, failure behavior, scale, and permissions can change which solution is appropriate.\n\n## Key takeaways\n\n- Explain the problem this concept solves in your own words.\n- Know its assumptions, tradeoffs, and important edge cases.\n- Practice with an example before using it in a larger project.`;
}
