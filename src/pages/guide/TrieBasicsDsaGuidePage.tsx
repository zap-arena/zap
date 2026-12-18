import Q1ImplementTrie from "../../components/guide/trie/Q1ImplementTrie";
import Q2SearchWord from "../../components/guide/trie/Q2SearchWord";
import Q3PrefixExists from "../../components/guide/trie/Q3PrefixExists";
import Q4CountPrefix from "../../components/guide/trie/Q4CountPrefix";
import Q5DeleteWord from "../../components/guide/trie/Q5DeleteWord";
import Q6LongestCommonPrefix from "../../components/guide/trie/Q6LongestCommonPrefix";
import Q7WordsWithPrefix from "../../components/guide/trie/Q7WordsWithPrefix";
import Q8Autocomplete from "../../components/guide/trie/Q8Autocomplete";
import Q9WordDictionary from "../../components/guide/trie/Q9WordDictionary";
import Q10ReplaceWords from "../../components/guide/trie/Q10ReplaceWords";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

export default function TrieBasicsDsaGuidePage() {
  useGuideLogic();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <a
            className="side-link side-link-overview"
            href="/curriculum/dsa/tries"
          >
            ← Course index
          </a>
          <div className="sidebar-head">
            <span className="sidebar-eyebrow">Interactive Course</span>
            <div className="sidebar-title">Tries - Basics</div>
            <p className="sidebar-meta">10 problems · 2 levels</p>
          </div>
          <div className="side-group">
            <div className="side-group-label">
              <span className="side-level">Level 1</span>
              <span className="side-level-name">Basic Implementation</span>
            </div>
            <a className="side-link" href="#q1">
              01 · Implement Trie
            </a>
            <a className="side-link" href="#q2">
              02 · Search a Word
            </a>
            <a className="side-link" href="#q3">
              03 · Check Whether a Prefix Exists
            </a>
            <a className="side-link" href="#q4">
              04 · Count Words with a Prefix
            </a>
            <a className="side-link" href="#q5">
              05 · Delete a Word
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">
              <span className="side-level">Level 2</span>
              <span className="side-level-name">String Trie Applications</span>
            </div>
            <a className="side-link" href="#q6">
              06 · Longest Common Prefix
            </a>
            <a className="side-link" href="#q7">
              07 · Print All Words with a Given Prefix
            </a>
            <a className="side-link" href="#q8">
              08 · Implement Autocomplete
            </a>
            <a className="side-link" href="#q9">
              09 · Word Dictionary with Wildcard Support
            </a>
            <a className="side-link" href="#q10">
              10 · Replace Words Using Trie
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <a className="guide-crumb" href="/curriculum/dsa/tries">
                ← Course index
              </a>
              <span className="mark">Tries - Basics</span>
              <span className="sub">LeetCode practice · Java &amp; Python</span>
            </div>
            <div className="top-actions">
              <span className="study-pill">
                <span className="study-pill-dot" aria-hidden="true" />
                Interactive guide
              </span>
              <div
                className="lang-switch"
                id="langSwitch"
                role="group"
                aria-label="Code language"
              >
                <button
                  type="button"
                  data-lang="both"
                  className="active"
                  aria-pressed="true"
                >
                  Both
                </button>
                <button type="button" data-lang="java" aria-pressed="false">
                  Java
                </button>
                <button type="button" data-lang="py" aria-pressed="false">
                  Python
                </button>
              </div>
            </div>
          </div>

          <div className="question-nav">
            <button type="button" id="prevQuestionBtn">
              ← Previous
            </button>
            <div className="question-nav-progress-wrap">
              <span className="question-nav-progress" id="questionProgress" />
              <div className="question-nav-track" aria-hidden="true">
                <span id="questionProgressFill" />
              </div>
            </div>
            <button type="button" id="nextQuestionBtn">
              Next →
            </button>
          </div>

          <div className="content">
            {/* ---------------------------------------------- Q1: Implement Trie */}
            <Q1ImplementTrie />
            <Q2SearchWord />
            <Q3PrefixExists />
            <Q4CountPrefix />
            <Q5DeleteWord />
            <Q6LongestCommonPrefix />
            <Q7WordsWithPrefix />
            <Q8Autocomplete />
            <Q9WordDictionary />
            <Q10ReplaceWords />
          </div>
        </div>
      </div>
    </div>
  );
}
