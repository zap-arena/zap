import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { allWordsPrefixApproaches } from "../trieBasicVisualizations";

export default function Q7WordsWithPrefix() {
  return (
    <section className="question" id="q7">
      <div className="q-head">
        <span className="q-index">07</span>
        <h2>Print All Words with a Given Prefix</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Print All Words with a Given Prefix.</b> Given a collection of stored
        words and a prefix, return every word that starts with that prefix.
        Return an empty list if no word matches.
      </p>
      <p className="prompt">
        <b>Core logic:</b> walk from the root to the node representing the
        prefix. If the path breaks, there are no matches. Otherwise traverse
        that node&apos;s entire subtree: every node marked as a word end
        contributes the word spelled by the path to it. Visiting children in
        sorted character order returns the words lexicographically.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;ape&quot;,
        &quot;bat&quot;], prefix = &quot;ap&quot; → Output: [&quot;ape&quot;,
        &quot;app&quot;, &quot;apple&quot;]
      </div>

      <TrieVisualizer
        title="Print All Words with a Given Prefix"
        approaches={allWordsPrefixApproaches}
        defaultInput={["apple", "app", "ape", "bat"]}
        inputLabel="Stored words"
        defaultQuery="ap"
        queryLabel="Prefix"
      />

      <div className="approach-block" id="q7-rec" style={{ marginTop: 18 }}>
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

        public List<String> wordsWithPrefix(String prefix) {
            TrieNode current = root;
            for (char ch : prefix.toCharArray()) {
                if (!current.children.containsKey(ch)) return new ArrayList<>();
                current = current.children.get(ch);
            }
            List<String> result = new ArrayList<>();
            collect(current, new StringBuilder(prefix), result);
            return result;
        }

        private void collect(TrieNode current, StringBuilder prefix,
                             List<String> result) {
            if (current.isEndOfWord) result.add(prefix.toString());
            List<Character> keys = new ArrayList<>(current.children.keySet());
            Collections.sort(keys);
            for (char ch : keys) {
                prefix.append(ch);
                collect(current.children.get(ch), prefix, result);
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

        def wordsWithPrefix(self, prefix):
            current = self.root
            for char in prefix:
                if char not in current.children:
                    return []
                current = current.children[char]

            result = []
            self._collect(current, prefix, result)
            return result

        def _collect(self, current, prefix, result):
            if current.is_end_of_word:
                result.append(prefix)
            for char in sorted(current.children):
                self._collect(current.children[char], prefix + char, result)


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

      <div className="approach-block" id="q7-iter" style={{ marginTop: 22 }}>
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

        public List<String> wordsWithPrefix(String prefix) {
            TrieNode current = root;
            for (char ch : prefix.toCharArray()) {
                if (!current.children.containsKey(ch)) return new ArrayList<>();
                current = current.children.get(ch);
            }

            List<String> result = new ArrayList<>();
            Deque<TrieNode> nodes = new ArrayDeque<>();
            Deque<String> words = new ArrayDeque<>();
            nodes.push(current);
            words.push(prefix);
            while (!nodes.isEmpty()) {
                TrieNode node = nodes.pop();
                String word = words.pop();
                if (node.isEndOfWord) result.add(word);
                List<Character> keys = new ArrayList<>(node.children.keySet());
                Collections.sort(keys, Collections.reverseOrder());
                for (char ch : keys) {
                    nodes.push(node.children.get(ch));
                    words.push(word + ch);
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

        def wordsWithPrefix(self, prefix):
            current = self.root
            for char in prefix:
                if char not in current.children:
                    return []
                current = current.children[char]

            result = []
            stack = [(current, prefix)]
            while stack:
                node, word = stack.pop()
                if node.is_end_of_word:
                    result.append(word)
                for char in sorted(node.children, reverse=True):
                    stack.append((node.children[char], word + char))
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
        <strong>One step further:</strong> Why does the iterative version push
        children in reverse sorted order? What would the output order be if it
        pushed them in normal sorted order? How could you collect words without
        rebuilding the string at every node?
      </div>
    </section>
  );
}
