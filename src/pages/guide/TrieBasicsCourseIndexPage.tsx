import Navbar from "../../components/Navbar";

interface CourseProblem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium";
  level: 1 | 2;
  concepts: string[];
  summary: string;
  approaches: [string, string];
}

const problems: CourseProblem[] = [
  {
    id: "q1",
    title: "Implement Trie",
    difficulty: "Medium",
    level: 1,
    concepts: ["Prefix tree", "Insert", "Word-end marker"],
    summary:
      "Build the trie data structure itself: insert words character by character from the root, creating child nodes only when an edge does not already exist.",
    approaches: ["Map Children · Insert & Search", "Fixed 26-Array Nodes"],
  },
  {
    id: "q2",
    title: "Search a Word",
    difficulty: "Easy",
    level: 1,
    concepts: ["Walk the path", "End-of-word flag", "Exact word"],
    summary:
      "Follow the characters of a word through the trie. The word is stored only when the full path exists and the final node is marked as a word end.",
    approaches: [
      "Iterative Walk · Check End Flag",
      "Recursive Walk · Index by Index",
    ],
  },
  {
    id: "q3",
    title: "Check Whether a Prefix Exists",
    difficulty: "Easy",
    level: 1,
    concepts: ["startsWith", "Path exists", "Ignore end flag"],
    summary:
      "Check whether any stored word begins with a prefix. This is the same trie walk as a word search, but the final node does not need to be marked as a word end.",
    approaches: [
      "Iterative Walk · Ignore End Flag",
      "Recursive Walk · Index by Index",
    ],
  },
  {
    id: "q4",
    title: "Count Words with a Prefix",
    difficulty: "Medium",
    level: 1,
    concepts: ["Prefix count", "Stored metadata", "Subtree DFS"],
    summary:
      "Return how many stored words share a prefix. Maintain a count on every node during insert and read it after one walk, or walk to the prefix and DFS the subtree counting END nodes.",
    approaches: ["Stored Count at Each Node", "Walk Prefix · DFS Count Ends"],
  },
  {
    id: "q5",
    title: "Delete a Word",
    difficulty: "Medium",
    level: 1,
    concepts: ["Clear end flag", "Backtracking", "Prune unused nodes"],
    summary:
      "Remove a word from the trie. The simplest way clears the final end-of-word flag; the memory-friendly way walks back up and unlinks nodes that are no longer needed by any other word.",
    approaches: ["Lazy Delete · Clear End Flag", "Delete · Prune Unused Nodes"],
  },
  {
    id: "q6",
    title: "Longest Common Prefix",
    difficulty: "Easy",
    level: 2,
    concepts: ["Shared prefixes", "Child count", "Vertical scan"],
    summary:
      "Find the longest prefix shared by every word. Insert all words into a trie and walk down while there is only one child, or compare characters column by column against the first word.",
    approaches: ["Trie Walk · Count Children", "Vertical Scanning"],
  },
  {
    id: "q7",
    title: "Print All Words with a Given Prefix",
    difficulty: "Medium",
    level: 2,
    concepts: ["Prefix lookup", "Subtree traversal", "Lexicographic order"],
    summary:
      "List every stored word that starts with a prefix. Walk to the prefix node, then visit its subtree with a recursive or iterative DFS, collecting words at END nodes in sorted order.",
    approaches: ["Recursive DFS · Sorted Children", "Iterative Stack DFS"],
  },
  {
    id: "q8",
    title: "Implement Autocomplete",
    difficulty: "Medium",
    level: 2,
    concepts: ["Typed prefixes", "Top three matches", "Lexicographic DFS"],
    summary:
      "After each typed character, return up to three completions with that prefix in lexicographic order. Walk the trie and collect words in sorted order, or binary search a sorted list of products.",
    approaches: ["Trie + Lexicographic DFS", "Sorted Products + Binary Search"],
  },
  {
    id: "q9",
    title: "Word Dictionary with Wildcard Support",
    difficulty: "Medium",
    level: 2,
    concepts: ["Wildcard '.'", "Branching DFS", "Trie traversal"],
    summary:
      "Support adding words and searching with '.' matching any single letter. Literal characters follow one child; a wildcard branches over every child using recursive DFS or an explicit stack.",
    approaches: ["Recursive Wildcard DFS", "Iterative Stack Wildcard Search"],
  },
  {
    id: "q10",
    title: "Replace Words Using Trie",
    difficulty: "Medium",
    level: 2,
    concepts: ["Dictionary roots", "Shortest prefix", "Sentence tokenization"],
    summary:
      "Replace each word in a sentence with the shortest dictionary root that prefixes it. A trie stops at the first word end along the path; a hash set checks prefixes from shortest to longest.",
    approaches: ["Trie · Shortest Root Walk", "Hash Set · Test Prefixes"],
  },
];

