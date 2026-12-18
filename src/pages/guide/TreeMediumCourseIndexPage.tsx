import Navbar from "../../components/Navbar";

interface CourseProblem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium";
  concepts: string[];
  summary: string;
  approaches: [string, string];
}

const problems: CourseProblem[] = [
  {
    id: "q1",
    title: "Sum of Root To Leaf Binary Numbers",
    difficulty: "Easy",
    concepts: ["Top-down DFS", "Running bit prefix", "Leaf aggregation"],
    summary:
      "Each root-to-leaf path spells a binary number. Carry the prefix down the tree and add its value whenever you reach a leaf.",
    approaches: ["Recursive Top-Down DFS", "Iterative Stack"],
  },
  {
    id: "q2",
    title: "Balanced Binary Tree",
    difficulty: "Easy",
    concepts: ["Height bottom-up", "Early -1 exit", "Postorder"],
    summary:
      "Check that every node's left and right subtree heights differ by at most one — returning -1 early during recursion, then with an explicit stack and height map.",
    approaches: ["Recursive Height Check", "Iterative Stack + Height Map"],
  },
  {
    id: "q3",
    title: "House Robber III",
    difficulty: "Medium",
    concepts: ["Tree DP", "Take / skip states", "Postorder aggregation"],
    summary:
      "At every house decide rob or skip, returning two values so the parent can combine its children without ever robbing adjacent nodes.",
    approaches: ["Recursive Tree DP", "Iterative Postorder DP"],
  },
  {
    id: "q4",
    title: "Longest Univalue Path",
    difficulty: "Medium",
    concepts: ["Same-value arms", "Postorder DFS", "Bent path vs one arm"],
    summary:
      "Return the longest path whose nodes all share one value. Each node sends one arm upward, while the answer may bend through it using both arms.",
    approaches: ["Recursive Postorder DFS", "Iterative Postorder"],
  },
  {
    id: "q5",
    title: "Path Sum III",
    difficulty: "Medium",
    concepts: ["Prefix sums", "Backtracking", "Downward path counting"],
    summary:
      "Count downward paths that sum to a target. A prefix-sum map turns each node into one lookup, and removing prefixes on exit keeps sibling branches separate.",
    approaches: ["Recursive Prefix-Sum DFS", "Iterative Prefix-Sum DFS"],
  },
  {
    id: "q6",
    title: "All Nodes Distance K in Binary Tree",
    difficulty: "Medium",
    concepts: ["Parent map", "Multi-direction traversal", "Visited guard"],
    summary:
      "Add parent links so the tree behaves like an undirected graph, then expand from the target exactly k hops in every direction.",
    approaches: ["Parent Map + Recursive DFS", "Parent Map + Iterative BFS"],
  },
  {
    id: "q7",
    title: "Longest ZigZag Path in a Binary Tree",
    difficulty: "Medium",
    concepts: ["Directional state", "Top-down DFS", "Path reset rule"],
    summary:
      "Track the direction that led into each node and the current zigzag length: a turn grows the path, while repeating a direction resets it to 1.",
    approaches: ["Recursive Top-Down DFS", "Iterative DFS"],
  },
];

const prerequisites = [
  {
    icon: "🌲",
    title: "Binary tree fundamentals",
    body: "Nodes with left/right children, root-to-leaf paths, height vs depth, balanced vs skewed trees, and level-order arrays with null.",
    link: "/curriculum/dsa/trees",
    linkLabel: "Read the Trees guide",
  },
  {
    icon: "🔁",
    title: "Recursion & the call stack",
    body: "Base case, recursive case, returning a value up from children, and why recursion uses O(h) stack space on a tree.",
    link: "/curriculum/dsa/recursion",
    linkLabel: "Review Recursion",
  },
  {
    icon: "📈",
    title: "Complexity basics",
    body: "Comfortable reading O(n), O(h), and O(n²), and spotting when recomputing a subtree height repeats work that was already done.",
  },
  {
    icon: "💻",
    title: "Java or Python syntax",
    body: "Writing methods, arrays/lists, hash maps, stacks and queues. Every solution is shown in both Java and Python side by side.",
  },
];

export default function TreeMediumCourseIndexPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="course-index-container">
        <nav className="course-index-crumb" aria-label="Breadcrumb">
          <a href="/curriculum/dsa">← All DSA courses</a>
        </nav>

        <section className="course-index-hero">
          <span className="course-index-tag">
            Trees · Interview Problem Set
          </span>
          <h1>Trees - Medium Level</h1>
          <p className="course-index-lead">
            Seven binary tree problems arranged from easy to medium. Start with
            binary path prefixes and height checks, then move on to tree DP,
            same-value arms, prefix-sum path counting, parent maps with
            multi-direction traversal, and directional state for zigzag paths.
            Every problem has step-by-step visualizers, Java and Python
            solutions, and a recursive-then-iterative pair of approaches.
          </p>

          <div className="course-index-hero-actions">
            <a
              className="course-index-cta primary"
              href="/curriculum/dsa/trees-medium/guide"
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
              <strong>7</strong>
              <span>Problems</span>
            </div>
            <div className="course-index-stat">
              <strong>2</strong>
              <span>Approaches each</span>
            </div>
            <div className="course-index-stat">
              <strong>Java + Py</strong>
              <span>Side-by-side code</span>
            </div>
            <div className="course-index-stat">
              <strong>7</strong>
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
                Seven problems in order, from easiest to hardest. Each card
                opens directly at that problem in the interactive guide.
              </p>
            </div>
          </div>

          <ol className="course-index-problem-list">
            {problems.map((problem, idx) => (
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
                    <span className="course-index-meta-label">Concepts</span>
                    {problem.concepts.map((concept) => (
                      <span className="course-index-pill" key={concept}>
                        {concept}
                      </span>
                    ))}
                  </div>
                  <div className="course-index-meta">
                    <span className="course-index-meta-label">Solutions</span>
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
                  href={`/curriculum/dsa/trees-medium/guide#${problem.id}`}
                >
                  Open problem <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section className="course-index-section">
          <div className="course-index-section-head">
            <span className="course-index-step">03</span>
            <div>
              <h2>Medium-level toolkit</h2>
              <p>
                The four habits that show up again and again across these
                problems.
              </p>
            </div>
          </div>

          <div className="course-index-toolkit">
            <ul>
              <li>
                <b>Choose the traversal shape:</b> use recursion when the answer
                comes back up from children, and an explicit stack/queue when
                you need to control the order yourself.
              </li>
              <li>
                <b>Pass state down:</b> carry the current prefix, direction,
                remaining distance, or visited set as parameters instead of
                recomputing it.
              </li>
              <li>
                <b>Return aggregates up:</b> subtree height, the best rob/skip
                pair, or a boolean balance flag lets the parent reuse work
                already done.
              </li>
              <li>
                <b>State the invariant:</b> a parent pointer, a height
                difference of at most 1, or an alternating edge direction is
                what turns a plain traversal into the correct solution.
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
                Paste any level-order list where <code>null</code> marks a
                missing child — the same format LeetCode uses — then step or
                play through every state change. Open <b>Fullscreen</b> for a
                bigger, clearer tree.
              </p>
            </article>
            <article className="course-index-how">
              <div className="course-index-how-icon" aria-hidden="true">
                🧠
              </div>
              <h3>Recursive first, iterative second</h3>
              <p>
                Each problem gives Approach 1 as the recursive solution and
                Approach 2 as the iterative one, in both Java and Python. The
                visualizer includes an <b>algorithm.js</b> tab and an{" "}
                <b>Explanation</b> tab beside the trace.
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
            href="/curriculum/dsa/trees-medium/guide"
          >
            Open the interactive guide <span aria-hidden="true">→</span>
          </a>
        </section>
      </main>
    </div>
  );
}
