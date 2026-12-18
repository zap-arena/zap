import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { searchWordApproaches } from "../trieBasicVisualizations";

export default function Q2SearchWord() {
  return (
    <section className="question" id="q2">
      <div className="q-head">
        <span className="q-index">02</span>
        <h2>Search a Word</h2>
        <span className="level-badge basic">Easy</span>
      </div>
      <p className="prompt">
        <b>Search a Word.</b> Given words already inserted into a trie, return{" "}
        <code>true</code> if the exact word is stored and <code>false</code>{" "}
        otherwise.
      </p>
      <p className="prompt">
        <b>Core logic:</b> start at the root and follow one child per character
        of the word. A missing child means the path does not exist. After
        consuming every character, the answer is the final node&apos;s
        end-of-word flag — a prefix path alone is not a complete word.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;bat&quot;] →
        search(&quot;app&quot;) = true, search(&quot;ap&quot;) = false (path
        exists, not END)
      </div>

      <TrieVisualizer
        title="Search a Word"
        approaches={searchWordApproaches}
        defaultInput={["apple", "app", "bat"]}
        inputLabel="Stored words"
        defaultQuery="app"
        queryLabel="Search word"
      />

      <div className="approach-block" id="q2-iter" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Iterative Walk · Check End Flag
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(1)</b> beyond the trie — walk one
          child pointer per character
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


    if __name__ == "__main__":
        trie = Trie()
        trie.insert("apple")
        trie.insert("app")
        print(trie.search("app"))  # True
        print(trie.search("ap"))   # False`}
          />
        </div>
      </div>

      <div className="approach-block" id="q2-rec" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Recursive Walk · Index by Index
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(L)</b> recursion stack — the base case
          checks the end-of-word flag at index <code>word.length</code>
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
            return searchFrom(root, word, 0);
        }

        private boolean searchFrom(TrieNode current, String word, int index) {
            if (current == null) return false;
            if (index == word.length()) return current.isEndOfWord;
            char ch = word.charAt(index);
            return searchFrom(current.children.get(ch), word, index + 1);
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
            return self._search_from(self.root, word, 0)

        def _search_from(self, current, word, index):
            if current is None:
                return False
            if index == len(word):
                return current.is_end_of_word
            char = word[index]
            return self._search_from(
                current.children.get(char), word, index + 1
            )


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
        <code>search(&quot;ap&quot;)</code> return false for [&quot;apple&quot;,
        &quot;app&quot;] even though the path exists? Remove the end-of-word
        check from the iterative version — which other operation does it turn
        into?
      </div>
    </section>
  );
}
