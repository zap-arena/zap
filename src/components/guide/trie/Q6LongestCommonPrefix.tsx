import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { longestCommonPrefixApproaches } from "../trieVisualizations";

export default function Q6LongestCommonPrefix() {
  return (
    <section className="question" id="q6">
      <div className="q-head">
        <span className="q-index">06</span>
        <h2>Longest Common Prefix</h2>
        <span className="level-badge basic">Easy</span>
      </div>
      <p className="prompt">
        <b>Longest Common Prefix.</b> Given an array of strings, return the
        longest string that is a prefix of every string in the array. If there
        is no common prefix, return an empty string.
      </p>
      <p className="prompt">
        <b>Core logic:</b> in a trie containing all words, a shared prefix is a
        path where every node has exactly one child and is not the end of a
        word. Walk down that single-child chain until it branches or a word
        ends. Alternatively, compare characters column by column against the
        first word.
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

      <div className="approach-block" id="q6-trie" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Trie Walk · Count Children
        </div>
        <div className="complexity">
          Time: <b>O(total characters)</b> to build + <b>O(L)</b> to walk ·
          Space: <b>O(total characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class Solution {
        public String longestCommonPrefix(String[] words) {
            TrieNode root = new TrieNode();
            for (String word : words) {
                TrieNode current = root;
                for (char ch : word.toCharArray()) {
                    if (!current.children.containsKey(ch)) {
                        current.children.put(ch, new TrieNode());
                    }
                    current = current.children.get(ch);
                }
                current.isEndOfWord = true;
            }

            StringBuilder prefix = new StringBuilder();
            TrieNode current = root;
            while (!current.isEndOfWord && current.children.size() == 1) {
                Map.Entry<Character, TrieNode> edge =
                    current.children.entrySet().iterator().next();
                prefix.append(edge.getKey());
                current = edge.getValue();
            }
            return prefix.toString();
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class Solution:
        def longestCommonPrefix(self, words):
            root = TrieNode()
            for word in words:
                current = root
                for char in word:
                    if char not in current.children:
                        current.children[char] = TrieNode()
                    current = current.children[char]
                current.is_end_of_word = True

            prefix = ""
            current = root
            while not current.is_end_of_word and len(current.children) == 1:
                char, child = next(iter(current.children.items()))
                prefix += char
                current = child
            return prefix


    if __name__ == "__main__":
        solution = Solution()
        print(solution.longestCommonPrefix(["flower", "flow", "flight"]))  # fl`}
          />
        </div>
      </div>

      <div className="approach-block" id="q6-scan" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Vertical Scanning
        </div>
        <div className="complexity">
          Time: <b>O(n × L)</b> worst case, early exit on first mismatch ·
          Space: <b>O(1)</b> extra beyond the input
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class Solution {
        public String longestCommonPrefix(String[] words) {
            if (words == null || words.length == 0) return "";
            String first = words[0];
            for (int i = 0; i < first.length(); i++) {
                char ch = first.charAt(i);
                for (int j = 1; j < words.length; j++) {
                    if (i >= words[j].length() || words[j].charAt(i) != ch) {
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
        def longestCommonPrefix(self, words):
            if not words:
                return ""
            first = words[0]
            for index, char in enumerate(first):
                for word in words[1:]:
                    if index >= len(word) or word[index] != char:
                        return first[:index]
            return first


    if __name__ == "__main__":
        solution = Solution()
        print(solution.longestCommonPrefix(["flower", "flow", "flight"]))  # fl`}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> In the trie walk, why must the loop
        check <code>!current.isEndOfWord</code>? What happens to the answer for{" "}
        <code>[&quot;car&quot;, &quot;cart&quot;]</code> if you only check{" "}
        <code>node.children.size === 1</code>?
      </div>
    </section>
  );
}
