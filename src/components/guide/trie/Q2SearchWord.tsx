import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { searchWordApproaches } from "../trieBasicVisualizations";

import { q2Approach1Java, q2Approach1Python, q2Approach2Java, q2Approach2Python } from "./data";

export default function Q2SearchWord() {
  return (
    <section className="question" id="q2">
      <div className="q-head">
        <span className="q-index">02</span>
        <h2>Search a Word</h2>
        <span className="level-badge basic">Easy</span>
        <QuickLangSwitch />
      </div>
      <p className="prompt">
        <b>Search a Word.</b> Given words already inserted into a trie, return{" "}
        <code>true</code> if the exact word is stored and <code>false</code>{" "}
        otherwise.
      </p>
      <p className="prompt">
        <b>Core logic:</b> start at the root and follow one child per character
        of the word. A missing child means the path does not exist. After
        consuming every character, the answer is the final node&apos;s
        end-of-word flag — a prefix path alone is not a complete word.
      </p>
      <div className="example">
        Stored words = [&quot;apple&quot;, &quot;app&quot;, &quot;bat&quot;] →
        search(&quot;app&quot;) = true, search(&quot;ap&quot;) = false (path
        exists, not END)
      </div>

      <TrieVisualizer
        title="Search a Word"
        approaches={searchWordApproaches}
        defaultInput={["apple", "app", "bat"]}
        inputLabel="Stored words"
        defaultQuery="app"
        queryLabel="Search word"
      />

      <div className="approach-block" id="q2-iter">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Iterative Walk · Check End Flag</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(1)</b> beyond the trie — walk one
          child pointer per character
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q2Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q2Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q2-rec">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Recursive Walk · Index by Index</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(L)</b> · Space: <b>O(L)</b> recursion stack — the base case
          checks the end-of-word flag at index <code>word.length</code>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q2Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q2Approach2Python}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> Why does{" "}
        <code>search(&quot;ap&quot;)</code> return false for [&quot;apple&quot;,
        &quot;app&quot;] even though the path exists? Remove the end-of-word
        check from the iterative version — which other operation does it turn
        into?
      </div>
    </section>
  );
}
