import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { countPrefixApproaches } from "../trieBasicVisualizations";

export default function Q4CountPrefix() {
  return (
    <section className="question" id="q4">
      <div className="q-head">
        <span className="q-index">04</span>
        <h2>Count Words with a Prefix</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Count Words with a Prefix.</b> Return how many stored words start
        with the given prefix.
      </p>
      <p className="prompt">
        <b>Core logic:</b> there are two clean designs. Store a{" "}
        <code>count</code> on every node, incrementing it along the insert path;
        then one walk to the prefix node returns the answer. Or keep only the
        end-of-word flag: walk to the prefix node and DFS its subtree, counting
        every node marked as a word end.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;ape&quot;,
        &quot;bat&quot;] → countWordsWithPrefix( &quot;ap&quot;) = 3
      </div>

      <TrieVisualizer
        title="Count Words with a Prefix"
        approaches={countPrefixApproaches}
        defaultInput={["apple", "app", "ape", "bat"]}
        inputLabel="Stored words"
        defaultQuery="ap"
        queryLabel="Prefix"
      />

      <div className="approach-block" id="q4-count" style={{ marginTop: 18 }}>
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
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        int count = 0;
        boolean isEndOfWord = false;
    }

    class Trie {
        private final TrieNode root = new TrieNode();

        public void insert(String word) {
            TrieNode current = root;
            current.count++;
            for (char ch : word.toCharArray()) {
                if (!current.children.containsKey(ch)) {
                    current.children.put(ch, new TrieNode());
                }
                current = current.children.get(ch);
                current.count++;
            }
            current.isEndOfWord = true;
        }

        public int countWordsWithPrefix(String prefix) {
            TrieNode current = root;
            for (char ch : prefix.toCharArray()) {
                if (!current.children.containsKey(ch)) return 0;
                current = current.children.get(ch);
            }
            return current.count;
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.count = 0
            self.is_end_of_word = False


    class Trie:
        def __init__(self):
            self.root = TrieNode()

        def insert(self, word):
            current = self.root
            current.count += 1
            for char in word:
                if char not in current.children:
                    current.children[char] = TrieNode()
                current = current.children[char]
                current.count += 1
            current.is_end_of_word = True

        def countWordsWithPrefix(self, prefix):
            current = self.root
            for char in prefix:
                if char not in current.children:
                    return 0
                current = current.children[char]
            return current.count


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

      <div className="approach-block" id="q4-dfs" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Walk Prefix · DFS Count Ends
        </div>
        <div className="complexity">
          Query: <b>O(L + subtree nodes)</b> · Space: <b>O(L)</b> recursion
          stack — no extra counts stored on nodes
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

        public int countWordsWithPrefix(String prefix) {
            TrieNode current = root;
            for (char ch : prefix.toCharArray()) {
                if (!current.children.containsKey(ch)) return 0;
                current = current.children.get(ch);
            }
            return countEnds(current);
        }

        private int countEnds(TrieNode current) {
            int total = current.isEndOfWord ? 1 : 0;
            for (TrieNode child : current.children.values()) {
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

        def countWordsWithPrefix(self, prefix):
            current = self.root
            for char in prefix:
                if char not in current.children:
                    return 0
                current = current.children[char]
            return self._count_ends(current)

        def _count_ends(self, current):
            total = 1 if current.is_end_of_word else 0
            for child in current.children.values():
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
        <strong>One step further:</strong> Which approach is better if the trie
        is read-heavy with many prefix-count queries? Which is better if memory
        per node matters or words are deleted often? How would you update the
        stored counts when deleting a word?
      </div>
    </section>
  );
}
