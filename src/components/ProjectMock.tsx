import type { Project } from "@/lib/content";

/**
 * Illustrative, code-built interface mock-ups for projects that don't ship
 * with screenshots. Purely presentational; all values are labelled as examples.
 */
export default function ProjectMock({ project }: { project: Project }) {
  if (project.visual === "stroke") {
    return (
      <div
        className="mock-window"
        role="img"
        aria-label="Illustrative mock-up of the StrokeRisk Flask app: a patient health-input form beside a prediction result panel."
      >
        <div className="mock-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>strokerisk.app / predict</span>
        </div>
        <div className="mock-body">
          <div className="mock-grid">
            <div className="mock-panel">
              <p className="mock-kicker">Health inputs</p>
              <p className="mock-title">Patient profile</p>
              <div className="mock-fields">
                <div className="mock-field">
                  <small>Age</small>
                  <strong>67</strong>
                </div>
                <div className="mock-field">
                  <small>Gender</small>
                  <strong>Male</strong>
                </div>
                <div className="mock-field">
                  <small>Hypertension</small>
                  <strong>Yes</strong>
                </div>
                <div className="mock-field">
                  <small>Heart disease</small>
                  <strong>No</strong>
                </div>
                <div className="mock-field">
                  <small>Avg. glucose</small>
                  <strong>228.7 mg/dL</strong>
                </div>
                <div className="mock-field">
                  <small>BMI</small>
                  <strong>36.6</strong>
                </div>
                <div className="mock-field">
                  <small>Smoking status</small>
                  <strong>Formerly smoked</strong>
                </div>
                <div className="mock-field">
                  <small>Work · residence</small>
                  <strong>Private · Urban</strong>
                </div>
              </div>
            </div>

            <div className="mock-panel mock-result">
              <span className="mock-status">
                <i aria-hidden="true" />
                Decision Tree prediction
              </span>
              <div className="mock-score-row">
                <div className="mock-score">
                  At risk
                  <small>prediction</small>
                </div>
                <p className="mock-score-label">
                  Screens the case
                  <br />
                  from 11 health inputs
                </p>
              </div>
              <div className="mock-rows">
                <div className="mock-prob">
                  <span>Age</span>
                  <span className="bar">
                    <span style={{ width: "86%" }} />
                  </span>
                  <b>67</b>
                </div>
                <div className="mock-prob">
                  <span>Glucose</span>
                  <span className="bar">
                    <span style={{ width: "92%" }} />
                  </span>
                  <b>228.7</b>
                </div>
                <div className="mock-prob">
                  <span>BMI</span>
                  <span className="bar">
                    <span style={{ width: "74%" }} />
                  </span>
                  <b>36.6</b>
                </div>
              </div>
              <div className="mock-rec">
                <strong>Demo flow</strong>
                Sign up or log in → enter health details → see the model&apos;s prediction on a dedicated
                result page with an educational disclaimer.
              </div>
              <p className="mock-note">
                Illustrative interface mock-up with example values. Not a medical device and not a
                diagnosis.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.visual === "machpulse") {
    return (
      <div
        className="mock-window"
        role="img"
        aria-label="Illustrative mock-up of the MachPulse AI Flask dashboard: industrial sensor readings beside a machine health score and maintenance recommendation."
      >
        <div className="mock-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>machpulse.app / dashboard</span>
        </div>
        <div className="mock-body">
          <div className="mock-grid">
            <div className="mock-panel">
              <p className="mock-kicker">Live reading</p>
              <p className="mock-title">Industrial sensor inputs</p>
              <div className="mock-fields">
                <div className="mock-field">
                  <small>Air temperature</small>
                  <strong>302.4 K</strong>
                </div>
                <div className="mock-field">
                  <small>Process temperature</small>
                  <strong>309.8 K</strong>
                </div>
                <div className="mock-field">
                  <small>Rotational speed</small>
                  <strong>1320 rpm</strong>
                </div>
                <div className="mock-field">
                  <small>Torque</small>
                  <strong>48.6 Nm</strong>
                </div>
                <div className="mock-field">
                  <small>Tool wear</small>
                  <strong>214 min</strong>
                </div>
                <div className="mock-field">
                  <small>Machine type</small>
                  <strong>M · Medium</strong>
                </div>
              </div>
              <p className="mock-note" style={{ marginTop: 14 }}>
                Label-encode → standardise → ANN (32 · 16 · 8 · 1, sigmoid) → risk probability → health
                score and risk band.
              </p>
            </div>

            <div className="mock-panel mock-result">
              <span className="mock-status">
                <i aria-hidden="true" />
                Warning band
              </span>
              <div className="mock-score-row">
                <div className="mock-score">
                  64
                  <small>/ 100 health score</small>
                </div>
                <p className="mock-score-label">
                  Estimated failure risk
                  <br />
                  <b style={{ color: "#f3ead9", fontWeight: 600 }}>36%</b>
                </p>
              </div>
              <div className="mock-meter" aria-hidden="true">
                <span style={{ width: "64%" }} />
              </div>
              <div className="mock-rows">
                <div className="mock-prob">
                  <span>Healthy</span>
                  <span className="bar">
                    <span style={{ width: "30%", opacity: 0.45 }} />
                  </span>
                  <b>≤ 30</b>
                </div>
                <div className="mock-prob">
                  <span>Warning</span>
                  <span className="bar">
                    <span style={{ width: "64%" }} />
                  </span>
                  <b>≤ 70</b>
                </div>
                <div className="mock-prob">
                  <span>High risk</span>
                  <span className="bar">
                    <span style={{ width: "100%", opacity: 0.45 }} />
                  </span>
                  <b>&gt; 70</b>
                </div>
              </div>
              <div className="mock-rec">
                <strong>Recommendation</strong>
                Schedule a maintenance check within the next few shifts and keep an eye on tool wear
                and torque.
              </div>
              <p className="mock-note">
                Illustrative interface mock-up with example values. Risk percentages are estimates,
                not guarantees.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.visual === "neuroscan") {
    const classes = [
      { name: "Glioma", value: 2, width: "2%" },
      { name: "Meningioma", value: 3, width: "3%" },
      { name: "Pituitary", value: 93, width: "93%" },
      { name: "No Tumour", value: 2, width: "2%" },
    ];
    return (
      <div
        className="mock-window"
        role="img"
        aria-label="Illustrative mock-up of the NeuroScan AI dashboard: a brain MRI scan beside a four-class softmax probability readout."
      >
        <div className="mock-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>neuroscan.ai / predict</span>
        </div>
        <div className="mock-body">
          <div className="mock-grid">
            <div className="mock-panel">
              <p className="mock-kicker">Input</p>
              <p className="mock-title">Axial brain MRI · 224 × 224</p>
              <div className="mock-mri" style={{ marginTop: 14 }} aria-hidden="true">
                <span className="corner tl" />
                <span className="corner br" />
                <span className="scan" />
              </div>
            </div>
            <div className="mock-panel mock-result">
              <span className="mock-status">
                <i aria-hidden="true" />
                Softmax output
              </span>
              <div className="mock-rows" style={{ marginTop: 6 }}>
                {classes.map((c) => (
                  <div className="mock-prob" key={c.name}>
                    <span>{c.name}</span>
                    <span className="bar">
                      <span style={{ width: c.width }} />
                    </span>
                    <b>{c.value}%</b>
                  </div>
                ))}
              </div>
              <div className="mock-rec">
                <strong>Model</strong>
                Three convolution blocks (32 · 64 · 128 filters) → dense 128 → dropout 0.5 → four-way
                softmax.
              </div>
              <p className="mock-note">Illustrative interface mock-up; see the screenshot below.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
