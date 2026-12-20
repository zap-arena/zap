import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { longestCommonPrefixApproaches } from "../trieVisualizations";

import { q6Approach1Java, q6Approach1Python, q6Approach2Java, q6Approach2Python } from "./data";

export default function Q6LongestCommonPrefix() {
  return (
    <section className="question" id="q6">
      <div className="q-head">
        <span className="q-index">06</span>
        <h2>Longest Common Prefix</h2>
        <span className="level-badge basic">Easy</span>
        <QuickLangSwitch />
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

      <div className="approach-block" id="q6-trie">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Trie Walk · Count Children</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(total characters)</b> to build + <b>O(L)</b> to walk ·
          Space: <b>O(total characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q6Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q6Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q6-scan">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Vertical Scanning</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(n × L)</b> worst case, early exit on first mismatch ·
          Space: <b>O(1)</b> extra beyond the input
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q6Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q6Approach2Python}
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
