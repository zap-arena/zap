import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { replaceWordsApproaches } from "../trieVisualizations";

export default function Q10ReplaceWords() {
  return (
    <section className="question" id="q10">
      <div className="q-head">
        <span className="q-index">10</span>
        <h2>Replace Words Using Trie</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Replace Words Using Trie.</b> You are given a dictionary of root
        words and a sentence made of space-separated words. Replace every word
        in the sentence with the shortest root in the dictionary that is a
        prefix of it. If no root matches, keep the word.
      </p>
      <p className="prompt">
        <b>Core logic:</b> insert all dictionary roots into a trie. For each
        sentence word, follow characters through the trie and stop as soon as
        you reach a node marked as a word end — that first end is the shortest
        matching root. If the path breaks first, keep the original word. The
        alternative stores roots in a hash set and tests prefixes from length 1
        upward.
      </p>
      <div className="example">
        Input: dictionary = [&quot;cat&quot;, &quot;bat&quot;, &quot;rat&quot;],
        sentence = &quot;the cattle was rattled&quot; → Output: &quot;the cat
        was rat&quot;
      </div>

      <TrieVisualizer
        title="Replace Words Using Trie"
        approaches={replaceWordsApproaches}
        defaultInput={["cat", "bat", "rat"]}
        inputLabel="Dictionary roots"
        defaultQuery="the cattle was rattled by the battery"
        queryLabel="Sentence"
      />

      <div className="approach-block" id="q10-trie" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Trie · Shortest Root Walk
        </div>
        <div className="complexity">
          Time: <b>O(total dictionary characters + sentence characters)</b> ·
          Space: <b>O(total dictionary characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class Solution {
        public String replaceWords(List<String> dictionary, String sentence) {
            TrieNode root = new TrieNode();
            for (String word : dictionary) {
                TrieNode current = root;
                for (char ch : word.toCharArray()) {
                    if (!current.children.containsKey(ch)) {
                        current.children.put(ch, new TrieNode());
                    }
                    current = current.children.get(ch);
                }
                current.isEndOfWord = true;
            }

            StringBuilder result = new StringBuilder();
            for (String word : sentence.split(" ")) {
                if (result.length() > 0) result.append(' ');
                result.append(findRoot(root, word));
            }
            return result.toString();
        }

        private String findRoot(TrieNode root, String word) {
            TrieNode current = root;
            for (int i = 0; i < word.length(); i++) {
                current = current.children.get(word.charAt(i));
                if (current == null) return word;
                if (current.isEndOfWord) return word.substring(0, i + 1);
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class Solution:
        def replaceWords(self, dictionary, sentence):
            root = TrieNode()
            for word in dictionary:
                current = root
                for char in word:
                    if char not in current.children:
                        current.children[char] = TrieNode()
                    current = current.children[char]
                current.is_end_of_word = True

            def find_root(word):
                current = root
                for index, char in enumerate(word):
                    current = current.children.get(char)
                    if current is None:
                        return word
                    if current.is_end_of_word:
                        return word[: index + 1]
                return word

            return " ".join(
                find_root(word) for word in sentence.split(" ")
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

      <div className="approach-block" id="q10-set" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Hash Set · Test Prefixes
        </div>
        <div className="complexity">
          Time: <b>O(total dictionary characters + Σ word length²)</b> because
          each prefix slice builds a string · Space:{" "}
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
                for (int length = 1; length <= word.length(); length++) {
                    String prefix = word.substring(0, length);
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
        <strong>One step further:</strong> Why does the trie approach return
        immediately on the first word-end node instead of checking longer
        prefixes? What would change if the problem asked for the{" "}
        <em>longest</em> root prefix instead?
      </div>
    </section>
  );
}
