import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { deleteWordApproaches } from "../trieBasicVisualizations";

export default function Q5DeleteWord() {
  return (
    <section className="question" id="q5">
      <div className="q-head">
        <span className="q-index">05</span>
        <h2>Delete a Word</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Delete a Word.</b> Given a trie containing stored words, remove a
        word so that an exact search for it returns <code>false</code>. Return{" "}
        <code>false</code> if the word is not currently stored.
      </p>
      <p className="prompt">
        <b>Core logic:</b> walk to the word&apos;s final node just like search.
        If the path or end-of-word flag is missing, there is nothing to delete.
        Otherwise clear the end-of-word flag — and, for a memory-friendly
        implementation, walk back up the recorded path and unlink nodes that
        have no children and are no longer a word end.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;bat&quot;] →
        deleteWord(&quot;bat&quot;) = true, search(&quot;bat&quot;) = false
      </div>

      <TrieVisualizer
        title="Delete a Word"
        approaches={deleteWordApproaches}
        defaultInput={["apple", "app", "bat"]}
        inputLabel="Stored words"
        defaultQuery="bat"
        queryLabel="Word to delete"
      />

      <div className="approach-block" id="q5-lazy" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Lazy Delete · Clear End Flag
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(1)</b> — old nodes remain in place but
          the word is no longer marked as an end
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

        public boolean deleteWord(String word) {
            TrieNode current = root;
            for (char ch : word.toCharArray()) {
                if (!current.children.containsKey(ch)) return false;
                current = current.children.get(ch);
            }
            if (!current.isEndOfWord) return false;
            current.isEndOfWord = false;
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

        def deleteWord(self, word):
            current = self.root
            for char in word:
                if char not in current.children:
                    return False
                current = current.children[char]
            if not current.is_end_of_word:
                return False
            current.is_end_of_word = False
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

      <div className="approach-block" id="q5-prune" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Delete · Prune Unused Nodes
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(L)</b> for the path stack — removes
          nodes only when no other word needs them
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

        public boolean deleteWord(String word) {
            if (!search(word)) return false;
            delete(root, word, 0);
            return true;
        }

        private boolean delete(TrieNode current, String word, int index) {
            if (index == word.length()) {
                current.isEndOfWord = false;
                return current.children.isEmpty();
            }
            char ch = word.charAt(index);
            TrieNode child = current.children.get(ch);
            if (child == null) return false;
            boolean shouldDelete = delete(child, word, index + 1);
            if (shouldDelete) {
                current.children.remove(ch);
                return !current.isEndOfWord && current.children.isEmpty();
            }
            return false;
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

        def deleteWord(self, word):
            if not self.search(word):
                return False
            self._delete(self.root, word, 0)
            return True

        def _delete(self, current, word, index):
            if index == len(word):
                current.is_end_of_word = False
                return len(current.children) == 0
            char = word[index]
            child = current.children.get(char)
            if child is None:
                return False
            should_delete = self._delete(child, word, index + 1)
            if should_delete:
                del current.children[char]
                return not current.is_end_of_word and len(current.children) == 0
            return False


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
        &quot;bat&quot;, <code>search(&quot;bat&quot;)</code> is false, but why
        does <code>startsWith(&quot;bat&quot;)</code> still return true? What
        extra stop condition does pruning need so deleting &quot;app&quot; does
        not remove the prefix shared with &quot;apple&quot;?
      </div>
    </section>
  );
}
