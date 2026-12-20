import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { searchSuggestionsApproaches } from "../trieVisualizations";

import { q8Approach1Java, q8Approach1Python, q8Approach2Java, q8Approach2Python } from "./data";

export default function Q8Autocomplete() {
  return (
    <section className="question" id="q8">
      <div className="q-head">
        <span className="q-index">08</span>
        <h2>Implement Autocomplete</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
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

      <div className="approach-block" id="q8-trie">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Trie + Lexicographic DFS</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(total product characters + typed characters + 3 × L)</b> ·
          Space: <b>O(total product characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q8Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q8Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q8-binary">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Sorted Products + Binary Search</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(P log P + Q log P + 3Q × L)</b> · Space: <b>O(P)</b> for
          the sorted copy
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q8Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q8Approach2Python}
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
