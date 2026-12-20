import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { deleteWordApproaches } from "../trieBasicVisualizations";

import { q5Approach1Java, q5Approach1Python, q5Approach2Java, q5Approach2Python } from "./data";

export default function Q5DeleteWord() {
  return (
    <section className="question" id="q5">
      <div className="q-head">
        <span className="q-index">05</span>
        <h2>Delete a Word</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
      </div>
      <p className="prompt">
        <b>Delete a Word.</b> Given a trie containing stored words, remove a
        word so that an exact search for it returns <code>false</code>. Return{" "}
        <code>false</code> if the word is not currently stored.
      </p>
      <p className="prompt">
        <b>Core logic:</b> walk to the word&apos;s final node just like search.
        If the path or end-of-word flag is missing, there is nothing to delete.
        Otherwise clear the end-of-word flag — and, for a memory-friendly
        implementation, walk back up the recorded path and unlink nodes that
        have no children and are no longer a word end.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;bat&quot;] →
        deleteWord(&quot;bat&quot;) = true, search(&quot;bat&quot;) = false
      </div>

      <TrieVisualizer
        title="Delete a Word"
        approaches={deleteWordApproaches}
        defaultInput={["apple", "app", "bat"]}
        inputLabel="Stored words"
        defaultQuery="bat"
        queryLabel="Word to delete"
      />

      <div className="approach-block" id="q5-lazy">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Lazy Delete · Clear End Flag</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(1)</b> — old nodes remain in place but
          the word is no longer marked as an end
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q5Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q5Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q5-prune">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Delete · Prune Unused Nodes</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(L)</b> for the path stack — removes
          nodes only when no other word needs them
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q5Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q5Approach2Python}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> After a lazy delete of
        &quot;bat&quot;, <code>search(&quot;bat&quot;)</code> is false, but why
        does <code>startsWith(&quot;bat&quot;)</code> still return true? What
        extra stop condition does pruning need so deleting &quot;app&quot; does
        not remove the prefix shared with &quot;apple&quot;?
      </div>
    </section>
  );
}