const levelGroups = [
  {
    level: 1 as const,
    kicker: "Level 1",
    title: "Basic Implementation",
    blurb:
      "Master the core trie operations first: insert, exact search, prefix existence, prefix counting, and deletion.",
  },
  {
    level: 2 as const,
    kicker: "Level 2",
    title: "String Trie Applications",
    blurb:
      "Combine the trie with DFS, binary search, wildcards, and greedy replacement to solve string problems.",
  },
];

const prerequisites = [
  {
    icon: "🌲",
    title: "Tree basics & traversals",
    body: "Nodes with children, root-to-leaf paths, and recursive or iterative DFS. A trie is just a rooted tree whose edges are labelled by characters.",
    link: "/curriculum/dsa/trees",
    linkLabel: "Read the Trees guide",
  },
  {
    icon: "🔤",
    title: "Strings & prefixes",
    body: "Iterating characters, slicing prefixes and substrings, and comparing strings lexicographically. You will build words one character at a time.",
  },
  {
    icon: "🧠",
    title: "Recursion & backtracking",
    body: "Base cases, branching over children, and passing state down a path. Wildcard search and prefix collection both rely on DFS over a trie.",
    link: "/curriculum/dsa/recursion",
    linkLabel: "Review Recursion",
  },
  {
    icon: "💻",
    title: "Maps, sets & arrays",
    body: "Using Java HashMap/HashSet and Python dict/set, or a fixed 26-slot array for lowercase English letters. Every solution is shown in both Java and Python.",
  },
];

export default function TrieBasicsCourseIndexPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="course-index-container">
        <nav className="course-index-crumb" aria-label="Breadcrumb">
          <a href="/curriculum/dsa">← All DSA courses</a>
        </nav>

        <section className="course-index-hero">
          <span className="course-index-tag">
            Tries · Interview Problem Set
          </span>
          <h1>Tries - Basics</h1>
          <p className="course-index-lead">
            Ten trie problems organized into two levels. Level 1 builds the
            prefix tree from scratch — insert, search, prefix existence, prefix
            counting, and deletion. Level 2 applies the trie to string problems:
            longest common prefix, printing words with a prefix, autocomplete,
            wildcard dictionaries, and replacing words by their shortest root.
            Every problem has step-by-step visualizers, Java and Python
            solutions, and two approaches to compare.
          </p>

          <div className="course-index-hero-actions">
            <a
              className="course-index-cta primary"
              href="/curriculum/dsa/tries/guide"
            >
              Start the course <span aria-hidden="true">→</span>
            </a>
            <a
              className="course-index-cta secondary"
              href="/curriculum/dsa/trees"
            >
              Review Trees basics
            </a>
          </div>

          <div className="course-index-stats">
            <div className="course-index-stat">
              <strong>10</strong>
              <span>Problems</span>
            </div>
            <div className="course-index-stat">
              <strong>2</strong>
              <span>Structured levels</span>
            </div>
            <div className="course-index-stat">
              <strong>Java + Py</strong>
              <span>Side-by-side code</span>
            </div>
            <div className="course-index-stat">
              <strong>10</strong>
              <span>Interactive visualizers</span>
            </div>
          </div>
        </section>

        <section className="course-index-section">
          <div className="course-index-section-head">
            <span className="course-index-step">01</span>
            <div>
              <h2>Prerequisites</h2>
              <p>
                You will get the most out of this course if these basics feel
                comfortable. If any look unfamiliar, review them first — the
                links below open the earlier guides.
              </p>
            </div>
          </div>

          <div className="course-index-prereq-grid">
            {prerequisites.map((item) => (
              <article className="course-index-prereq" key={item.title}>
                <div className="course-index-prereq-icon" aria-hidden="true">
                  {item.icon}
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {item.link && (
                  <a href={item.link} className="course-index-prereq-link">
                    {item.linkLabel} →
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="course-index-section">
          <div className="course-index-section-head">
            <span className="course-index-step">02</span>
            <div>
              <h2>What you&apos;ll solve</h2>
              <p>
                Ten problems in two levels, from core trie operations to full
                string applications. Each card opens directly at that problem in
                the interactive guide.
              </p>
            </div>
          </div>

          {levelGroups.map((group) => (
            <div className="course-index-level-group" key={group.level}>
              <div className="course-index-level-head">
                <span className="course-index-level-kicker">
                  {group.kicker}
                </span>
                <h3>{group.title}</h3>
                <p>{group.blurb}</p>
              </div>

              <ol className="course-index-problem-list">
                {problems
                  .filter((problem) => problem.level === group.level)
                  .map((problem) => {
                    const idx = problems.indexOf(problem);
                    return (
                      <li className="course-index-problem" key={problem.id}>
                        <div className="course-index-problem-index">
                          {String(idx + 1).padStart(2, "0")}
                        </div>
                        <div className="course-index-problem-body">
                          <div className="course-index-problem-head">
                            <h3>{problem.title}</h3>
                            <span
                              className={`course-index-level ${problem.difficulty.toLowerCase()}`}
                            >
                              {problem.difficulty}
                            </span>
                          </div>
                          <p className="course-index-problem-summary">
                            {problem.summary}
                          </p>
                          <div className="course-index-meta">
                            <span className="course-index-meta-label">
                              Concepts
                            </span>
                            {problem.concepts.map((concept) => (
                              <span className="course-index-pill" key={concept}>
                                {concept}
                              </span>
                            ))}
                          </div>
                          <div className="course-index-meta">
                            <span className="course-index-meta-label">
                              Solutions
                            </span>
                            <span className="course-index-pill approach">
                              Approach 1 · {problem.approaches[0]}
                            </span>
                            <span className="course-index-pill approach">
                              Approach 2 · {problem.approaches[1]}
                            </span>
                          </div>
                        </div>
                        <a
                          className="course-index-open"
                          href={`/curriculum/dsa/tries/guide#${problem.id}`}
                        >
                          Open problem <span aria-hidden="true">→</span>
                        </a>
                      </li>
                    );
                  })}
              </ol>
            </div>
          ))}
        </section>

        <section className="course-index-section">
          <div className="course-index-section-head">
            <span className="course-index-step">03</span>
            <div>
              <h2>Trie toolkit</h2>
              <p>
                The four ideas that show up again and again across these
                problems.
              </p>
            </div>
          </div>

          <div className="course-index-toolkit">
            <ul>
              <li>
                <b>Share prefixes, don&apos;t repeat them:</b> one path from the
                root represents every word with that prefix, so inserts and
                lookups cost O(L) per word instead of scanning every stored
                string.
              </li>
              <li>
                <b>Mark word ends:</b> a trie node that lies on the path of a
                longer word is not necessarily a word itself. The end-of-word
                flag distinguishes a prefix from a complete word — and clearing
                it is the heart of deletion.
              </li>
              <li>
                <b>Walk, then branch:</b> follow literal characters with a
                single child pointer; when a wildcard, print-all, or
                autocomplete query needs choices, switch to DFS over the
                node&apos;s children.
              </li>
              <li>
                <b>Keep useful metadata:</b> a stored count on each node answers
                prefix-count queries in O(L), and recording parent edges lets
                delete prune nodes that no other word needs.
              </li>
            </ul>
          </div>
        </section>

        <section className="course-index-section">
          <div className="course-index-section-head">
            <span className="course-index-step">04</span>
            <div>
              <h2>How each problem page works</h2>
              <p>Everything on a problem page is built to be tinkered with.</p>
            </div>
          </div>

          <div className="course-index-how-grid">
            <article className="course-index-how">
              <div className="course-index-how-icon" aria-hidden="true">
                🎬
              </div>
              <h3>Interactive visualizer</h3>
              <p>
                Enter a comma-separated word list and optional query — a word,
                prefix, pattern, or sentence — then step or play through the
                trie being built, traversed, counted, or deleted. Open{" "}
                <b>Fullscreen</b> for a bigger, clearer trie.
              </p>
            </article>
            <article className="course-index-how">
              <div className="course-index-how-icon" aria-hidden="true">
                🧠
              </div>
              <h3>Two approaches, side by side</h3>
              <p>
                Each problem gives two ways to solve it in both Java and Python
                — map children vs fixed arrays, iterative vs recursive walks,
                stored counts vs subtree DFS, lazy delete vs pruning, recursive
                DFS vs an explicit stack. The visualizer includes an{" "}
                <b>algorithm.js</b> tab and an <b>Explanation</b> tab beside the
                trace.
              </p>
            </article>
            <article className="course-index-how">
              <div className="course-index-how-icon" aria-hidden="true">
                ✍️
              </div>
              <h3>One step further</h3>
              <p>
                Every problem ends with a short twist prompt, so you can check
                whether the core invariant really clicked instead of just
                reading the code.
              </p>
            </article>
          </div>
        </section>

        <section className="course-index-final">
          <div>
            <h2>Ready to start?</h2>
            <p>
              Jump straight into problem 01, or open the guide and use the
              Previous / Next controls to move through the set.
            </p>
          </div>
          <a
            className="course-index-cta primary"
            href="/curriculum/dsa/tries/guide"
          >
            Open the interactive guide <span aria-hidden="true">→</span>
          </a>
        </section>
      </main>
    </div>
  );
}
