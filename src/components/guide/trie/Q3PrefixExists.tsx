import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { prefixExistsApproaches } from "../trieBasicVisualizations";

import { q3Approach1Java, q3Approach1Python, q3Approach2Java, q3Approach2Python } from "./data";

export default function Q3PrefixExists() {
  return (
    <section className="question" id="q3">
      <div className="q-head">
        <span className="q-index">03</span>
        <h2>Check Whether a Prefix Exists</h2>
        <span className="level-badge basic">Easy</span>
        <QuickLangSwitch />
      </div>
      <p className="prompt">
        <b>Check Whether a Prefix Exists.</b> Return <code>true</code> if at
        least one stored word starts with the given prefix, and{" "}
        <code>false</code> otherwise.
      </p>
      <p className="prompt">
        <b>Core logic:</b> this is the same trie walk as searching a word,
        stopping one check earlier. Every prefix character must have a matching
        child, but the final node does not need to be marked as a word end.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;bat&quot;] →
        startsWith(&quot;ap&quot;) = true, startsWith(&quot;at&quot;) = false
      </div>

      <TrieVisualizer
        title="Check Whether a Prefix Exists"
        approaches={prefixExistsApproaches}
        defaultInput={["apple", "app", "bat"]}
        inputLabel="Stored words"
        defaultQuery="ap"
        queryLabel="Prefix"
      />

      <div className="approach-block" id="q3-iter">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">
            Iterative Walk · Ignore End Flag
          </span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(1)</b> beyond the trie — only the path
          must exist
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q3Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q3Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q3-rec">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Recursive Walk · Index by Index</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(L)</b> recursion stack — base case
          succeeds at <code>prefix.length</code>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q3Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q3Approach2Python}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> In the recursive version, why does
        the base case return <code>true</code> without inspecting the
        node&apos;s word-end marker? What happens for{" "}
        <code>startsWith(&quot;&quot;)</code>, and why is that the right answer?
      </div>
    </section>
  );
}
