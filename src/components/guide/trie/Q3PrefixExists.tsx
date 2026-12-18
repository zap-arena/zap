import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { prefixExistsApproaches } from "../trieBasicVisualizations";

export default function Q3PrefixExists() {
  return (
    <section className="question" id="q3">
      <div className="q-head">
        <span className="q-index">03</span>
        <h2>Check Whether a Prefix Exists</h2>
        <span className="level-badge basic">Easy</span>
      </div>
      <p className="prompt">
        <b>Check Whether a Prefix Exists.</b> Return <code>true</code> if at
        least one stored word starts with the given prefix, and{" "}
        <code>false</code> otherwise.
      </p>
      <p className="prompt">
        <b>Core logic:</b> this is the same trie walk as searching a word,
        stopping one check earlier. Every prefix character must have a matching
        child, but the final node does not need to be marked as a word end.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;bat&quot;] →
        startsWith(&quot;ap&quot;) = true, startsWith(&quot;at&quot;) = false
      </div>

      <TrieVisualizer
        title="Check Whether a Prefix Exists"
        approaches={prefixExistsApproaches}
        defaultInput={["apple", "app", "bat"]}
        inputLabel="Stored words"
        defaultQuery="ap"
        queryLabel="Prefix"
      />

      <div className="approach-block" id="q3-iter" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Iterative Walk · Ignore End Flag
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(1)</b> beyond the trie — only the path
          must exist
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class Trie {
        private final TrieNode root = new TrieNode();

        public void insert(String word) {
            TrieNode current = root;
            for (char ch : word.toCharArray()) {
                if (!current.children.containsKey(ch)) {
                    current.children.put(ch, new TrieNode());
                }
                current = current.children.get(ch);
            }
            current.isEndOfWord = true;
        }

        public boolean startsWith(String prefix) {
            TrieNode current = root;
            for (char ch : prefix.toCharArray()) {
                if (!current.children.containsKey(ch)) return false;
                current = current.children.get(ch);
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class Trie:
        def __init__(self):
            self.root = TrieNode()

        def insert(self, word):
            current = self.root
            for char in word:
                if char not in current.children:
                    current.children[char] = TrieNode()
                current = current.children[char]
            current.is_end_of_word = True

        def startsWith(self, prefix):
            current = self.root
            for char in prefix:
                if char not in current.children:
                    return False
                current = current.children[char]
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

      <div className="approach-block" id="q3-rec" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Recursive Walk · Index by Index
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(L)</b> recursion stack — base case
          succeeds at <code>prefix.length</code>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class Trie {
        private final TrieNode root = new TrieNode();

        public void insert(String word) {
            TrieNode current = root;
            for (char ch : word.toCharArray()) {
                if (!current.children.containsKey(ch)) {
                    current.children.put(ch, new TrieNode());
                }
                current = current.children.get(ch);
            }
            current.isEndOfWord = true;
        }

        public boolean startsWith(String prefix) {
            return startsWithFrom(root, prefix, 0);
        }

        private boolean startsWithFrom(TrieNode current, String prefix, int index) {
            if (current == null) return false;
            if (index == prefix.length()) return true;
            char ch = prefix.charAt(index);
            return startsWithFrom(current.children.get(ch), prefix, index + 1);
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class Trie:
        def __init__(self):
            self.root = TrieNode()

        def insert(self, word):
            current = self.root
            for char in word:
                if char not in current.children:
                    current.children[char] = TrieNode()
                current = current.children[char]
            current.is_end_of_word = True

        def startsWith(self, prefix):
            return self._starts_with_from(self.root, prefix, 0)

        def _starts_with_from(self, current, prefix, index):
            if current is None:
                return False
            if index == len(prefix):
                return True
            char = prefix[index]
            return self._starts_with_from(
                current.children.get(char), prefix, index + 1
            )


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
        <strong>One step further:</strong> In the recursive version, why does
        the base case return <code>true</code> without inspecting the
        node&apos;s word-end marker? What happens for{" "}
        <code>startsWith(&quot;&quot;)</code>, and why is that the right answer?
      </div>
    </section>
  );
}
