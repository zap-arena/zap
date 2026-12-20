import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { countPrefixApproaches } from "../trieBasicVisualizations";

import { q4Approach1Java, q4Approach1Python, q4Approach2Java, q4Approach2Python } from "./data";

export default function Q4CountPrefix() {
  return (
    <section className="question" id="q4">
      <div className="q-head">
        <span className="q-index">04</span>
        <h2>Count Words with a Prefix</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
      </div>
      <p className="prompt">
        <b>Count Words with a Prefix.</b> Return how many stored words start
        with the given prefix.
      </p>
      <p className="prompt">
        <b>Core logic:</b> there are two clean designs. Store a{" "}
        <code>count</code> on every node, incrementing it along the insert path;
        then one walk to the prefix node returns the answer. Or keep only the
        end-of-word flag: walk to the prefix node and DFS its subtree, counting
        every node marked as a word end.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;ape&quot;,
        &quot;bat&quot;] → countWordsWithPrefix( &quot;ap&quot;) = 3
      </div>

      <TrieVisualizer
        title="Count Words with a Prefix"
        approaches={countPrefixApproaches}
        defaultInput={["apple", "app", "ape", "bat"]}
        inputLabel="Stored words"
        defaultQuery="ap"
        queryLabel="Prefix"
      />

      <div className="approach-block" id="q4-count">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Stored Count at Each Node</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Insert: <b>O(L)</b> per word · Query: <b>O(L)</b> reading{" "}
          <code>node.count</code> · Space: <b>O(nodes)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q4Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q4Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q4-dfs">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Walk Prefix · DFS Count Ends</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Query: <b>O(L + subtree nodes)</b> · Space: <b>O(L)</b> recursion
          stack — no extra counts stored on nodes
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q4Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q4Approach2Python}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> Which approach is better if the trie
        is read-heavy with many prefix-count queries? Which is better if memory
        per node matters or words are deleted often? How would you update the
        stored counts when deleting a word?
      </div>
    </section>
  );
}
