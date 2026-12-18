import CodeColumn from "../CodeColumn";
import TrieVisualizer from "../TrieVisualizer";
import { searchSuggestionsApproaches } from "../trieVisualizations";

export default function Q8Autocomplete() {
  return (
    <section className="question" id="q8">
      <div className="q-head">
        <span className="q-index">08</span>
        <h2>Implement Autocomplete</h2>
        <span className="level-badge medium">Medium</span>
      </div>
      <p className="prompt">
        <b>Implement Autocomplete.</b> Given a list of known products and the
        text typed by the user, return suggestions as the user types. For each
        character typed, return up to three product names that start with that
        prefix, sorted lexicographically.
      </p>
      <p className="prompt">
        <b>Core logic:</b> insert every product into a trie. After each typed
        character, move to the matching node and run a lexicographic DFS
        collecting at most three words ending in its subtree. Alternatively,
        sort the products once and use binary search to find the first product
        with each prefix.
      </p>
      <div className="example">
        Products = [&quot;mobile&quot;, &quot;mouse&quot;, &quot;moneypot&quot;,
        &quot;monitor&quot;, &quot;mousepad&quot;], typed = &quot;mouse&quot; →
        [&quot;mobile&quot;, &quot;moneypot&quot;, &quot;monitor&quot;] for
        &quot;m&quot;, &quot;mo&quot;, &quot;mou&quot;; [&quot;mouse&quot;,
        &quot;mousepad&quot;] for &quot;mous&quot; and &quot;mouse&quot;
      </div>

      <TrieVisualizer
        title="Implement Autocomplete"
        approaches={searchSuggestionsApproaches}
        defaultInput={["mobile", "mouse", "moneypot", "monitor", "mousepad"]}
        inputLabel="Known products"
        defaultQuery="mouse"
        queryLabel="Typed text"
      />

      <div className="approach-block" id="q8-trie" style={{ marginTop: 18 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 1 · Trie + Lexicographic DFS
        </div>
        <div className="complexity">
          Time: <b>O(total product characters + typed characters + 3 × L)</b> ·
          Space: <b>O(total product characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={`class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
    }

    class Solution {
        public List<List<String>> suggestedProducts(
                String[] products, String searchWord) {
            TrieNode root = new TrieNode();
            for (String product : products) {
                TrieNode current = root;
                for (char ch : product.toCharArray()) {
                    if (!current.children.containsKey(ch)) {
                        current.children.put(ch, new TrieNode());
                    }
                    current = current.children.get(ch);
                }
                current.isEndOfWord = true;
            }

            List<List<String>> answer = new ArrayList<>();
            TrieNode current = root;
            StringBuilder prefix = new StringBuilder();
            for (char ch : searchWord.toCharArray()) {
                prefix.append(ch);
                current = current == null ? null : current.children.get(ch);
                List<String> suggestions = new ArrayList<>();
                if (current != null) {
                    collect(current, new StringBuilder(prefix), suggestions);
                }
                answer.add(suggestions);
            }
            return answer;
        }

        private void collect(TrieNode current, StringBuilder prefix,
                             List<String> result) {
            if (result.size() == 3) return;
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
            code={`class TrieNode:
        def __init__(self):
            self.children = {}
            self.is_end_of_word = False


    class Solution:
        def suggestedProducts(self, products, searchWord):
            root = TrieNode()
            for product in products:
                current = root
                for char in product:
                    if char not in current.children:
                        current.children[char] = TrieNode()
                    current = current.children[char]
                current.is_end_of_word = True

            def collect(current, prefix, result):
                if len(result) == 3:
                    return
                if current.is_end_of_word:
                    result.append(prefix)
                for char in sorted(current.children):
                    collect(current.children[char], prefix + char, result)

            answer = []
            current = root
            prefix = ""
            for char in searchWord:
                prefix += char
                current = current.children.get(char) if current else None
                suggestions = []
                if current is not None:
                    collect(current, prefix, suggestions)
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

      <div className="approach-block" id="q8-binary" style={{ marginTop: 22 }}>
        <div
          className="code-label"
          style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
        >
          Approach 2 · Sorted Products + Binary Search
        </div>
        <div className="complexity">
          Time: <b>O(P log P + Q log P + 3Q × L)</b> · Space: <b>O(P)</b> for
          the sorted copy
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
                int low = 0;
                int high = products.length;
                while (low < high) {
                    int mid = (low + high) / 2;
                    if (products[mid].compareTo(key) < 0) {
                        low = mid + 1;
                    } else {
                        high = mid;
                    }
                }
                List<String> suggestions = new ArrayList<>();
                for (int i = low;
                        i < products.length && suggestions.size() < 3; i++) {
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
            for char in searchWord:
                prefix += char
                low, high = 0, len(products)
                while low < high:
                    mid = (low + high) // 2
                    if products[mid] < prefix:
                        low = mid + 1
                    else:
                        high = mid
                suggestions = []
                for product in products[low:]:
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
        <strong>One step further:</strong> Why must child traversal happen in
        sorted character order for the trie approach? What changes if every node
        caches its top three suggestions during insert — and what is the cost of
        maintaining that cache?
      </div>
    </section>
  );
}
