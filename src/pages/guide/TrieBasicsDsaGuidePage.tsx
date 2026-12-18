import CodeColumn from "../../components/guide/CodeColumn";
import TrieVisualizer from "../../components/guide/TrieVisualizer";
import {
  allWordsPrefixApproaches,
  countPrefixApproaches,
  deleteWordApproaches,
  prefixExistsApproaches,
  searchWordApproaches,
} from "../../components/guide/trieBasicVisualizations";
import {
  addAndSearchApproaches,
  implementTrieApproaches,
  longestCommonPrefixApproaches,
  replaceWordsApproaches,
  searchSuggestionsApproaches,
} from "../../components/guide/trieVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

export default function TrieBasicsDsaGuidePage() {
  useGuideLogic();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <a
            className="side-link side-link-overview"
            href="/curriculum/dsa/tries"
          >
            ← Course index
          </a>
          <div className="sidebar-title">Tries - Basics</div>
          <div className="side-group">
            <div className="side-group-label">
              Level 1 · Basic Implementation
            </div>
            <a className="side-link" href="#q1">
              01 · Implement Trie
            </a>
            <a className="side-link" href="#q2">
              02 · Search a Word
            </a>
            <a className="side-link" href="#q3">
              03 · Check Whether a Prefix Exists
            </a>
            <a className="side-link" href="#q4">
              04 · Count Words with a Prefix
            </a>
            <a className="side-link" href="#q5">
              05 · Delete a Word
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">
              Level 2 · String Trie Applications
            </div>
            <a className="side-link" href="#q6">
              06 · Longest Common Prefix
            </a>
            <a className="side-link" href="#q7">
              07 · Print All Words with a Given Prefix
            </a>
            <a className="side-link" href="#q8">
              08 · Implement Autocomplete
            </a>
            <a className="side-link" href="#q9">
              09 · Word Dictionary with Wildcard Support
            </a>
            <a className="side-link" href="#q10">
              10 · Replace Words Using Trie
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <a className="guide-crumb" href="/curriculum/dsa/tries">
                ← Course index
              </a>
              <span className="mark">Tries - Basics</span>
              <span className="sub">LeetCode practice · Java &amp; Python</span>
            </div>
            <div className="top-actions">
              <div
                className="lang-switch"
                id="langSwitch"
                role="group"
                aria-label="Code language"
              >
                <button
                  type="button"
                  data-lang="both"
                  className="active"
                  aria-pressed="true"
                >
                  Both
                </button>
                <button type="button" data-lang="java" aria-pressed="false">
                  Java
                </button>
                <button type="button" data-lang="py" aria-pressed="false">
                  Python
                </button>
              </div>
            </div>
          </div>

          <div className="question-nav">
            <button type="button" id="prevQuestionBtn">
              ← Previous
            </button>
            <span className="question-nav-progress" id="questionProgress" />
            <button type="button" id="nextQuestionBtn">
              Next →
            </button>
          </div>

          <div className="content">
            {/* ---------------------------------------------- Q1: Implement Trie */}
            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Implement Trie</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Implement Trie.</b> A trie (prefix tree) is a rooted tree
                where each edge is labelled by a character and each path from
                the root spells a prefix. Implement a class with{" "}
                <code>insert(word)</code>, <code>search(word)</code>, and{" "}
                <code>startsWith(prefix)</code>.
              </p>
              <p className="prompt">
                <b>Core logic:</b> start at the root for every operation. Walk
                one node per character, creating missing child nodes during
                insert. Mark the final node with <code>isEnd = true</code> so
                complete words can be told apart from prefixes.
              </p>
              <div className="example">
                insert(&quot;apple&quot;), insert(&quot;app&quot;) →
                search(&quot;app&quot;) = true, search(&quot;ap&quot;) = false,
                startsWith(&quot;ap&quot;) = true
              </div>

              <TrieVisualizer
                title="Implement Trie"
                approaches={implementTrieApproaches}
                defaultInput={["apple", "app"]}
                inputLabel="Inserted words"
                defaultQuery="app"
                queryLabel="Search word"
              />

              <div
                className="approach-block"
                id="q1-map"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Map Children · Insert &amp; Search
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> per insert/search · Space:{" "}
                  <b>O(total characters)</b> — each node stores a map of only
                  the child edges it actually has
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        Node node = walk(word);
        return node != null && node.isEnd;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Node walk(String text) {
        Node node = root;
        for (char ch : text.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return null;
        }
        return node;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        System.out.println(trie.search("app"));     // true
        System.out.println(trie.search("ap"));      // false
        System.out.println(trie.startsWith("ap"));  // true
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def search(self, word):
        node = self._walk(word)
        return node is not None and "#" in node

    def startsWith(self, prefix):
        return self._walk(prefix) is not None

    def _walk(self, text):
        node = self.root
        for ch in text:
            node = node.get(ch)
            if node is None:
                return None
        return node

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    print(trie.search("app"))     # True
    print(trie.search("ap"))      # False
    print(trie.startsWith("ap"))  # True`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q1-array"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Fixed 26-Array Nodes
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> per operation · Space: <b>O(26 × nodes)</b>{" "}
                  — direct indexing removes hash-map overhead at the cost of
                  unused child slots
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            int i = ch - 'a';
            if (node.next[i] == null) node.next[i] = new Node();
            node = node.next[i];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        Node node = walk(word);
        return node != null && node.isEnd;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Node walk(String text) {
        Node node = root;
        for (char ch : text.toCharArray()) {
            node = node.next[ch - 'a'];
            if (node == null) return null;
        }
        return node;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        System.out.println(trie.search("app"));     // true
        System.out.println(trie.search("ap"));      // false
        System.out.println(trie.startsWith("ap"));  // true
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {"next": [None] * 26, "end": False}

    def insert(self, word):
        node = self.root
        for ch in word:
            i = ord(ch) - ord("a")
            if node["next"][i] is None:
                node["next"][i] = {"next": [None] * 26, "end": False}
            node = node["next"][i]
        node["end"] = True

    def search(self, word):
        node = self._walk(word)
        return node is not None and node["end"]

    def startsWith(self, prefix):
        return self._walk(prefix) is not None

    def _walk(self, text):
        node = self.root
        for ch in text:
            node = node["next"][ord(ch) - ord("a")]
            if node is None:
                return None
        return node

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    print(trie.search("app"))     # True
    print(trie.search("ap"))      # False
    print(trie.startsWith("ap"))  # True`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Compare the memory trade-off
                between map children and a 26-slot array. When the alphabet is
                small and nearly every node uses most slots, which
                representation wins? What if the trie stores sparse Unicode
                strings?
              </div>
            </section>

            {/* ---------------------------------------------- Q2: Search a Word */}
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Search a Word</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Search a Word.</b> Given words already inserted into a trie,
                return <code>true</code> if the exact word is stored and{" "}
                <code>false</code> otherwise.
              </p>
              <p className="prompt">
                <b>Core logic:</b> start at the root and follow one child per
                character of the word. A missing child means the path does not
                exist. After consuming every character, the answer is the final
                node&apos;s <code>isEnd</code> flag — a prefix path alone is not
                a complete word.
              </p>
              <div className="example">
                Stored words = [&quot;apple&quot;, &quot;app&quot;,
                &quot;bat&quot;] → search(&quot;app&quot;) = true,
                search(&quot;ap&quot;) = false (path exists, not END)
              </div>

              <TrieVisualizer
                title="Search a Word"
                approaches={searchWordApproaches}
                defaultInput={["apple", "app", "bat"]}
                inputLabel="Stored words"
                defaultQuery="app"
                queryLabel="Search word"
              />

              <div
                className="approach-block"
                id="q2-iter"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Iterative Walk · Check isEnd
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> · Space: <b>O(1)</b> beyond the trie — walk
                  one child pointer per character
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return false;
        }
        return node.isEnd;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        System.out.println(trie.search("app")); // true
        System.out.println(trie.search("ap"));  // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def search(self, word):
        node = self.root
        for ch in word:
            node = node.get(ch)
            if node is None:
                return False
        return "#" in node

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    print(trie.search("app"))  # True
    print(trie.search("ap"))   # False`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q2-rec"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Recursive Walk · Index by Index
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> · Space: <b>O(L)</b> recursion stack — the
                  base case checks <code>isEnd</code> at index{" "}
                  <code>word.length</code>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        return search(root, word, 0);
    }

    private boolean search(Node node, String word, int i) {
        if (node == null) return false;
        if (i == word.length()) return node.isEnd;
        return search(node.next.get(word.charAt(i)), word, i + 1);
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        System.out.println(trie.search("app")); // true
        System.out.println(trie.search("ap"));  // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def search(self, word):
        return self._search(self.root, word, 0)

    def _search(self, node, word, i):
        if node is None:
            return False
        if i == len(word):
            return "#" in node
        return self._search(node.get(word[i]), word, i + 1)

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    print(trie.search("app"))  # True
    print(trie.search("ap"))   # False`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why does{" "}
                <code>search(&quot;ap&quot;)</code> return false for
                [&quot;apple&quot;, &quot;app&quot;] even though the path
                exists? Remove the <code>isEnd</code> check from the iterative
                version — which other operation does it turn into?
              </div>
            </section>

            {/* ---------------------------------------------- Q3: Check Whether a Prefix Exists */}
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Check Whether a Prefix Exists</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Check Whether a Prefix Exists.</b> Return <code>true</code>{" "}
                if at least one stored word starts with the given prefix, and{" "}
                <code>false</code> otherwise.
              </p>
              <p className="prompt">
                <b>Core logic:</b> this is the same trie walk as searching a
                word, stopping one check earlier. Every prefix character must
                have a matching child, but the final node does not need to be
                marked <code>isEnd</code>.
              </p>
              <div className="example">
                Stored words = [&quot;apple&quot;, &quot;app&quot;,
                &quot;bat&quot;] → startsWith(&quot;ap&quot;) = true,
                startsWith(&quot;at&quot;) = false
              </div>

              <TrieVisualizer
                title="Check Whether a Prefix Exists"
                approaches={prefixExistsApproaches}
                defaultInput={["apple", "app", "bat"]}
                inputLabel="Stored words"
                defaultQuery="ap"
                queryLabel="Prefix"
              />

              <div
                className="approach-block"
                id="q3-iter"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Iterative Walk · Ignore isEnd
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> · Space: <b>O(1)</b> beyond the trie — only
                  the path must exist
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean startsWith(String prefix) {
        Node node = root;
        for (char ch : prefix.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        System.out.println(trie.startsWith("ap")); // true
        System.out.println(trie.startsWith("at")); // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def startsWith(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.get(ch)
            if node is None:
                return False
        return True

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    print(trie.startsWith("ap"))  # True
    print(trie.startsWith("at"))  # False`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q3-rec"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Recursive Walk · Index by Index
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> · Space: <b>O(L)</b> recursion stack — base
                  case succeeds at <code>prefix.length</code>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean startsWith(String prefix) {
        return walk(root, prefix, 0);
    }

    private boolean walk(Node node, String prefix, int i) {
        if (node == null) return false;
        if (i == prefix.length()) return true;
        return walk(node.next.get(prefix.charAt(i)), prefix, i + 1);
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        System.out.println(trie.startsWith("ap")); // true
        System.out.println(trie.startsWith("at")); // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def startsWith(self, prefix):
        return self._walk(self.root, prefix, 0)

    def _walk(self, node, prefix, i):
        if node is None:
            return False
        if i == len(prefix):
            return True
        return self._walk(node.get(prefix[i]), prefix, i + 1)

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    print(trie.startsWith("ap"))  # True
    print(trie.startsWith("at"))  # False`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> In the recursive version, why
                does the base case return <code>true</code> without inspecting
                the node&apos;s word-end marker? What happens for{" "}
                <code>startsWith(&quot;&quot;)</code>, and why is that the right
                answer?
              </div>
            </section>

            {/* ---------------------------------------------- Q4: Count Words with a Prefix */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Count Words with a Prefix</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Count Words with a Prefix.</b> Return how many stored words
                start with the given prefix.
              </p>
              <p className="prompt">
                <b>Core logic:</b> there are two clean designs. Store a{" "}
                <code>count</code> on every node, incrementing it along the
                insert path; then one walk to the prefix node returns the
                answer. Or keep only <code>isEnd</code>: walk to the prefix node
                and DFS its subtree, counting every node marked as a word end.
              </p>
              <div className="example">
                Stored words = [&quot;apple&quot;, &quot;app&quot;,
                &quot;ape&quot;, &quot;bat&quot;] → countWordsWithPrefix(
                &quot;ap&quot;) = 3
              </div>

              <TrieVisualizer
                title="Count Words with a Prefix"
                approaches={countPrefixApproaches}
                defaultInput={["apple", "app", "ape", "bat"]}
                inputLabel="Stored words"
                defaultQuery="ap"
                queryLabel="Prefix"
              />

              <div
                className="approach-block"
                id="q4-count"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Stored Count at Each Node
                </div>
                <div className="complexity">
                  Insert: <b>O(L)</b> per word · Query: <b>O(L)</b> reading{" "}
                  <code>node.count</code> · Space: <b>O(nodes)</b>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        int count = 0;
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        node.count++;
        for (char ch : word.toCharArray()) {
            node = node.next.computeIfAbsent(ch, k -> new Node());
            node.count++;
        }
        node.isEnd = true;
    }

    public int countWordsWithPrefix(String prefix) {
        Node node = root;
        for (char ch : prefix.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return 0;
        }
        return node.count;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        trie.insert("ape");
        trie.insert("bat");
        System.out.println(trie.countWordsWithPrefix("ap")); // 3
        System.out.println(trie.countWordsWithPrefix("b"));  // 1
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {"next": {}, "count": 0, "end": False}

    def insert(self, word):
        node = self.root
        node["count"] += 1
        for ch in word:
            node = node["next"].setdefault(
                ch, {"next": {}, "count": 0, "end": False}
            )
            node["count"] += 1
        node["end"] = True

    def countWordsWithPrefix(self, prefix):
        node = self.root
        for ch in prefix:
            node = node["next"].get(ch)
            if node is None:
                return 0
        return node["count"]

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    trie.insert("ape")
    trie.insert("bat")
    print(trie.countWordsWithPrefix("ap"))  # 3
    print(trie.countWordsWithPrefix("b"))   # 1`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q4-dfs"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Walk Prefix · DFS Count Ends
                </div>
                <div className="complexity">
                  Query: <b>O(L + subtree nodes)</b> · Space: <b>O(L)</b>{" "}
                  recursion stack — no extra counts stored on nodes
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public int countWordsWithPrefix(String prefix) {
        Node node = root;
        for (char ch : prefix.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return 0;
        }
        return countEnds(node);
    }

    private int countEnds(Node node) {
        int total = node.isEnd ? 1 : 0;
        for (Node child : node.next.values()) {
            total += countEnds(child);
        }
        return total;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        trie.insert("ape");
        trie.insert("bat");
        System.out.println(trie.countWordsWithPrefix("ap")); // 3
        System.out.println(trie.countWordsWithPrefix("b"));  // 1
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def countWordsWithPrefix(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.get(ch)
            if node is None:
                return 0
        return self._count_ends(node)

    def _count_ends(self, node):
        total = 1 if "#" in node else 0
        for key, child in node.items():
            if key != "#":
                total += self._count_ends(child)
        return total

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    trie.insert("ape")
    trie.insert("bat")
    print(trie.countWordsWithPrefix("ap"))  # 3
    print(trie.countWordsWithPrefix("b"))   # 1`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Which approach is better if
                the trie is read-heavy with many prefix-count queries? Which is
                better if memory per node matters or words are deleted often?
                How would you update the stored counts when deleting a word?
              </div>
            </section>

            {/* ---------------------------------------------- Q5: Delete a Word */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Delete a Word</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Delete a Word.</b> Given a trie containing stored words,
                remove a word so that an exact search for it returns{" "}
                <code>false</code>. Return <code>false</code> if the word is not
                currently stored.
              </p>
              <p className="prompt">
                <b>Core logic:</b> walk to the word&apos;s final node just like
                search. If the path or <code>isEnd</code> is missing, there is
                nothing to delete. Otherwise clear <code>isEnd</code> — and, for
                a memory-friendly implementation, walk back up the recorded path
                and unlink nodes that have no children and are no longer a word
                end.
              </p>
              <div className="example">
                Stored words = [&quot;apple&quot;, &quot;app&quot;,
                &quot;bat&quot;] → deleteWord(&quot;bat&quot;) = true,
                search(&quot;bat&quot;) = false
              </div>

              <TrieVisualizer
                title="Delete a Word"
                approaches={deleteWordApproaches}
                defaultInput={["apple", "app", "bat"]}
                inputLabel="Stored words"
                defaultQuery="bat"
                queryLabel="Word to delete"
              />

              <div
                className="approach-block"
                id="q5-lazy"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Lazy Delete · Clear isEnd
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> · Space: <b>O(1)</b> — old nodes remain in
                  place but the word is no longer marked as an end
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean deleteWord(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return false;
        }
        if (!node.isEnd) return false;
        node.isEnd = false;
        return true;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        trie.insert("bat");
        System.out.println(trie.deleteWord("bat")); // true
        System.out.println(trie.deleteWord("bat")); // false
        System.out.println(trie.deleteWord("ap"));  // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def deleteWord(self, word):
        node = self.root
        for ch in word:
            node = node.get(ch)
            if node is None:
                return False
        if "#" not in node:
            return False
        del node["#"]
        return True

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    trie.insert("bat")
    print(trie.deleteWord("bat"))  # True
    print(trie.deleteWord("bat"))  # False
    print(trie.deleteWord("ap"))   # False`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q5-prune"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Delete · Prune Unused Nodes
                </div>
                <div className="complexity">
                  Time: <b>O(L)</b> · Space: <b>O(L)</b> for the path stack —
                  removes nodes only when no other word needs them
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public boolean deleteWord(String word) {
        Deque<Node> parents = new ArrayDeque<>();
        Deque<Character> edges = new ArrayDeque<>();
        Deque<Node> nodes = new ArrayDeque<>();
        Node node = root;
        for (char ch : word.toCharArray()) {
            Node child = node.next.get(ch);
            if (child == null) return false;
            parents.push(node);
            edges.push(ch);
            nodes.push(child);
            node = child;
        }
        if (!node.isEnd) return false;
        node.isEnd = false;
        while (!nodes.isEmpty()) {
            Node child = nodes.pop();
            char ch = edges.pop();
            Node parent = parents.pop();
            if (child.isEnd || !child.next.isEmpty()) break;
            parent.next.remove(ch);
        }
        return true;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        trie.insert("bat");
        System.out.println(trie.deleteWord("bat")); // true
        System.out.println(trie.deleteWord("bat")); // false
        System.out.println(trie.deleteWord("ap"));  // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def deleteWord(self, word):
        node = self.root
        path = []
        for ch in word:
            child = node.get(ch)
            if child is None:
                return False
            path.append((node, ch, child))
            node = child
        if "#" not in node:
            return False
        del node["#"]
        for parent, ch, child in reversed(path):
            if "#" in child or any(key != "#" for key in child):
                break
            parent.pop(ch)
        return True

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    trie.insert("bat")
    print(trie.deleteWord("bat"))  # True
    print(trie.deleteWord("bat"))  # False
    print(trie.deleteWord("ap"))   # False`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> After a lazy delete of
                &quot;bat&quot;, <code>search(&quot;bat&quot;)</code> is false,
                but why does <code>startsWith(&quot;bat&quot;)</code> still
                return true? What extra stop condition does pruning need so
                deleting &quot;app&quot; does not remove the prefix shared with
                &quot;apple&quot;?
              </div>
            </section>

            {/* ---------------------------------------------- Q6: Longest Common Prefix */}
            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Longest Common Prefix</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Longest Common Prefix.</b> Given an array of strings, return
                the longest string that is a prefix of every string in the
                array. If there is no common prefix, return an empty string.
              </p>
              <p className="prompt">
                <b>Core logic:</b> in a trie containing all words, a shared
                prefix is a path where every node has exactly one child and is
                not the end of a word. Walk down that single-child chain until
                it branches or a word ends. Alternatively, compare characters
                column by column against the first word.
              </p>
              <div className="example">
                Input: words = [&quot;flower&quot;, &quot;flow&quot;,
                &quot;flight&quot;] → Output: &quot;fl&quot;
              </div>

              <TrieVisualizer
                title="Longest Common Prefix"
                approaches={longestCommonPrefixApproaches}
                defaultInput={["flower", "flow", "flight"]}
                inputLabel="Words"
              />

              <div
                className="approach-block"
                id="q6-trie"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Trie Walk · Count Children
                </div>
                <div className="complexity">
                  Time: <b>O(total characters)</b> to build + <b>O(L)</b> to
                  walk · Space: <b>O(total characters)</b>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    public String longestCommonPrefix(String[] strs) {
        if (strs == null || strs.length == 0) return "";
        Node root = new Node();
        for (String s : strs) {
            Node node = root;
            for (char ch : s.toCharArray()) {
                int i = ch - 'a';
                if (node.next[i] == null) node.next[i] = new Node();
                node = node.next[i];
            }
            node.isEnd = true;
        }

        StringBuilder prefix = new StringBuilder();
        Node node = root;
        while (!node.isEnd && childCount(node) == 1) {
            int i = firstChild(node);
            prefix.append((char) ('a' + i));
            node = node.next[i];
        }
        return prefix.toString();
    }

    private int childCount(Node node) {
        int count = 0;
        for (Node child : node.next) {
            if (child != null) count++;
        }
        return count;
    }

    private int firstChild(Node node) {
        for (int i = 0; i < 26; i++) {
            if (node.next[i] != null) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        String[] words = {"flower", "flow", "flight"};
        System.out.println(solution.longestCommonPrefix(words)); // fl
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestCommonPrefix(self, strs):
        if not strs:
            return ""
        root = {}
        for s in strs:
            node = root
            for ch in s:
                node = node.setdefault(ch, {})
            node["#"] = True

        prefix = []
        node = root
        while "#" not in node and len(node) == 1:
            ch, child = next(iter(node.items()))
            prefix.append(ch)
            node = child
        return "".join(prefix)

if __name__ == "__main__":
    solution = Solution()
    print(solution.longestCommonPrefix(["flower", "flow", "flight"]))  # fl`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q6-scan"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Vertical Scanning
                </div>
                <div className="complexity">
                  Time: <b>O(n × L)</b> worst case, early exit on first mismatch
                  · Space: <b>O(1)</b> extra beyond the input
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs == null || strs.length == 0) return "";
        String first = strs[0];
        for (int i = 0; i < first.length(); i++) {
            char ch = first.charAt(i);
            for (int j = 1; j < strs.length; j++) {
                if (i >= strs[j].length() || strs[j].charAt(i) != ch) {
                    return first.substring(0, i);
                }
            }
        }
        return first;
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        String[] words = {"flower", "flow", "flight"};
        System.out.println(solution.longestCommonPrefix(words)); // fl
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestCommonPrefix(self, strs):
        if not strs:
            return ""
        first = strs[0]
        for i, ch in enumerate(first):
            for word in strs[1:]:
                if i >= len(word) or word[i] != ch:
                    return first[:i]
        return first

if __name__ == "__main__":
    solution = Solution()
    print(solution.longestCommonPrefix(["flower", "flow", "flight"]))  # fl`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> In the trie walk, why must
                the loop check <code>!node.isEnd</code>? What happens to the
                answer for <code>[&quot;car&quot;, &quot;cart&quot;]</code> if
                you only check <code>node.children.size === 1</code>?
              </div>
            </section>

            {/* ---------------------------------------------- Q7: Print All Words with a Given Prefix */}
            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Print All Words with a Given Prefix</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Print All Words with a Given Prefix.</b> Given a collection
                of stored words and a prefix, return every word that starts with
                that prefix. Return an empty list if no word matches.
              </p>
              <p className="prompt">
                <b>Core logic:</b> walk from the root to the node representing
                the prefix. If the path breaks, there are no matches. Otherwise
                traverse that node&apos;s entire subtree: every node marked{" "}
                <code>isEnd</code> contributes the word spelled by the path to
                it. Visiting children in sorted character order returns the
                words lexicographically.
              </p>
              <div className="example">
                Stored words = [&quot;apple&quot;, &quot;app&quot;,
                &quot;ape&quot;, &quot;bat&quot;], prefix = &quot;ap&quot; →
                Output: [&quot;ape&quot;, &quot;app&quot;, &quot;apple&quot;]
              </div>

              <TrieVisualizer
                title="Print All Words with a Given Prefix"
                approaches={allWordsPrefixApproaches}
                defaultInput={["apple", "app", "ape", "bat"]}
                inputLabel="Stored words"
                defaultQuery="ap"
                queryLabel="Prefix"
              />

              <div
                className="approach-block"
                id="q7-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive DFS · Sorted Children
                </div>
                <div className="complexity">
                  Time: <b>O(L + characters in matching words)</b> · Space:{" "}
                  <b>O(L + longest word)</b> recursion
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public List<String> wordsWithPrefix(String prefix) {
        Node node = root;
        for (char ch : prefix.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return new ArrayList<>();
        }
        List<String> result = new ArrayList<>();
        dfs(node, new StringBuilder(prefix), result);
        return result;
    }

    private void dfs(Node node, StringBuilder prefix,
            List<String> out) {
        if (node.isEnd) out.add(prefix.toString());
        List<Character> keys = new ArrayList<>(node.next.keySet());
        Collections.sort(keys);
        for (char ch : keys) {
            prefix.append(ch);
            dfs(node.next.get(ch), prefix, out);
            prefix.deleteCharAt(prefix.length() - 1);
        }
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        trie.insert("ape");
        trie.insert("bat");
        System.out.println(trie.wordsWithPrefix("ap")); // [ape, app, apple]
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def wordsWithPrefix(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.get(ch)
            if node is None:
                return []
        result = []
        self._dfs(node, prefix, result)
        return result

    def _dfs(self, node, current, out):
        if "#" in node:
            out.append(current)
        for ch in sorted(key for key in node if key != "#"):
            self._dfs(node[ch], current + ch, out)

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    trie.insert("ape")
    trie.insert("bat")
    print(trie.wordsWithPrefix("ap"))  # ['ape', 'app', 'apple']`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q7-iter"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Stack DFS
                </div>
                <div className="complexity">
                  Time: <b>O(L + characters in matching words)</b> · Space:{" "}
                  <b>O(number of pending branches)</b> stack entries
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Trie {
    private static class Node {
        Map<Character, Node> next = new HashMap<>();
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            node.next.putIfAbsent(ch, new Node());
            node = node.next.get(ch);
        }
        node.isEnd = true;
    }

    public List<String> wordsWithPrefix(String prefix) {
        Node node = root;
        for (char ch : prefix.toCharArray()) {
            node = node.next.get(ch);
            if (node == null) return new ArrayList<>();
        }
        List<String> result = new ArrayList<>();
        Deque<Map.Entry<String, Node>> stack = new ArrayDeque<>();
        stack.push(new AbstractMap.SimpleEntry<>(prefix, node));
        while (!stack.isEmpty()) {
            Map.Entry<String, Node> entry = stack.pop();
            String built = entry.getKey();
            Node current = entry.getValue();
            if (current.isEnd) result.add(built);
            List<Character> keys =
                new ArrayList<>(current.next.keySet());
            Collections.sort(keys, Collections.reverseOrder());
            for (char ch : keys) {
                stack.push(new AbstractMap.SimpleEntry<>(
                    built + ch, current.next.get(ch)));
            }
        }
        return result;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        trie.insert("app");
        trie.insert("ape");
        trie.insert("bat");
        System.out.println(trie.wordsWithPrefix("ap")); // [ape, app, apple]
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def wordsWithPrefix(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.get(ch)
            if node is None:
                return []
        result = []
        stack = [(node, prefix)]
        while stack:
            current, built = stack.pop()
            if "#" in current:
                result.append(built)
            keys = sorted(
                (key for key in current if key != "#"), reverse=True
            )
            for ch in keys:
                stack.append((current[ch], built + ch))
        return result

if __name__ == "__main__":
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")
    trie.insert("ape")
    trie.insert("bat")
    print(trie.wordsWithPrefix("ap"))  # ['ape', 'app', 'apple']`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why does the iterative
                version push children in reverse sorted order? What would the
                output order be if it pushed them in normal sorted order? How
                could you collect words without rebuilding the string at every
                node?
              </div>
            </section>

            {/* ---------------------------------------------- Q8: Implement Autocomplete */}
            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Implement Autocomplete</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Implement Autocomplete.</b> Given a list of known products
                and the text typed by the user, return suggestions as the user
                types. For each character typed, return up to three product
                names that start with that prefix, sorted lexicographically.
              </p>
              <p className="prompt">
                <b>Core logic:</b> insert every product into a trie. After each
                typed character, move to the matching node and run a
                lexicographic DFS collecting at most three words ending in its
                subtree. Alternatively, sort the products once and use binary
                search to find the first product with each prefix.
              </p>
              <div className="example">
                Products = [&quot;mobile&quot;, &quot;mouse&quot;,
                &quot;moneypot&quot;, &quot;monitor&quot;,
                &quot;mousepad&quot;], typed = &quot;mouse&quot; →
                [&quot;mobile&quot;, &quot;moneypot&quot;, &quot;monitor&quot;]
                for &quot;m&quot;, &quot;mo&quot;, &quot;mou&quot;;
                [&quot;mouse&quot;, &quot;mousepad&quot;] for &quot;mous&quot;
                and &quot;mouse&quot;
              </div>

              <TrieVisualizer
                title="Implement Autocomplete"
                approaches={searchSuggestionsApproaches}
                defaultInput={[
                  "mobile",
                  "mouse",
                  "moneypot",
                  "monitor",
                  "mousepad",
                ]}
                inputLabel="Known products"
                defaultQuery="mouse"
                queryLabel="Typed text"
              />

              <div
                className="approach-block"
                id="q8-trie"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Trie + Lexicographic DFS
                </div>
                <div className="complexity">
                  Time:{" "}
                  <b>O(total product characters + typed characters + 3 × L)</b>{" "}
                  · Space: <b>O(total product characters)</b>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    public List<List<String>> suggestedProducts(
            String[] products, String searchWord) {
        Node root = new Node();
        for (String product : products) {
            Node node = root;
            for (char ch : product.toCharArray()) {
                int i = ch - 'a';
                if (node.next[i] == null) node.next[i] = new Node();
                node = node.next[i];
            }
            node.isEnd = true;
        }

        List<List<String>> answer = new ArrayList<>();
        Node node = root;
        StringBuilder prefix = new StringBuilder();
        for (char ch : searchWord.toCharArray()) {
            node = node == null ? null : node.next[ch - 'a'];
            prefix.append(ch);
            List<String> suggestions = new ArrayList<>();
            if (node != null) {
                collect(node, new StringBuilder(prefix), suggestions);
            }
            answer.add(suggestions);
        }
        return answer;
    }

    private void collect(Node node, StringBuilder prefix,
            List<String> out) {
        if (out.size() == 3) return;
        if (node.isEnd) out.add(prefix.toString());
        for (int i = 0; i < 26; i++) {
            if (node.next[i] != null) {
                prefix.append((char) ('a' + i));
                collect(node.next[i], prefix, out);
                prefix.deleteCharAt(prefix.length() - 1);
            }
        }
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        String[] products = {
            "mobile", "mouse", "moneypot", "monitor", "mousepad"
        };
        System.out.println(
            solution.suggestedProducts(products, "mouse")
        );
        // [[mobile, moneypot, monitor], [mobile, moneypot, monitor],
        //  [mouse, mousepad], [mouse, mousepad], [mouse, mousepad]]
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def suggestedProducts(self, products, searchWord):
        root = {}
        for product in products:
            node = root
            for ch in product:
                node = node.setdefault(ch, {})
            node["#"] = True

        def collect(node, prefix, out):
            if len(out) == 3:
                return
            if "#" in node:
                out.append(prefix)
            for ch in sorted(key for key in node if key != "#"):
                collect(node[ch], prefix + ch, out)

        answer = []
        node = root
        prefix = ""
        for ch in searchWord:
            prefix += ch
            node = node.get(ch) if node else None
            suggestions = []
            if node is not None:
                collect(node, prefix, suggestions)
            answer.append(suggestions)
        return answer

if __name__ == "__main__":
    solution = Solution()
    products = ["mobile", "mouse", "moneypot", "monitor", "mousepad"]
    print(solution.suggestedProducts(products, "mouse"))
    # [[mobile, moneypot, monitor], [mobile, moneypot, monitor],
    #  [mouse, mousepad], [mouse, mousepad], [mouse, mousepad]]`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q8-binary"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Sorted Products + Binary Search
                </div>
                <div className="complexity">
                  Time: <b>O(P log P + Q log P + 3Q × L)</b> · Space:{" "}
                  <b>O(P)</b> for the sorted copy
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    public List<List<String>> suggestedProducts(
            String[] products, String searchWord) {
        Arrays.sort(products);
        List<List<String>> answer = new ArrayList<>();
        StringBuilder prefix = new StringBuilder();
        for (char ch : searchWord.toCharArray()) {
            prefix.append(ch);
            String key = prefix.toString();
            int lo = 0, hi = products.length;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (products[mid].compareTo(key) < 0) lo = mid + 1;
                else hi = mid;
            }
            List<String> suggestions = new ArrayList<>();
            for (int i = lo; i < products.length
                    && suggestions.size() < 3; i++) {
                if (!products[i].startsWith(key)) break;
                suggestions.add(products[i]);
            }
            answer.add(suggestions);
        }
        return answer;
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        String[] products = {
            "mobile", "mouse", "moneypot", "monitor", "mousepad"
        };
        System.out.println(
            solution.suggestedProducts(products, "mouse")
        );
        // [[mobile, moneypot, monitor], [mobile, moneypot, monitor],
        //  [mouse, mousepad], [mouse, mousepad], [mouse, mousepad]]
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def suggestedProducts(self, products, searchWord):
        products = sorted(products)
        answer = []
        prefix = ""
        for ch in searchWord:
            prefix += ch
            lo, hi = 0, len(products)
            while lo < hi:
                mid = (lo + hi) // 2
                if products[mid] < prefix:
                    lo = mid + 1
                else:
                    hi = mid
            suggestions = []
            for product in products[lo:]:
                if not product.startswith(prefix) or len(suggestions) == 3:
                    break
                suggestions.append(product)
            answer.append(suggestions)
        return answer

if __name__ == "__main__":
    solution = Solution()
    products = ["mobile", "mouse", "moneypot", "monitor", "mousepad"]
    print(solution.suggestedProducts(products, "mouse"))
    # [[mobile, moneypot, monitor], [mobile, moneypot, monitor],
    #  [mouse, mousepad], [mouse, mousepad], [mouse, mousepad]]`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why must child traversal
                happen in sorted character order for the trie approach? What
                changes if every node caches its top three suggestions during
                insert — and what is the cost of maintaining that cache?
              </div>
            </section>

            {/* ---------------------------------------------- Q9: Word Dictionary with Wildcard Support */}
            <section className="question" id="q9">
              <div className="q-head">
                <span className="q-index">09</span>
                <h2>Word Dictionary with Wildcard Support</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Word Dictionary with Wildcard Support.</b> Design a data
                structure that supports <code>addWord(word)</code> and{" "}
                <code>search(word)</code>. A search word may contain the
                wildcard character <code>.</code>, which matches any single
                letter.
              </p>
              <p className="prompt">
                <b>Core logic:</b> insert words into a trie as usual. During
                search, a literal character follows one specific child, while a{" "}
                <code>.</code> must try every child at that position. The
                recursive version expresses this branching naturally with DFS;
                the iterative version keeps an explicit stack of{" "}
                <code>(node, index)</code> pairs.
              </p>
              <div className="example">
                addWord(&quot;bad&quot;), addWord(&quot;dad&quot;),
                addWord(&quot;mad&quot;) → search(&quot;.ad&quot;) = true,
                search(&quot;b..&quot;) = true, search(&quot;bad.&quot;) = false
              </div>

              <TrieVisualizer
                title="Word Dictionary with Wildcard Support"
                approaches={addAndSearchApproaches}
                defaultInput={["bad", "dad", "mad"]}
                inputLabel="Added words"
                defaultQuery=".ad"
                queryLabel="Search pattern"
              />

              <div
                className="approach-block"
                id="q9-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Wildcard DFS
                </div>
                <div className="complexity">
                  Time: <b>O(26^wildcards × L)</b> worst case · Space:{" "}
                  <b>O(L)</b> recursion stack
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class WordDictionary {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void addWord(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            int i = ch - 'a';
            if (node.next[i] == null) node.next[i] = new Node();
            node = node.next[i];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        return dfs(root, word, 0);
    }

    private boolean dfs(Node node, String word, int i) {
        if (node == null) return false;
        if (i == word.length()) return node.isEnd;
        char ch = word.charAt(i);
        if (ch != '.') {
            return dfs(node.next[ch - 'a'], word, i + 1);
        }
        for (Node child : node.next) {
            if (dfs(child, word, i + 1)) return true;
        }
        return false;
    }

    public static void main(String[] args) {
        WordDictionary dictionary = new WordDictionary();
        dictionary.addWord("bad");
        dictionary.addWord("dad");
        dictionary.addWord("mad");
        System.out.println(dictionary.search(".ad"));  // true
        System.out.println(dictionary.search("b.."));  // true
        System.out.println(dictionary.search("bad.")); // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def search(self, word):
        def dfs(node, i):
            if i == len(word):
                return "#" in node
            ch = word[i]
            if ch != ".":
                child = node.get(ch)
                return child is not None and dfs(child, i + 1)
            return any(
                dfs(child, i + 1)
                for key, child in node.items()
                if key != "#"
            )

        return dfs(self.root, 0)

if __name__ == "__main__":
    dictionary = WordDictionary()
    dictionary.addWord("bad")
    dictionary.addWord("dad")
    dictionary.addWord("mad")
    print(dictionary.search(".ad"))   # True
    print(dictionary.search("b.."))   # True
    print(dictionary.search("bad."))  # False`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q9-iter"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Stack Wildcard Search
                </div>
                <div className="complexity">
                  Time: <b>O(26^wildcards × L)</b> worst case · Space:{" "}
                  <b>O(26^wildcards)</b> stack entries
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class WordDictionary {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    private final Node root = new Node();

    public void addWord(String word) {
        Node node = root;
        for (char ch : word.toCharArray()) {
            int i = ch - 'a';
            if (node.next[i] == null) node.next[i] = new Node();
            node = node.next[i];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        Deque<Node> nodes = new ArrayDeque<>();
        Deque<Integer> indices = new ArrayDeque<>();
        nodes.push(root);
        indices.push(0);

        while (!nodes.isEmpty()) {
            Node node = nodes.pop();
            int i = indices.pop();
            if (i == word.length()) {
                if (node.isEnd) return true;
                continue;
            }
            char ch = word.charAt(i);
            if (ch != '.') {
                Node child = node.next[ch - 'a'];
                if (child != null) {
                    nodes.push(child);
                    indices.push(i + 1);
                }
            } else {
                for (Node child : node.next) {
                    if (child != null) {
                        nodes.push(child);
                        indices.push(i + 1);
                    }
                }
            }
        }
        return false;
    }

    public static void main(String[] args) {
        WordDictionary dictionary = new WordDictionary();
        dictionary.addWord("bad");
        dictionary.addWord("dad");
        dictionary.addWord("mad");
        System.out.println(dictionary.search(".ad"));  // true
        System.out.println(dictionary.search("b.."));  // true
        System.out.println(dictionary.search("bad.")); // false
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def search(self, word):
        stack = [(self.root, 0)]
        while stack:
            node, i = stack.pop()
            if i == len(word):
                if "#" in node:
                    return True
                continue
            ch = word[i]
            if ch != ".":
                child = node.get(ch)
                if child is not None:
                    stack.append((child, i + 1))
            else:
                for key, child in node.items():
                    if key != "#":
                        stack.append((child, i + 1))
        return False

if __name__ == "__main__":
    dictionary = WordDictionary()
    dictionary.addWord("bad")
    dictionary.addWord("dad")
    dictionary.addWord("mad")
    print(dictionary.search(".ad"))   # True
    print(dictionary.search("b.."))   # True
    print(dictionary.search("bad."))  # False`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why must the search check{" "}
                <code>node.isEnd</code> only after consuming the entire pattern?
                What does the stack hold for a pattern like{" "}
                <code>&quot;...&quot;</code> on a wide trie, and how could
                pruning reduce that work?
              </div>
            </section>

            {/* ---------------------------------------------- Q10: Replace Words Using Trie */}
            <section className="question" id="q10">
              <div className="q-head">
                <span className="q-index">10</span>
                <h2>Replace Words Using Trie</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Replace Words Using Trie.</b> You are given a dictionary of
                root words and a sentence made of space-separated words. Replace
                every word in the sentence with the shortest root in the
                dictionary that is a prefix of it. If no root matches, keep the
                word.
              </p>
              <p className="prompt">
                <b>Core logic:</b> insert all dictionary roots into a trie. For
                each sentence word, follow characters through the trie and stop
                as soon as you reach a node marked <code>isEnd</code> — that
                first end is the shortest matching root. If the path breaks
                first, keep the original word. The alternative stores roots in a
                hash set and tests prefixes from length 1 upward.
              </p>
              <div className="example">
                Input: dictionary = [&quot;cat&quot;, &quot;bat&quot;,
                &quot;rat&quot;], sentence = &quot;the cattle was rattled&quot;
                → Output: &quot;the cat was rat&quot;
              </div>

              <TrieVisualizer
                title="Replace Words Using Trie"
                approaches={replaceWordsApproaches}
                defaultInput={["cat", "bat", "rat"]}
                inputLabel="Dictionary roots"
                defaultQuery="the cattle was rattled by the battery"
                queryLabel="Sentence"
              />

              <div
                className="approach-block"
                id="q10-trie"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Trie · Shortest Root Walk
                </div>
                <div className="complexity">
                  Time:{" "}
                  <b>O(total dictionary characters + sentence characters)</b> ·
                  Space: <b>O(total dictionary characters)</b>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    public String replaceWords(List<String> dictionary, String sentence) {
        Node root = new Node();
        for (String word : dictionary) {
            Node node = root;
            for (char ch : word.toCharArray()) {
                int i = ch - 'a';
                if (node.next[i] == null) node.next[i] = new Node();
                node = node.next[i];
            }
            node.isEnd = true;
        }

        StringBuilder result = new StringBuilder();
        for (String word : sentence.split(" ")) {
            if (result.length() > 0) result.append(' ');
            result.append(findRoot(root, word));
        }
        return result.toString();
    }

    private String findRoot(Node root, String word) {
        Node node = root;
        for (int i = 0; i < word.length(); i++) {
            node = node.next[word.charAt(i) - 'a'];
            if (node == null) return word;
            if (node.isEnd) return word.substring(0, i + 1);
        }
        return word;
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        List<String> dictionary = List.of("cat", "bat", "rat");
        String sentence = "the cattle was rattled by the battery";
        System.out.println(solution.replaceWords(dictionary, sentence));
        // the cat was rat by the bat
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def replaceWords(self, dictionary, sentence):
        root = {}
        for word in dictionary:
            node = root
            for ch in word:
                node = node.setdefault(ch, {})
            node["#"] = True

        def shortest_root(word):
            node = root
            for i, ch in enumerate(word):
                node = node.get(ch)
                if node is None:
                    return word
                if "#" in node:
                    return word[: i + 1]
            return word

        return " ".join(
            shortest_root(word) for word in sentence.split(" ")
        )

if __name__ == "__main__":
    solution = Solution()
    dictionary = ["cat", "bat", "rat"]
    sentence = "the cattle was rattled by the battery"
    print(solution.replaceWords(dictionary, sentence))
    # the cat was rat by the bat`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q10-set"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Hash Set · Test Prefixes
                </div>
                <div className="complexity">
                  Time: <b>O(total dictionary characters + Σ word length²)</b>{" "}
                  because each prefix slice builds a string · Space:{" "}
                  <b>O(total dictionary characters)</b>
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    public String replaceWords(List<String> dictionary, String sentence) {
        Set<String> roots = new HashSet<>(dictionary);
        StringBuilder result = new StringBuilder();
        for (String word : sentence.split(" ")) {
            if (result.length() > 0) result.append(' ');
            String replacement = word;
            for (int len = 1; len <= word.length(); len++) {
                String prefix = word.substring(0, len);
                if (roots.contains(prefix)) {
                    replacement = prefix;
                    break;
                }
            }
            result.append(replacement);
        }
        return result.toString();
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        List<String> dictionary = List.of("cat", "bat", "rat");
        String sentence = "the cattle was rattled by the battery";
        System.out.println(solution.replaceWords(dictionary, sentence));
        // the cat was rat by the bat
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def replaceWords(self, dictionary, sentence):
        roots = set(dictionary)
        result = []
        for word in sentence.split(" "):
            replacement = word
            for length in range(1, len(word) + 1):
                prefix = word[:length]
                if prefix in roots:
                    replacement = prefix
                    break
            result.append(replacement)
        return " ".join(result)

if __name__ == "__main__":
    solution = Solution()
    dictionary = ["cat", "bat", "rat"]
    sentence = "the cattle was rattled by the battery"
    print(solution.replaceWords(dictionary, sentence))
    # the cat was rat by the bat`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why does the trie approach
                return immediately on the first <code>isEnd</code> node instead
                of checking longer prefixes? What would change if the problem
                asked for the <em>longest</em> root prefix instead?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
