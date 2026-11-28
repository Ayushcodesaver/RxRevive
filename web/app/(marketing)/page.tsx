import Image from "next/image";
import Link from "next/link";
import { MatchList } from "@/components/analysis/match-list";

/** Home: Poster hero, the analyzer showcase, the score explained, the match
 * list, what it works with, and the ink band close (Split Studio shape). */

export default function HomePage() {
  return (
    <>
      {/* ============ HERO · Poster ============ */}
      <section className="hero">
        <div className="hero-slot">
          <Image
            src="/images/fountain-pen-writing-literacy-1920.jpg"
            alt="A pen writing on paper, close up"
            fill priority sizes="100vw"
            style={{ objectPosition: "62% 45%" }}
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="container hero-content">
          <div className="hero-grid">
            <div className="hero-copy">
              <h1>One resume, one posting, one honest score.</h1>
              <p className="hero-lead">TF-IDF matching that shows the weight behind every number.</p>
              <div className="hero-actions-row">
                <Link className="btn paper" href="/resume-analysis">Analyze My Resume</Link>
                <Link className="btn quiet" href="/how-it-works">See how it works</Link>
              </div>
            </div>
            <aside className="hero-card" aria-label="Sample skill match from a stored run">
              <div className="hero-card-head">
                <strong>The match list</strong>
                <span>from a stored run</span>
              </div>
              <MatchList
                compact
                items={[
                  { skill: "Natural language processing", present: true },
                  { skill: "Machine learning", present: true },
                  { skill: "Python", present: true },
                  { skill: "TensorFlow", present: true },
                  { skill: "PyTorch", present: false },
                  { skill: "Teamwork", present: false },
                ]}
              />
              <p className="hero-card-foot">From one stored run: a 43% match, 10 skills in, 4 out.</p>
            </aside>
          </div>
        </div>
      </section>

      {/* ============ THE ANALYZER · Showcase ============ */}
      <section className="section">
        <div className="container showcase">
          <div className="section-head">
            <h2>The analyzer</h2>
            <p>
              Upload a resume, paste the posting, get the score. The panel below is the running app,
              and the full wiring is on the <Link className="inline-link" href="/architecture">architecture page</Link>.
            </p>
          </div>
          <figure className="showcase-frame" style={{ margin: 0 }}>
            <Image
              src="/images/screens/panel-analyzer.png"
              alt="The analyzer panel: resume drop zone and job description fields"
              width={2624} height={1224} loading="lazy"
            />
          </figure>
          <div className="showcase-pair">
            <figure style={{ margin: 0 }}>
              <div className="showcase-frame" style={{ aspectRatio: "2624 / 706", overflow: "hidden" }}>
                <Image
                  src="/images/screens/panel-traditional.png"
                  alt="The score breakdown: lexical similarity, skill coverage, processing time"
                  width={2624} height={706} loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                />
              </div>
              <figcaption className="caption">The score breakdown: every component, every weight, in the open.</figcaption>
            </figure>
            <figure style={{ margin: 0 }}>
              <div className="showcase-frame" style={{ aspectRatio: "2624 / 1607", overflow: "hidden" }}>
                <Image
                  src="/images/screens/panel-matchlist.png"
                  alt="The stored match list: matched skills by category and the missing ones"
                  width={2624} height={1607} loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                />
              </div>
              <figcaption className="caption">The match list: what is in, what is out, category by category.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ============ THE SCORE, EXPLAINED ============ */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>The score, explained</h2>
            <p>From a real stored run of the sample resume: nothing hidden, nothing invented.</p>
          </div>
          <div className="split-row">
            <div className="split-copy">
              <span className="engine-figure">43%</span>
              <p><span className="tag-out">Partial Fit</span></p>
              <p>
                TF-IDF matches words, not meaning. This resume says “built NLP models”; the posting asks
                for “natural language processing” — the taxonomy catches that one, and every other term
                it missed shows up in the match list below.
              </p>
              <Link className="inline-link" href="/traditional-nlp">How the TF-IDF engine works</Link>
            </div>
            <div className="well" style={{ padding: "var(--space-xl)" }}>
              <dl className="breakdown">
                <div className="breakdown-row"><dt>Lexical similarity (TF-IDF cosine)</dt><dd>23.5%</dd></div>
                <div className="breakdown-row"><dt>Skill coverage</dt><dd>71.4%</dd></div>
                <div className="breakdown-row"><dt>Final score = 0.6 × 23.5 + 0.4 × 71.4</dt><dd>43%</dd></div>
                <div className="breakdown-row"><dt>Processing time</dt><dd>0.006s</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ============ WHAT THE ENGINE FOUND · the match list ============ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>What the engine found</h2>
            <p>From the stored run: ten skills in, four out.</p>
          </div>
          <MatchList
            items={[
              { skill: "Natural language processing", present: true },
              { skill: "Machine learning", present: true },
              { skill: "scikit-learn", present: true },
              { skill: "pandas", present: true },
              { skill: "Docker", present: true },
              { skill: "AWS", present: true },
              { skill: "PyTorch", present: false },
              { skill: "Classification", present: false },
              { skill: "Communication", present: false },
              { skill: "Teamwork", present: false },
            ]}
          />
          <p className="caption">A taxonomy of 151 skills across 8 categories drives coverage, matched on word boundaries.</p>
        </div>
      </section>

      {/* ============ WHAT IT WORKS WITH · Rows ============ */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>What it works with</h2>
            <p>One pipeline, no hidden steps.</p>
          </div>
          <ul className="needs-list">
            <li><strong>Formats</strong><span>PDF, DOCX or TXT, parsed in memory, never written to disk.</span></li>
            <li><strong>Engine</strong><span>TF-IDF vectors and cosine similarity, deterministic and explainable.</span></li>
            <li><strong>Skills</strong><span>151 skills in 8 categories, matched on word boundaries.</span></li>
            <li><strong>Score</strong><span>0.6 × similarity + 0.4 × skill coverage, the same formula every run.</span></li>
            <li><strong>Report</strong><span>A ReportLab PDF, kept in your history.</span></li>
            <li><strong>Account</strong><span>Optional: guests work in their session, an account keeps history.</span></li>
          </ul>
        </div>
      </section>

      {/* ============ PASTE IT IN · Split ============ */}
      <section className="section">
        <div className="container split-rows">
          <div className="split-row mirror">
            <div className="split-copy">
              <h2>Paste it in, take the report out.</h2>
              <p>Every run is stored with its scores, this match list, and a one-click PDF.</p>
              <div className="hero-actions">
                <Link className="btn" href="/reports">Open the report history</Link>
              </div>
            </div>
            <figure className="showcase-frame" style={{ margin: 0, aspectRatio: "2624 / 1607", overflow: "hidden", position: "relative" }}>
              <Image
                src="/images/screens/panel-matchlist.png"
                alt="The stored match list: matched skills by category and the missing ones"
                fill loading="lazy"
                style={{ objectFit: "cover", objectPosition: "top" }}
              />
            </figure>
          </div>
        </div>
      </section>

      {/* ============ CLOSE · Band ============ */}
      <section className="band-close">
        <div className="container">
          <div>
            <h2>Run your own analysis.</h2>
            <p>A score you can argue with.</p>
            <div className="hero-actions">
              <Link className="btn paper" href="/resume-analysis">Analyze My Resume</Link>
              <Link className="btn quiet" href="/how-it-works">Read the ten-step pipeline</Link>
            </div>
          </div>
          <dl className="engine-facts">
            <div><dt>Input</dt><dd>One resume, one job description</dd></div>
            <div><dt>Path</dt><dd>One pipeline, every weight shown</dd></div>
            <div><dt>Output</dt><dd>One score, a match list, a PDF</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}
