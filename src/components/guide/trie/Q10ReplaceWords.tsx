import CodeColumn from "../CodeColumn";
import QuickLangSwitch from "../QuickLangSwitch";
import TrieVisualizer from "../TrieVisualizer";
import { replaceWordsApproaches } from "../trieVisualizations";

import { q10Approach1Java, q10Approach1Python, q10Approach2Java, q10Approach2Python } from "./data";

export default function Q10ReplaceWords() {
  return (
    <section className="question" id="q10">
      <div className="q-head">
        <span className="q-index">10</span>
        <h2>Replace Words Using Trie</h2>
        <span className="level-badge medium">Medium</span>
        <QuickLangSwitch />
      </div>
      <p className="prompt">
        <b>Replace Words Using Trie.</b> You are given a dictionary of root
        words and a sentence made of space-separated words. Replace every word
        in the sentence with the shortest root in the dictionary that is a
        prefix of it. If no root matches, keep the word.
      </p>
      <p className="prompt">
        <b>Core logic:</b> insert all dictionary roots into a trie. For each
        sentence word, follow characters through the trie and stop as soon as
        you reach a node marked as a word end — that first end is the shortest
        matching root. If the path breaks first, keep the original word. The
        alternative stores roots in a hash set and tests prefixes from length 1
        upward.
      </p>
      <div className="example">
        Input: dictionary = [&quot;cat&quot;, &quot;bat&quot;, &quot;rat&quot;],
        sentence = &quot;the cattle was rattled&quot; → Output: &quot;the cat
        was rat&quot;
      </div>

      <TrieVisualizer
        title="Replace Words Using Trie"
        approaches={replaceWordsApproaches}
        defaultInput={["cat", "bat", "rat"]}
        inputLabel="Dictionary roots"
        defaultQuery="the cattle was rattled by the battery"
        queryLabel="Sentence"
      />

      <div className="approach-block" id="q10-trie">
        <div className="approach-title">
          <span className="approach-badge">Approach 1</span>
          <span className="approach-name">Trie · Shortest Root Walk</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(total dictionary characters + sentence characters)</b> ·
          Space: <b>O(total dictionary characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q10Approach1Java}
          />
          <CodeColumn
            lang="py"
            code={q10Approach1Python}
          />
        </div>
      </div>

      <div className="approach-block" id="q10-set">
        <div className="approach-title">
          <span className="approach-badge">Approach 2</span>
          <span className="approach-name">Hash Set · Test Prefixes</span>
          <QuickLangSwitch compact />
        </div>
        <div className="complexity">
          Time: <b>O(total dictionary characters + Σ word length²)</b> because
          each prefix slice builds a string · Space:{" "}
          <b>O(total dictionary characters)</b>
        </div>
        <div className="lang-wrapper code-split">
          <CodeColumn
            lang="java"
            code={q10Approach2Java}
          />
          <CodeColumn
            lang="py"
            code={q10Approach2Python}
          />
        </div>
      </div>

      <div className="twist">
        <strong>One step further:</strong> Why does the trie approach return
        immediately on the first word-end node instead of checking longer
        prefixes? What would change if the problem asked for the{" "}
        <em>longest</em> root prefix instead?
      </div>
    </section>
  );
}
