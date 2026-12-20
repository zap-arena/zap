import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { implementTrieApproaches } from "../trieVisualizations";

import { q1Approach1Java, q1Approach1Python, q1Approach2Java, q1Approach2Python } from "./data";

export default function Q1ImplementTrie() {
  return (
    <section className="question" id="q1">
      <div className="q-head">
        <span className="q-index">01</span>
        <h2>Implement Trie</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
      </div>
      <p className="prompt">
        <b>Implement Trie.</b> A trie (prefix tree) is a rooted tree where each
        edge is labelled by a character and each path from the root spells a
        prefix. Implement a class with <code>insert(word)</code>,{" "}
        <code>search(word)</code>, and <code>startsWith(prefix)</code>.
      </p>
      <p className="prompt">
        <b>Core logic:</b> start at the root for every operation. Walk one node
        per character, creating missing child nodes during insert. Mark the
        final node with its end-of-word flag so complete words can be told apart
        from prefixes.
      </p>
      <div className="example">
        insert(&quot;apple&quot;), insert(&quot;app&quot;) →
        search(&quot;app&quot;) = true, search(&quot;ap&quot;) = false,
        startsWith(&quot;ap&quot;) = true
      </div>

      <TrieVisualizer
        title="Implement Trie"
        approaches={implementTrieApproaches}
        defaultInput={["apple", "app"]}
        inputLabel="Inserted words"
        defaultQuery="app"
        queryLabel="Search word"
      />

      <div className="approach-block" id="q1-map">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">
            Map Children · Insert &amp; Search
          </span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> per insert/search · Space:{" "}
          <b>O(total characters)</b> — each node stores a map of only the child
          edges it actually has
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q1Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q1Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q1-array">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Fixed 26-Array Nodes</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> per operation · Space: <b>O(26 × nodes)</b> — direct
          indexing removes hash-map overhead at the cost of unused child slots
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q1Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q1Approach2Python}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> Compare the memory trade-off between
        map children and a 26-slot array. When the alphabet is small and nearly
        every node uses most slots, which representation wins? What if the trie
        stores sparse Unicode strings?
      </div>
    </section>
  );
}
