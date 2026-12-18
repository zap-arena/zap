import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { addAndSearchApproaches } from "../trieVisualizations";

export default function Q9WordDictionary() {
  return (
    <section className="question" id="q9">
      <div className="q-head">
        <span className="q-index">09</span>
        <h2>Word Dictionary with Wildcard Support</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Word Dictionary with Wildcard Support.</b> Design a data structure
        that supports <code>addWord(word)</code> and <code>search(word)</code>.
        A search word may contain the wildcard character <code>.</code>, which
        matches any single letter.
      </p>
      <p className="prompt">
        <b>Core logic:</b> insert words into a trie as usual. During search, a
        literal character follows one specific child, while a <code>.</code>{" "}
        must try every child at that position. The recursive version expresses
        this branching naturally with DFS; the iterative version keeps an
        explicit stack of <code>(node, index)</code> pairs.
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

      <div className="approach-block" id="q9-rec" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Recursive Wildcard DFS
        </div>
        <div className="complexity">
          Time: <b>O(26^wildcards × L)</b> worst case · Space: <b>O(L)</b>{" "}
          recursion stack
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class WordDictionary {
        private final TrieNode root = new TrieNode();

        public void addWord(String word) {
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
            return matches(root, word, 0);
        }

        private boolean matches(TrieNode current, String word, int index) {
            if (index == word.length()) return current.isEndOfWord;
            char ch = word.charAt(index);
            if (ch == '.') {
                for (TrieNode child : current.children.values()) {
                    if (matches(child, word, index + 1)) return true;
                }
                return false;
            }
            TrieNode child = current.children.get(ch);
            return child != null && matches(child, word, index + 1);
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class WordDictionary:
        def __init__(self):
            self.root = TrieNode()

        def addWord(self, word):
            current = self.root
            for char in word:
                if char not in current.children:
                    current.children[char] = TrieNode()
                current = current.children[char]
            current.is_end_of_word = True

        def search(self, word):
            def matches(current, index):
                if index == len(word):
                    return current.is_end_of_word
                char = word[index]
                if char == ".":
                    return any(
                        matches(child, index + 1)
                        for child in current.children.values()
                    )
                child = current.children.get(char)
                return child is not None and matches(child, index + 1)

            return matches(self.root, 0)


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

      <div className="approach-block" id="q9-iter" style={{ marginTop: 22 }}>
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
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class WordDictionary {
        private final TrieNode root = new TrieNode();

        public void addWord(String word) {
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
            Deque<TrieNode> nodes = new ArrayDeque<>();
            Deque<Integer> indices = new ArrayDeque<>();
            nodes.push(root);
            indices.push(0);

            while (!nodes.isEmpty()) {
                TrieNode current = nodes.pop();
                int index = indices.pop();
                if (index == word.length()) {
                    if (current.isEndOfWord) return true;
                    continue;
                }
                char ch = word.charAt(index);
                if (ch == '.') {
                    for (TrieNode child : current.children.values()) {
                        nodes.push(child);
                        indices.push(index + 1);
                    }
                } else {
                    TrieNode child = current.children.get(ch);
                    if (child != null) {
                        nodes.push(child);
                        indices.push(index + 1);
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class WordDictionary:
        def __init__(self):
            self.root = TrieNode()

        def addWord(self, word):
            current = self.root
            for char in word:
                if char not in current.children:
                    current.children[char] = TrieNode()
                current = current.children[char]
            current.is_end_of_word = True

        def search(self, word):
            stack = [(self.root, 0)]
            while stack:
                current, index = stack.pop()
                if index == len(word):
                    if current.is_end_of_word:
                        return True
                    continue
                char = word[index]
                if char == ".":
                    for child in current.children.values():
                        stack.append((child, index + 1))
                else:
                    child = current.children.get(char)
                    if child is not None:
                        stack.append((child, index + 1))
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
        <strong>One step further:</strong> Why must the search check the
        end-of-word flag only after consuming the entire pattern? What does the
        stack hold for a pattern like <code>&quot;...&quot;</code> on a wide
        trie, and how could pruning reduce that work?
      </div>
    </section>
  );
}
