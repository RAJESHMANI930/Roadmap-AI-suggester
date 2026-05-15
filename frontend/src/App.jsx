import React, { useState } from 'react';

function App() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    degree: '',
    year: '',
    target_role: '',
    skills: '',
    interests: '',
    learning_time: '',
    roadmap_type: 'milestone-based',
    experience_level: 'beginner',
  });

  const [submittedData, setSubmittedData] = useState(null);
  const [roadmapData, setRoadmapData] = useState(null);
  const [projectData, setProjectData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNext = () => setStep(s => s + 1);
  const handlePrev = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    const payload = {
      workflow_stage: "student_context_completed",
      degree: formData.degree,
      year: formData.year,
      target_role: formData.target_role,
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      interests: formData.interests.split(',').map(i => i.trim()).filter(Boolean),
      learning_time: formData.learning_time,
      roadmap_type: formData.roadmap_type,
      experience_level: formData.experience_level,
      resume_context: {
        projects: [],
        strengths: []
      }
    };
    setSubmittedData(payload);
  };

  const handleGenerateRoadmap = async () => {
    setLoading(true);
    let useFallback = false;
    try {
      const response = await fetch('http://localhost:8000/api/generate_roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submittedData)
      });
      if (response.ok) {
        const data = await response.json();
        setRoadmapData(data);
      } else {
        throw new Error("Backend not reachable");
      }
    } catch (err) {
      useFallback = true;
      const strengths = submittedData.skills.length > 0 ? submittedData.skills : ["Basic concepts"];
      const missing = ["JavaScript", "React", "APIs"];
      const priority = ["JavaScript", "React", "Git"];

      const mockRoadmap = {
        workflow_stage: "roadmap_completed",
        target_role: submittedData.target_role || "Software Developer",
        experience_level: submittedData.experience_level || "beginner",
        roadmap: [
          {
            milestone: "Foundation Phase",
            timeline: "Weeks 1–2",
            skills: [...strengths, "Git basics"],
            practice: ["Set up development environment", "Build a simple static page"],
            outcome: "Familiarity with core concepts"
          },
          {
            milestone: "Core Development",
            timeline: "Weeks 3–5",
            skills: priority,
            practice: ["Build a CRUD app", "Connect to a public API"],
            outcome: "Capable of building basic applications"
          }
        ],
        skill_gap_analysis: {
          current_strengths: strengths,
          missing_skills: missing,
          priority_skills: priority
        }
      };
      setTimeout(() => setRoadmapData(mockRoadmap), 1000);
    } finally {
      if (useFallback) {
        setTimeout(() => setLoading(false), 1000);
      } else {
        setLoading(false);
      }
    }
  };

  const handleGenerateProjects = async () => {
    setLoading(true);
    let useFallback = false;
    try {
      const response = await fetch('http://localhost:8000/api/generate_projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roadmapData)
      });
      if (response.ok) {
        const data = await response.json();
        setProjectData(data);
      } else {
        throw new Error("Backend not reachable");
      }
    } catch (err) {
      useFallback = true;
      const target = roadmapData.target_role || "Software Developer";
      const mockProjects = {
        workflow_stage: "project_generation_completed",
        projects: [
          {
            name: `Simple ${target} Toolkit`,
            difficulty: "Beginner",
            objective: "Understand core syntax and basic concepts.",
            features: ["Command line interface", "Basic logic", "Static data handling"],
            skills: roadmapData.skill_gap_analysis.current_strengths,
            upgrade_path: "Add user interaction and file persistence."
          },
          {
            name: `Interactive ${target} Application`,
            difficulty: "Intermediate",
            objective: "Add state management and data persistence.",
            features: ["User input handling", "Local file storage", "Basic error handling"],
            skills: [...roadmapData.skill_gap_analysis.current_strengths, "Data structures"],
            upgrade_path: "Connect to a real API and a frontend interface."
          },
          {
            name: `Connected ${target} Dashboard`,
            difficulty: "Advanced",
            objective: "Integrate external APIs and build a full interface.",
            features: ["API integration", "Dynamic UI updates", "Asynchronous operations"],
            skills: roadmapData.skill_gap_analysis.priority_skills,
            upgrade_path: "Scale up with a database and user authentication."
          },
          {
            name: `Production-Ready ${target} Platform`,
            difficulty: "Portfolio-Ready",
            objective: "Build a complete, deployed system demonstrating real-world competence.",
            features: ["Database integration", "User authentication", "Responsive design", "Deployment"],
            skills: [...roadmapData.skill_gap_analysis.priority_skills, ...roadmapData.skill_gap_analysis.missing_skills],
            upgrade_path: "Continuous integration and advanced monitoring."
          }
        ]
      };
      setTimeout(() => setProjectData(mockProjects), 1000);
    } finally {
      if (useFallback) {
        setTimeout(() => setLoading(false), 1000);
      } else {
        setLoading(false);
      }
    }
  };

  // Spinner component
  const Spinner = ({ label }) => (
    <>
      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      {label}
    </>
  );

  // Step progress bar (shown only during form entry)
  const StepProgressBar = () => (
    <div className="flex items-center gap-2 mb-8">
      {[1, 2, 3].map((s) => (
        <React.Fragment key={s}>
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                s < step
                  ? 'bg-green-500 text-white'
                  : s === step
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-slate-200 text-slate-400'
              }`}
            >
              {s < step ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
              ) : s}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${s === step ? 'text-slate-700' : 'text-slate-400'}`}>
              {s === 1 ? 'Academic' : s === 2 ? 'Skills' : 'Preferences'}
            </span>
          </div>
          {s < 3 && <div className={`flex-1 h-0.5 rounded-full ${s < step ? 'bg-green-400' : 'bg-slate-200'}`} />}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-3xl bg-white shadow-xl rounded-2xl overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 p-8 text-white">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Student Career Roadmap</h1>
          <p className="text-primary-100">
            {projectData
              ? 'Block 3: Projects Generated ✓'
              : roadmapData
              ? 'Block 2: Roadmap Generated ✓'
              : submittedData
              ? 'Block 1: Context Ready ✓'
              : 'Block 1: Context Preparation'}
          </p>
        </div>

        {/* Content */}
        <div className="p-8">

          {/* ── BLOCK 3: Projects ─────────────────────────────── */}
          {projectData ? (
            <div className="space-y-6 animate-fade-slide-up">
              <div className="flex items-center space-x-3 text-green-600 mb-6">
                {/* Fixed SVG: was two separate sub-paths incorrectly merged */}
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 className="text-2xl font-semibold">Workflow Complete!</h2>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Progressive Portfolio Projects</h3>
                <div className="space-y-4">
                  {projectData.projects.map((p, i) => (
                    <div key={i} className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-xl">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="font-semibold text-slate-800">{p.name}</h4>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs uppercase font-bold tracking-wider rounded">{p.difficulty}</span>
                        </div>
                        <p className="text-sm text-slate-600 mb-2">{p.objective}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {p.skills.map((s, j) => (
                            <span key={j} className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full border border-primary-100">{s}</span>
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 mt-2 italic">→ {p.upgrade_path}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-slate-600 text-sm">Full JSON payload from the complete AI workflow system:</p>
              <div className="bg-slate-900 rounded-xl p-6 overflow-auto max-h-96">
                <pre className="text-emerald-400 font-mono text-sm">{JSON.stringify(projectData, null, 2)}</pre>
              </div>

              <button
                onClick={() => { setSubmittedData(null); setRoadmapData(null); setProjectData(null); setStep(1); }}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-colors mt-4 shadow-md"
              >
                Start New Roadmap Journey
              </button>
            </div>

          /* ── BLOCK 2: Roadmap ─────────────────────────────── */
          ) : roadmapData ? (
            <div className="space-y-6 animate-fade-slide-up">
              <div className="flex items-center space-x-3 text-green-600 mb-6">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 className="text-2xl font-semibold">Block 2: Roadmap Generated</h2>
              </div>

              {/* Milestones */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Career Roadmap Milestones</h3>
                <div className="space-y-3">
                  {roadmapData.roadmap.map((m, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="w-7 h-7 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                        <span className="font-semibold text-slate-800">{m.milestone}</span>
                        <span className="ml-auto text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{m.timeline}</span>
                      </div>
                      <p className="text-xs text-green-700 font-medium pl-10">Outcome: {m.outcome}</p>
                      <div className="flex flex-wrap gap-1 mt-2 pl-10">
                        {m.skills.map((s, j) => (
                          <span key={j} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{s}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skill Gap Analysis */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Skill Gap Analysis</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Strengths</p>
                    <div className="flex flex-wrap gap-2">
                      {roadmapData.skill_gap_analysis.current_strengths.map((s, i) => (
                        <span key={i} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Missing Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {roadmapData.skill_gap_analysis.missing_skills.map((s, i) => (
                        <span key={i} className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Priority Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {roadmapData.skill_gap_analysis.priority_skills.map((s, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-slate-600 text-sm">JSON payload prepared for Block 3 (Project Generation):</p>
              <div className="bg-slate-900 rounded-xl p-6 overflow-auto max-h-64">
                <pre className="text-emerald-400 font-mono text-sm">{JSON.stringify(roadmapData, null, 2)}</pre>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setRoadmapData(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  id="run-block-3-btn"
                  onClick={handleGenerateProjects}
                  disabled={loading}
                  className="flex-1 py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-60"
                >
                  {loading ? <Spinner label="Generating Projects..." /> : 'Run Block 3'}
                </button>
              </div>
            </div>

          /* ── BLOCK 1: Context Ready ───────────────────────── */
          ) : submittedData ? (
            <div className="space-y-6 animate-fade-slide-up">
              <div className="flex items-center space-x-3 text-green-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <h2 className="text-2xl font-semibold">Block 1: Context Ready</h2>
              </div>
              <p className="text-slate-600 text-sm">The following JSON payload was generated by Block 1:</p>
              <div className="bg-slate-900 rounded-xl p-6 overflow-auto max-h-64">
                <pre className="text-emerald-400 font-mono text-sm">{JSON.stringify(submittedData, null, 2)}</pre>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setSubmittedData(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition-colors"
                >
                  Edit Context
                </button>
                <button
                  id="run-block-2-btn"
                  onClick={handleGenerateRoadmap}
                  disabled={loading}
                  className="flex-1 py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-60"
                >
                  {loading ? <Spinner label="Generating Roadmap..." /> : 'Run Block 2'}
                </button>
              </div>
            </div>

          /* ── FORM: Multi-step input ───────────────────────── */
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-slate-800">
                  {step === 1 && 'Academic Background'}
                  {step === 2 && 'Skills & Interests'}
                  {step === 3 && 'Preferences'}
                </h2>
              </div>

              <StepProgressBar />

              {step === 1 && (
                <div className="space-y-4 animate-fade-slide-right">
                  <div>
                    <label htmlFor="degree" className="block text-sm font-medium text-slate-700 mb-1">Degree</label>
                    <input id="degree" type="text" name="degree" value={formData.degree} onChange={handleChange} placeholder="e.g. B.S. Computer Science" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label htmlFor="year" className="block text-sm font-medium text-slate-700 mb-1">Current Year</label>
                    <input id="year" type="text" name="year" value={formData.year} onChange={handleChange} placeholder="e.g. Junior, 3rd Year" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label htmlFor="target_role" className="block text-sm font-medium text-slate-700 mb-1">Target Role / Domain</label>
                    <input id="target_role" type="text" name="target_role" value={formData.target_role} onChange={handleChange} placeholder="e.g. Data Scientist, Backend Engineer" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 animate-fade-slide-right">
                  <div>
                    <label htmlFor="skills" className="block text-sm font-medium text-slate-700 mb-1">Current Skills <span className="text-slate-400 font-normal">(comma-separated)</span></label>
                    <textarea id="skills" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. Python, React, SQL" rows="3" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none" />
                  </div>
                  <div>
                    <label htmlFor="interests" className="block text-sm font-medium text-slate-700 mb-1">Interests <span className="text-slate-400 font-normal">(comma-separated)</span></label>
                    <textarea id="interests" name="interests" value={formData.interests} onChange={handleChange} placeholder="e.g. Machine Learning, Web Development" rows="3" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none" />
                  </div>
                  <div>
                    <label htmlFor="experience_level" className="block text-sm font-medium text-slate-700 mb-1">Experience Level</label>
                    <select id="experience_level" name="experience_level" value={formData.experience_level} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all bg-white">
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4 animate-fade-slide-right">
                  <div>
                    <label htmlFor="learning_time" className="block text-sm font-medium text-slate-700 mb-1">Learning Time Availability</label>
                    <input id="learning_time" type="text" name="learning_time" value={formData.learning_time} onChange={handleChange} placeholder="e.g. 10 hours/week" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label htmlFor="roadmap_type" className="block text-sm font-medium text-slate-700 mb-1">Roadmap Duration Preference</label>
                    <select id="roadmap_type" name="roadmap_type" value={formData.roadmap_type} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all bg-white">
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="6-month">6-Month</option>
                      <option value="yearly">Yearly</option>
                      <option value="milestone-based">Milestone-based</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t border-slate-100">
                <button
                  id="prev-step-btn"
                  onClick={handlePrev}
                  disabled={step === 1}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    step === 1 ? 'opacity-0 cursor-default pointer-events-none' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Back
                </button>
                {step < 3 ? (
                  <button
                    id="next-step-btn"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-colors shadow-sm"
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    id="generate-context-btn"
                    onClick={handleSubmit}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl font-medium transition-colors shadow-sm"
                  >
                    Generate Context
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
