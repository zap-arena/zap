import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { implementTrieApproaches } from "../trieVisualizations";

export default function Q1ImplementTrie() {
  return (
    <section className="question" id="q1">
      <div className="q-head">
        <span className="q-index">01</span>
        <h2>Implement Trie</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Implement Trie.</b> A trie (prefix tree) is a rooted tree where each
        edge is labelled by a character and each path from the root spells a
        prefix. Implement a class with <code>insert(word)</code>,{" "}
        <code>search(word)</code>, and <code>startsWith(prefix)</code>.
      </p>
      <p className="prompt">
        <b>Core logic:</b> start at the root for every operation. Walk one node
        per character, creating missing child nodes during insert. Mark the
        final node with its end-of-word flag so complete words can be told apart
        from prefixes.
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

      <div className="approach-block" id="q1-map" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Map Children · Insert &amp; Search
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> per insert/search · Space:{" "}
          <b>O(total characters)</b> — each node stores a map of only the child
          edges it actually has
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

        public boolean search(String word) {
            TrieNode current = root;
            for (char ch : word.toCharArray()) {
                if (!current.children.containsKey(ch)) return false;
                current = current.children.get(ch);
            }
            return current.isEndOfWord;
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
            System.out.println(trie.search("app"));     // true
            System.out.println(trie.search("ap"));      // false
            System.out.println(trie.startsWith("ap"));  // true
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

        def search(self, word):
            current = self.root
            for char in word:
                if char not in current.children:
                    return False
                current = current.children[char]
            return current.is_end_of_word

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
        print(trie.search("app"))     # True
        print(trie.search("ap"))      # False
        print(trie.startsWith("ap"))  # True`}
          />
        </div>
      </div>

      <div className="approach-block" id="q1-array" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Fixed 26-Array Nodes
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> per operation · Space: <b>O(26 × nodes)</b> — direct
          indexing removes hash-map overhead at the cost of unused child slots
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEndOfWord = false;
    }

    class Trie {
        private final TrieNode root = new TrieNode();

        public void insert(String word) {
            TrieNode current = root;
            for (char ch : word.toCharArray()) {
                int index = ch - 'a';
                if (current.children[index] == null) {
                    current.children[index] = new TrieNode();
                }
                current = current.children[index];
            }
            current.isEndOfWord = true;
        }

        public boolean search(String word) {
            TrieNode current = root;
            for (char ch : word.toCharArray()) {
                current = current.children[ch - 'a'];
                if (current == null) return false;
            }
            return current.isEndOfWord;
        }

        public boolean startsWith(String prefix) {
            TrieNode current = root;
            for (char ch : prefix.toCharArray()) {
                current = current.children[ch - 'a'];
                if (current == null) return false;
            }
            return true;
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
            code={`class TrieNode:
        def __init__(self):
            self.children = [None] * 26
            self.is_end_of_word = False


    class Trie:
        def __init__(self):
            self.root = TrieNode()

        def insert(self, word):
            current = self.root
            for char in word:
                index = ord(char) - ord("a")
                if current.children[index] is None:
                    current.children[index] = TrieNode()
                current = current.children[index]
            current.is_end_of_word = True

        def search(self, word):
            current = self.root
            for char in word:
                current = current.children[ord(char) - ord("a")]
                if current is None:
                    return False
            return current.is_end_of_word

        def startsWith(self, prefix):
            current = self.root
            for char in prefix:
                current = current.children[ord(char) - ord("a")]
                if current is None:
                    return False
            return True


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
        <strong>One step further:</strong> Compare the memory trade-off between
        map children and a 26-slot array. When the alphabet is small and nearly
        every node uses most slots, which representation wins? What if the trie
        stores sparse Unicode strings?
      </div>
    </section>
  );
}
