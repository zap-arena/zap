import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { addAndSearchApproaches } from "../trieVisualizations";

import { q9Approach1Java, q9Approach1Python, q9Approach2Java, q9Approach2Python } from "./data";

export default function Q9WordDictionary() {
  return (
    <section className="question" id="q9">
      <div className="q-head">
        <span className="q-index">09</span>
        <h2>Word Dictionary with Wildcard Support</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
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

      <div className="approach-block" id="q9-rec">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Recursive Wildcard DFS</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(26^wildcards × L)</b> worst case · Space: <b>O(L)</b>{" "}
          recursion stack
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q9Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q9Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q9-iter">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Iterative Stack Wildcard Search</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(26^wildcards × L)</b> worst case · Space:{" "}
          <b>O(26^wildcards)</b> stack entries
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q9Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q9Approach2Python}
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
