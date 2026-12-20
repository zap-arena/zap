import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { allWordsPrefixApproaches } from "../trieBasicVisualizations";

import { q7Approach1Java, q7Approach1Python, q7Approach2Java, q7Approach2Python } from "./data";

export default function Q7WordsWithPrefix() {
  return (
    <section className="question" id="q7">
      <div className="q-head">
        <span className="q-index">07</span>
        <h2>Print All Words with a Given Prefix</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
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

      <div className="approach-block" id="q7-rec">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Recursive DFS · Sorted Children</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L + characters in matching words)</b> · Space:{" "}
          <b>O(L + longest word)</b> recursion
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q7Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q7Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q7-iter">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Iterative Stack DFS</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L + characters in matching words)</b> · Space:{" "}
          <b>O(number of pending branches)</b> stack entries
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q7Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q7Approach2Python}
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
