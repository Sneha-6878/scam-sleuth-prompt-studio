import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Copy,
  FileText,
  History,
  LayoutDashboard,
  Lightbulb,
  LockKeyhole,
  Menu,
  RotateCcw,
  ScanSearch,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TriangleAlert,
  WandSparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  analyzeScam,
  calculateQuizScore,
  evaluatePrompt,
  generateLabPrompt,
  optimizePrompt,
  redactSensitiveContent,
  type LabPromptInput,
  type PromptEvaluation,
  type PromptTechnique,
  type RiskLevel,
  type ScamAnalysis,
} from "@/lib/scamlens";

type ViewKey = "dashboard" | "analyzer" | "lab" | "optimizer" | "evaluator" | "learn" | "history";
type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;
type StoredScan = ScamAnalysis & {
  id: string;
  createdAt: string;
  message: string;
  sender: string;
};
type SavedPrompt = { id: string; title: string; prompt: string; createdAt: string };
type AppData = { history: StoredScan[]; promptCount: number; savedPrompts: SavedPrompt[] };
type NavItem = { key: ViewKey; label: string; icon: IconComponent };

const STORAGE_KEY = "scamlens-local-v1";
const emptyData: AppData = { history: [], promptCount: 0, savedPrompts: [] };

const navigation: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "analyzer", label: "Scam Analyzer", icon: ScanSearch },
  { key: "lab", label: "Prompt Engineering Lab", icon: Sparkles },
  { key: "optimizer", label: "Prompt Optimizer", icon: WandSparkles },
  { key: "evaluator", label: "Prompt Evaluator", icon: ClipboardCheck },
  { key: "learn", label: "Learning Hub", icon: BookOpen },
  { key: "history", label: "Scan History", icon: History },
];

const sampleMessages = [
  {
    label: "Fake bank KYC",
    message: "URGENT: Your account will be suspended today. Complete KYC now and share your OTP at https://secure-bank-verify.example",
    sender: "Example Bank Alerts",
    url: "",
  },
  {
    label: "Lottery prize",
    message: "Congratulations! You won a prize in our lucky draw. Pay a processing fee to claim your reward.",
    sender: "Prize Desk",
    url: "",
  },
  {
    label: "Job offer",
    message: "Work from home and earn a guaranteed income. Pay a registration fee today and send your bank details to secure the role.",
    sender: "Hiring Team",
    url: "",
  },
  {
    label: "Parcel payment",
    message: "Your parcel is on hold. Pay a delivery fee now to avoid return: https://tinyurl.com/sample-parcel",
    sender: "Parcel Support",
    url: "",
  },
  {
    label: "Appointment reminder",
    message: "Reminder: your clinic appointment is tomorrow at 10:30. Call reception if you need to reschedule.",
    sender: "City Clinic",
    url: "",
  },
];

const techniques: Array<{ key: PromptTechnique; label: string; description: string }> = [
  { key: "zero-shot", label: "Zero-shot", description: "Give a direct task with clear expectations, without sample answers." },
  { key: "few-shot", label: "Few-shot", description: "Show two input-and-output examples so the pattern is visible before the task." },
  { key: "role-based", label: "Role-based", description: "Set a useful professional perspective before describing the task." },
  { key: "context-based", label: "Context-based", description: "Add background and audience so the response fits its setting." },
  { key: "structured", label: "Structured output", description: "Specify the output shape and the rules it must follow." },
];

const lessons = [
  {
    title: "Introduction to Prompt Engineering",
    topic: "The craft of clear instructions",
    explanation: "Prompt engineering is the practice of writing, testing, and refining instructions so a model can respond more usefully. Clear intent and relevant context matter more than clever wording.",
    weak: "Tell me about online safety.",
    improved: "Explain three ways a college student can verify an unexpected account alert. Use plain language and one practical example for each.",
    application: "Turn a broad question into a focused request before using a writing or study assistant.",
  },
  {
    title: "Zero-shot prompting",
    topic: "One task, no examples",
    explanation: "A zero-shot prompt asks for a task directly without showing examples. It works best when the goal, audience, and expected result are already easy to understand.",
    weak: "Check this message.",
    improved: "Identify possible scam warning signs in this message. List each signal and one safe next step. Do not open any links.",
    application: "Quickly classify or summarize familiar, well-defined material.",
  },
  {
    title: "One-shot and few-shot prompting",
    topic: "Teach the pattern by example",
    explanation: "One-shot prompting provides one example; few-shot prompting provides several. Examples demonstrate the desired pattern, tone, or label before a new case is given.",
    weak: "Label this message as safe or risky.",
    improved: "Example: 'Share your OTP now' → Risky: asks for a secret code. Example: 'Your appointment is at 10' → Routine: gives a reminder. Now classify the message and explain why.",
    application: "Keep a repeated set of labels or formatting consistent across similar items.",
  },
  {
    title: "Role prompting",
    topic: "Choose a useful perspective",
    explanation: "A role tells the model which perspective to use. It guides emphasis and vocabulary, but it does not make the response authoritative or guarantee correctness.",
    weak: "Explain the alert.",
    improved: "Act as a patient cybersecurity educator. Explain why this alert may be suspicious to a first-year student, then suggest a safe verification step.",
    application: "Adapt an explanation for a student, researcher, editor, or other audience.",
  },
  {
    title: "Context prompting",
    topic: "Supply the details that matter",
    explanation: "Relevant background helps a model distinguish what matters in a task. Include the audience, setting, and limits; avoid sharing private information unnecessarily.",
    weak: "Write a safety notice.",
    improved: "For a college orientation email, write a 90-word notice about suspicious parcel texts. Use a calm tone and direct students to the official campus help desk.",
    application: "Draft content that fits a particular class, workplace, or community.",
  },
  {
    title: "Chain-of-thought concepts",
    topic: "Ask for useful reasoning summaries",
    explanation: "Breaking a task into steps can improve organization. For sensitive or uncertain topics, ask for a brief rationale and verifiable evidence rather than private hidden reasoning.",
    weak: "Think hard and tell me everything you thought.",
    improved: "Review the message in three steps: identify its main claim, note observable warning signs, then give a safe verification action. Summarize the reasons briefly.",
    application: "Structure multi-part analysis without requesting private internal reasoning.",
  },
  {
    title: "Structured output prompting",
    topic: "Make answers easier to scan",
    explanation: "A requested format—such as a table, JSON object, or numbered list—makes repeated answers easier to compare. Define fields or headings when consistency matters.",
    weak: "Give me the results neatly.",
    improved: "Return valid JSON with keys 'signal', 'evidence', and 'safe_action'. Use a string for each value and do not add commentary outside the JSON.",
    application: "Create comparable checklists or organized notes for a project.",
  },
  {
    title: "Prompt optimization",
    topic: "Improve the instruction, not the hype",
    explanation: "Optimization makes the task, context, constraints, and output more explicit. A longer prompt is not automatically better; each added detail should serve the goal.",
    weak: "Make this better and detailed.",
    improved: "Rewrite the notice for new students. Keep it under 100 words, retain the two verified dates, use a calm tone, and end with one clear action.",
    application: "Refine an early draft after identifying what a useful answer is missing.",
  },
  {
    title: "Prompt evaluation",
    topic: "Check the ingredients",
    explanation: "A simple rubric can reveal whether a prompt states its task, context, specificity, constraints, response format, and useful role. Scores are educational signals, not model guarantees.",
    weak: "Write something about scams.",
    improved: "Act as a cybersecurity educator. Explain two common parcel-text warning signs to new students, avoid jargon, and return a numbered list with one safe action for each.",
    application: "Review a prompt before using it in a classroom demonstration or workflow.",
  },
  {
    title: "Common prompting mistakes",
    topic: "Avoid ambiguity and oversharing",
    explanation: "Vague tasks, missing audiences, conflicting instructions, and unnecessary sensitive details make prompts harder to use safely. Ask for the smallest helpful information set.",
    weak: "Use my login and check whether this bank message is real.",
    improved: "Without using or requesting credentials, list the warning signs in this redacted bank message and explain how to verify it through an official channel.",
    application: "Review requests for privacy risks before pasting content into any tool.",
  },
];

const quizQuestions = [
  {
    question: "What makes a zero-shot prompt different?",
    choices: ["It includes no instructions", "It asks for a task without examples", "It always returns JSON"],
    correct: 1,
  },
  {
    question: "What is the main purpose of adding context?",
    choices: ["To make the prompt longer", "To provide relevant background and audience", "To guarantee a correct answer"],
    correct: 1,
  },
  {
    question: "What should a safer scam-analysis prompt ask for?",
    choices: ["The user's OTP", "A brief rationale and safe verification step", "Automatic link opening"],
    correct: 1,
  },
  {
    question: "What does an output format instruction do?",
    choices: ["Defines the response structure", "Checks facts automatically", "Removes the need for context"],
    correct: 0,
  },
];

function readStoredData(): AppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return emptyData;
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return emptyData;
    const data = parsed as Partial<AppData>;
    return {
      history: Array.isArray(data.history) ? data.history : [],
      promptCount: typeof data.promptCount === "number" ? data.promptCount : 0,
      savedPrompts: Array.isArray(data.savedPrompts) ? data.savedPrompts : [],
    };
  } catch {
    return emptyData;
  }
}

function copyText(value: string) {
  if (!navigator.clipboard) {
    toast.error("Clipboard access is unavailable in this browser.");
    return;
  }
  void navigator.clipboard.writeText(value).then(
    () => toast.success("Copied to clipboard."),
    () => toast.error("Could not copy this text. Check clipboard permissions."),
  );
}

function riskClass(level: RiskLevel) {
  return `risk-${level.toLowerCase()}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function ScamlensApp() {
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<AppData>(emptyData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setData(readStoredData());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      toast.error("Browser storage is full. Some recent changes may not be saved.");
    }
  }, [data, hydrated]);

  const selectView = (view: ViewKey) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };
  const addScan = (scan: StoredScan) => setData((current) => ({ ...current, history: [scan, ...current.history] }));
  const countPrompt = () => setData((current) => ({ ...current, promptCount: current.promptCount + 1 }));
  const title = navigation.find((item) => item.key === activeView)?.label ?? "Dashboard";
  const highRiskScans = data.history.filter((scan) => scan.level === "High" || scan.level === "Critical").length;

  return (
    <div className="scamlens-shell">
      <aside className={`app-sidebar ${mobileMenuOpen ? "is-open" : ""}`} aria-label="Main navigation">
        <div className="brand-lockup">
          <div className="brand-symbol"><ShieldCheck aria-hidden="true" /></div>
          <div className="brand-type"><span>SCAM<span className="brand-lime">LENS</span></span><small>THINK BEFORE YOU CLICK</small></div>
          <Button className="mobile-close" variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}><X /></Button>
        </div>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.key}
                type="button"
                variant="ghost"
                aria-current={activeView === item.key ? "page" : undefined}
                className={`nav-item ${activeView === item.key ? "is-active" : ""}`}
                onClick={() => selectView(item.key)}
              >
                <Icon aria-hidden="true" /><span>{item.label}</span>
                {item.key === "history" && data.history.length > 0 && <span className="nav-count">{data.history.length}</span>}
              </Button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><LockKeyhole aria-hidden="true" /><div><strong>Private by design</strong><span>Your scans stay in this browser.</span></div></div>
          <div className="sidebar-version"><span className="status-dot" /> LOCAL MODE <span>·</span> v1.0</div>
        </div>
      </aside>

      {mobileMenuOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}

      <div className="app-frame">
        <header className="app-topbar">
          <div className="topbar-left">
            <Button className="mobile-menu" variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setMobileMenuOpen(true)}><Menu /></Button>
            <div className="crumb"><span>SCAMLENS</span><ChevronRight aria-hidden="true" /><strong>{title}</strong></div>
          </div>
          <div className="topbar-status"><span className="status-dot" /><span>LOCAL ANALYSIS ACTIVE</span></div>
        </header>

        <main className="app-main">
          {activeView === "dashboard" && <Dashboard data={data} highRiskScans={highRiskScans} onNavigate={selectView} />}
          {activeView === "analyzer" && <ScamAnalyzer onSave={addScan} />}
          {activeView === "lab" && <PromptLab onGenerate={countPrompt} />}
          {activeView === "optimizer" && <PromptOptimizer onGenerate={countPrompt} onSave={(prompt) => setData((current) => ({ ...current, savedPrompts: [prompt, ...current.savedPrompts] }))} />}
          {activeView === "evaluator" && <PromptEvaluator />}
          {activeView === "learn" && <LearningHub />}
          {activeView === "history" && <ScanHistory history={data.history} onDelete={(id) => setData((current) => ({ ...current, history: current.history.filter((scan) => scan.id !== id) }))} onClear={() => setData((current) => ({ ...current, history: [] }))} />}
        </main>
        <footer className="app-footer"><span>SCAMLENS <span className="footer-separator">/</span> Educational safety tools</span><span>Not a guaranteed fraud detector</span></footer>
      </div>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <div className="page-heading">
      <div><div className="eyebrow"><span />{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
      {children && <div className="page-heading-actions">{children}</div>}
    </div>
  );
}

function Dashboard({ data, highRiskScans, onNavigate }: { data: AppData; highRiskScans: number; onNavigate: (view: ViewKey) => void }) {
  const lastScan = data.history[0];
  const tools: Array<{ key: ViewKey; number: string; title: string; detail: string; icon: IconComponent }> = [
    { key: "lab", number: "01", title: "Prompt Engineering Lab", detail: "Explore five prompting techniques.", icon: Sparkles },
    { key: "optimizer", number: "02", title: "Prompt Optimizer", detail: "Turn a rough request into a clearer brief.", icon: WandSparkles },
    { key: "evaluator", number: "03", title: "Prompt Evaluator", detail: "Score six parts of a prompt with a rubric.", icon: ClipboardCheck },
    { key: "learn", number: "04", title: "Learning Hub", detail: "Build practical prompting skills.", icon: BookOpen },
    { key: "history", number: "05", title: "Scan History", detail: "Review saved, redacted scan results.", icon: History },
  ];

  return (
    <div className="view-stack">
      <div className="dashboard-topline"><div><div className="eyebrow"><span />YOUR SECURITY WORKSPACE</div><h1>Your Digital Safety<br className="desktop-break" /> Starts Here.</h1><p>Pause, inspect, and make a more informed choice before you click.</p></div><div className="dashboard-mark"><div className="radar-ring radar-ring-one" /><div className="radar-ring radar-ring-two" /><div className="radar-center"><Shield aria-hidden="true" /></div><span className="radar-crosshair" /></div></div>

      <section className="analyzer-banner" aria-label="Scam Analyzer">
        <div className="banner-copy"><span className="banner-label"><ScanSearch /> MESSAGE INSPECTION</span><h2>Got a suspicious message?</h2><p>Check its warning signs with a private, on-device risk scan.</p></div>
        <Button className="button-lime" onClick={() => onNavigate("analyzer")}>Open Scam Analyzer <ArrowRight /></Button>
        <div className="banner-grid" aria-hidden="true" />
      </section>

      <section className="stats-grid" aria-label="Your activity">
        <StatTile label="TOTAL SCANS" value={data.history.length} icon={ScanSearch} tone="lime" detail="Saved on this device" />
        <StatTile label="HIGH-RISK SCANS" value={highRiskScans} icon={TriangleAlert} tone="red" detail="High and critical results" />
        <StatTile label="PROMPTS GENERATED" value={data.promptCount} icon={Sparkles} tone="violet" detail="Across lab and optimizer" />
        <StatTile label="SAVED PROMPTS" value={data.savedPrompts.length} icon={FileText} tone="amber" detail="Ready for your next draft" />
      </section>

      <section className="dashboard-lower-grid">
        <div className="section-block tools-block">
          <div className="section-title-row"><div><div className="eyebrow">TOOLS & LEARNING</div><h2>Your toolkit</h2></div><span className="section-index">05 MODULES</span></div>
          <div className="tool-grid">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return <Button key={tool.key} variant="ghost" className="tool-tile" onClick={() => onNavigate(tool.key)}><span className="tool-icon"><Icon /></span><span className="tool-number">{tool.number}</span><strong>{tool.title}</strong><span>{tool.detail}</span><ArrowUpRight className="tool-arrow" /></Button>;
            })}
          </div>
        </div>
        <aside className="dashboard-side-column">
          <section className="recent-panel">
            <div className="section-title-row"><div><div className="eyebrow">LATEST ACTIVITY</div><h2>Recent scans</h2></div><Button variant="ghost" size="icon" aria-label="View scan history" onClick={() => onNavigate("history")}><ArrowUpRight /></Button></div>
            {lastScan ? <div className="recent-scan-list">{data.history.slice(0, 3).map((scan) => <div className="recent-scan" key={scan.id}><div className="recent-scan-icon"><Activity /></div><div className="recent-scan-copy"><strong>{scan.message || "Message scan"}</strong><span>{formatDate(scan.createdAt)}</span></div><span className={`risk-pill ${riskClass(scan.level)}`}>{scan.level}</span></div>)}</div> : <div className="empty-recent"><div className="empty-icon"><ScanSearch /></div><strong>No scans yet</strong><span>Your analyzed messages will appear here.</span><Button variant="outline" size="sm" onClick={() => onNavigate("analyzer")}>Analyze a message <ArrowRight /></Button></div>}
          </section>
          <section className="tip-panel"><div className="tip-icon"><Lightbulb /></div><div className="eyebrow">TODAY'S SAFETY NOTE</div><h3>Verify out of band.</h3><p>If a message claims your account is at risk, open the official app yourself or contact the organization using a number you already trust.</p><span className="tip-reference">GOOD HABIT <span>·</span> EVERY TIME</span></section>
        </aside>
      </section>
    </div>
  );
}

function StatTile({ label, value, icon: Icon, tone, detail }: { label: string; value: number; icon: IconComponent; tone: string; detail: string }) {
  return <div className="stat-tile"><div className={`stat-icon ${tone}`}><Icon aria-hidden="true" /></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-detail">{detail}</span></div>;
}

function ScamAnalyzer({ onSave }: { onSave: (scan: StoredScan) => void }) {
  const [message, setMessage] = useState("");
  const [sender, setSender] = useState("");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<ScamAnalysis | null>(null);

  const analyze = () => {
    if (!message.trim() && !url.trim()) {
      toast.error("Add a message or link to analyze.");
      return;
    }
    const analysis = analyzeScam({ message, sender, url });
    setResult(analysis);
    onSave({
      ...analysis,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      message: redactSensitiveContent(message).slice(0, 320),
      sender: redactSensitiveContent(sender).slice(0, 120),
    });
    toast.success("Scan complete. Your redacted result was saved in this browser.");
  };
  const clear = () => { setMessage(""); setSender(""); setUrl(""); setResult(null); };

  return (
    <div className="view-stack">
      <PageHeading eyebrow="MESSAGE INSPECTION" title="Scam Analyzer" description="Look for common scam signals before deciding what to do. Nothing is sent outside this browser." />
      <div className="analyzer-layout">
        <section className="work-panel analyzer-input-panel">
          <div className="panel-heading"><div className="panel-icon lime-icon"><ScanSearch /></div><div><h2>Inspect a message</h2><p>Paste a suspicious message, or try a fictional sample.</p></div><span className="panel-step">01 / INPUT</span></div>
          <div className="form-field"><label htmlFor="scan-message">MESSAGE TEXT <span>REQUIRED</span></label><Textarea id="scan-message" className="message-input" maxLength={4000} placeholder="Paste the message text here… Don't include private credentials." value={message} onChange={(event) => setMessage(event.target.value)} /><div className="field-meta"><span>Never share a real password, PIN, or OTP.</span><span>{message.length} / 4,000</span></div></div>
          <div className="input-pair"><div className="form-field"><label htmlFor="scan-sender">SENDER <span>OPTIONAL</span></label><Input id="scan-sender" placeholder="Name or number shown" value={sender} onChange={(event) => setSender(event.target.value)} /></div><div className="form-field"><label htmlFor="scan-url">LINK IN MESSAGE <span>OPTIONAL</span></label><Input id="scan-url" placeholder="Paste address, do not open it" value={url} onChange={(event) => setUrl(event.target.value)} /></div></div>
          <div className="sample-strip"><span>TRY A SAMPLE</span>{sampleMessages.map((sample) => <Button key={sample.label} type="button" variant="outline" size="sm" onClick={() => { setMessage(sample.message); setSender(sample.sender); setUrl(sample.url); setResult(null); }}>{sample.label}</Button>)}</div>
          <div className="form-actions"><Button className="button-lime" onClick={analyze}><ScanSearch /> Analyze message</Button><Button variant="outline" onClick={clear}><RotateCcw /> Clear</Button></div>
          <div className="privacy-note"><LockKeyhole /><span>Analysis runs in this browser. Scan history redacts credential-like values and never stores the supplied link.</span></div>
        </section>

        <section className="work-panel results-panel" aria-live="polite">
          {!result ? <div className="result-empty"><div className="result-empty-mark"><ShieldCheck /></div><span className="eyebrow">YOUR RESULTS</span><h2>Ready when you are.</h2><p>Run a scan to see the risk score, detected signals, and safer next steps.</p><div className="empty-checklist"><span><Check /> Rule-based checks</span><span><Check /> No external services</span><span><Check /> No automatic link opening</span></div></div> : <AnalysisResult result={result} />}
        </section>
      </div>
      <p className="disclaimer-line"><TriangleAlert /> SCAMLENS is an educational risk-screening tool, not a guaranteed fraud detector. A low score does not prove a message is safe.</p>
    </div>
  );
}

function AnalysisResult({ result }: { result: ScamAnalysis }) {
  return <div className="analysis-result"><div className="result-kicker"><span className="eyebrow">SCAN COMPLETE</span><span className="result-status"><span /> LOCAL RULE ENGINE</span></div><div className="score-row"><div className={`score-ring ${riskClass(result.level)}`}><div><strong>{result.score}</strong><span>RISK SCORE</span></div></div><div className="score-copy"><span className={`risk-pill ${riskClass(result.level)}`}>{result.level} risk</span><h2>{result.level === "Low" ? "Few common signals found." : result.level === "Medium" ? "Take a closer look." : "Pause before you act."}</h2><p>Based on {result.indicators.length} detected {result.indicators.length === 1 ? "indicator" : "indicators"}.</p></div></div>
    <div className="result-divider" />
    <div className="result-section"><div className="result-section-heading"><h3>Warning indicators</h3><span>{result.indicators.length.toString().padStart(2, "0")}</span></div>{result.indicators.length ? <div className="indicator-list">{result.indicators.map((indicator) => <div className="indicator-row" key={indicator.id}><span className="indicator-dot"><TriangleAlert /></span><div><strong>{indicator.title}</strong><p>{indicator.explanation}</p></div></div>)}</div> : <div className="no-indicators"><ShieldCheck /><span>No common warning patterns matched. Stay alert and verify unexpected requests anyway.</span></div>}</div>
    <div className="result-section action-section"><div className="result-section-heading"><h3>Safer next steps</h3><ShieldCheck /></div><ul>{result.actions.map((action) => <li key={action}><Check />{action}</li>)}</ul></div>
  </div>;
}

function PromptLab({ onGenerate }: { onGenerate: () => void }) {
  const [technique, setTechnique] = useState<PromptTechnique>("zero-shot");
  const [task, setTask] = useState("");
  const [role, setRole] = useState("Cybersecurity Analyst");
  const [background, setBackground] = useState("");
  const [audience, setAudience] = useState("");
  const [format, setFormat] = useState("Bullet points");
  const [exampleOneInput, setExampleOneInput] = useState("");
  const [exampleOneOutput, setExampleOneOutput] = useState("");
  const [exampleTwoInput, setExampleTwoInput] = useState("");
  const [exampleTwoOutput, setExampleTwoOutput] = useState("");
  const [generated, setGenerated] = useState("");
  const selectedTechnique = techniques.find((item) => item.key === technique) ?? {
    key: "zero-shot" as const,
    label: "Zero-shot",
    description: "Give a direct task with clear expectations, without sample answers.",
  };

  const generate = () => {
    if (!task.trim()) { toast.error("Describe the task before generating a prompt."); return; }
    if (technique === "few-shot" && (!exampleOneInput.trim() || !exampleOneOutput.trim() || !exampleTwoInput.trim() || !exampleTwoOutput.trim())) {
      toast.error("Add both inputs and outputs to show the two examples."); return;
    }
    if (technique === "context-based" && (!background.trim() || !audience.trim())) {
      toast.error("Add the background and intended audience for this technique."); return;
    }
    const prompt = generateLabPrompt({ technique, task, role, background, audience, format, exampleOneInput, exampleOneOutput, exampleTwoInput, exampleTwoOutput });
    setGenerated(prompt);
    onGenerate();
    toast.success(`${selectedTechnique.label} prompt generated.`);
  };
  const clear = () => { setTask(""); setRole("Cybersecurity Analyst"); setBackground(""); setAudience(""); setFormat("Bullet points"); setExampleOneInput(""); setExampleOneOutput(""); setExampleTwoInput(""); setExampleTwoOutput(""); setGenerated(""); };

  return (
    <div className="view-stack">
      <PageHeading eyebrow="PROMPT ENGINEERING" title="Prompt Engineering Lab" description="Build the same request five different ways and compare how each technique shapes the instruction." />
      <div className="technique-tabs" role="tablist" aria-label="Prompt techniques">{techniques.map((item, index) => <Button key={item.key} variant="ghost" role="tab" aria-selected={technique === item.key} className={`technique-tab ${technique === item.key ? "is-active" : ""}`} onClick={() => { setTechnique(item.key); setGenerated(""); }}><span>{String(index + 1).padStart(2, "0")}</span>{item.label}</Button>)}</div>
      <div className="lab-layout">
        <section className="work-panel lab-form"><div className="panel-heading"><div className="panel-icon violet-icon"><Sparkles /></div><div><h2>Shape your instruction</h2><p>{selectedTechnique.description}</p></div></div>
          <div className="form-field"><label htmlFor="lab-task">TASK <span>REQUIRED</span></label><Textarea id="lab-task" className="task-input" maxLength={1000} placeholder="What should the response accomplish?" value={task} onChange={(event) => setTask(event.target.value)} /></div>
          {technique === "few-shot" && <div className="examples-grid"><div className="example-block"><span className="example-label">EXAMPLE 01</span><div className="form-field"><label htmlFor="example-one-in">INPUT</label><Input id="example-one-in" placeholder="Input example" value={exampleOneInput} onChange={(event) => setExampleOneInput(event.target.value)} /></div><div className="form-field"><label htmlFor="example-one-out">OUTPUT</label><Input id="example-one-out" placeholder="Desired output" value={exampleOneOutput} onChange={(event) => setExampleOneOutput(event.target.value)} /></div></div><div className="example-block"><span className="example-label">EXAMPLE 02</span><div className="form-field"><label htmlFor="example-two-in">INPUT</label><Input id="example-two-in" placeholder="Input example" value={exampleTwoInput} onChange={(event) => setExampleTwoInput(event.target.value)} /></div><div className="form-field"><label htmlFor="example-two-out">OUTPUT</label><Input id="example-two-out" placeholder="Desired output" value={exampleTwoOutput} onChange={(event) => setExampleTwoOutput(event.target.value)} /></div></div></div>}
          {technique === "role-based" && <div className="form-field"><label>ROLE</label><Select value={role} onValueChange={setRole}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Cybersecurity Analyst">Cybersecurity Analyst</SelectItem><SelectItem value="Teacher">Teacher</SelectItem><SelectItem value="Researcher">Researcher</SelectItem><SelectItem value="Content Writer">Content Writer</SelectItem></SelectContent></Select></div>}
          {technique === "context-based" && <div className="context-fields"><div className="form-field"><label htmlFor="lab-background">BACKGROUND</label><Textarea id="lab-background" placeholder="Relevant details or situation" value={background} onChange={(event) => setBackground(event.target.value)} /></div><div className="form-field"><label htmlFor="lab-audience">AUDIENCE</label><Input id="lab-audience" placeholder="Who is this for?" value={audience} onChange={(event) => setAudience(event.target.value)} /></div></div>}
          <div className="form-field"><label>OUTPUT STYLE</label><Select value={format} onValueChange={setFormat}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Bullet points">Bullet points</SelectItem><SelectItem value="JSON">JSON</SelectItem><SelectItem value="A table">A table</SelectItem><SelectItem value="A numbered list">A numbered list</SelectItem><SelectItem value="A short paragraph">A short paragraph</SelectItem></SelectContent></Select></div>
          <div className="form-actions"><Button className="button-lime" onClick={generate}><Sparkles /> Generate prompt</Button><Button variant="outline" onClick={clear}><RotateCcw /> Clear</Button></div>
        </section>
        <section className="work-panel generated-panel"><div className="panel-heading"><div className="panel-icon violet-icon"><FileText /></div><div><h2>Generated prompt</h2><p>{selectedTechnique.label} structure</p></div>{generated && <Button variant="ghost" size="icon" aria-label="Copy generated prompt" onClick={() => copyText(generated)}><Copy /></Button>}</div>
          {generated ? <><div className="generated-meta"><span className="result-status"><span /> GENERATED LOCALLY</span><span>{generated.length} characters</span></div><Textarea aria-label="Generated prompt text" className="generated-prompt" readOnly value={generated} /><p className="generated-guidance">Review the instruction before reuse. These examples illustrate prompt structures and do not call an AI model.</p></> : <div className="generated-empty"><div className="empty-icon"><Sparkles /></div><strong>Your prompt will take shape here.</strong><span>Choose a technique, add your task, then generate.</span></div>}
          <div className="before-after"><div className="eyebrow">BEFORE / AFTER</div><div className="before-after-columns"><div><span className="comparison-label">BEFORE</span><p>“Check this message.”</p></div><div><span className="comparison-label after-label">AFTER</span><p>“List the warning signs and give one safe way to verify the sender.”</p></div></div></div>
        </section>
      </div>
    </div>
  );
}

function PromptOptimizer({ onGenerate, onSave }: { onGenerate: () => void; onSave: (prompt: SavedPrompt) => void }) {
  const [original, setOriginal] = useState("");
  const [task, setTask] = useState("");
  const [audience, setAudience] = useState("");
  const [context, setContext] = useState("");
  const [format, setFormat] = useState("Numbered list");
  const [improved, setImproved] = useState("");

  const generate = () => {
    if (!original.trim()) { toast.error("Paste the prompt you want to improve."); return; }
    const output = optimizePrompt({ original, task, audience, context, format });
    setImproved(output);
    onGenerate();
    toast.success("Improved prompt generated from your inputs.");
  };
  const clear = () => { setOriginal(""); setTask(""); setAudience(""); setContext(""); setFormat("Numbered list"); setImproved(""); };
  const save = () => {
    if (!improved.trim()) return;
    onSave({ id: crypto.randomUUID(), title: `Optimized prompt · ${new Date().toLocaleDateString()}`, prompt: improved, createdAt: new Date().toISOString() });
    toast.success("Prompt saved in this browser.");
  };

  return (
    <div className="view-stack">
      <PageHeading eyebrow="PROMPT REFINEMENT" title="Prompt Optimizer" description="Turn a rough instruction into a clearer, more complete brief using transparent prompt-building rules." />
      <section className="work-panel optimizer-inputs"><div className="panel-heading"><div className="panel-icon violet-icon"><WandSparkles /></div><div><h2>Describe the request</h2><p>The optimizer is a local template builder, not an AI model.</p></div><span className="panel-step">01 / INPUT</span></div>
        <div className="form-field"><label htmlFor="optimizer-original">ORIGINAL PROMPT <span>REQUIRED</span></label><Textarea id="optimizer-original" className="optimizer-original" placeholder="Paste your original prompt…" value={original} onChange={(event) => setOriginal(event.target.value)} /></div>
        <div className="optimizer-fields"><div className="form-field"><label htmlFor="optimizer-task">INTENDED TASK</label><Input id="optimizer-task" placeholder="What should it do?" value={task} onChange={(event) => setTask(event.target.value)} /></div><div className="form-field"><label htmlFor="optimizer-audience">AUDIENCE</label><Input id="optimizer-audience" placeholder="Who is the answer for?" value={audience} onChange={(event) => setAudience(event.target.value)} /></div><div className="form-field"><label htmlFor="optimizer-context">ADDITIONAL CONTEXT</label><Input id="optimizer-context" placeholder="Relevant background" value={context} onChange={(event) => setContext(event.target.value)} /></div><div className="form-field"><label>OUTPUT FORMAT</label><Select value={format} onValueChange={setFormat}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Numbered list">Numbered list</SelectItem><SelectItem value="Bullet points">Bullet points</SelectItem><SelectItem value="JSON object">JSON object</SelectItem><SelectItem value="Table">Table</SelectItem><SelectItem value="Short paragraphs">Short paragraphs</SelectItem></SelectContent></Select></div></div>
        <div className="form-actions"><Button className="button-lime" onClick={generate}><WandSparkles /> Improve prompt</Button><Button variant="outline" onClick={clear}><RotateCcw /> Clear</Button></div>
      </section>
      {improved ? <section className="optimizer-output"><div className="section-title-row"><div><div className="eyebrow">PROMPT COMPARISON</div><h2>From rough to ready</h2></div><div className="comparison-actions"><Button variant="outline" onClick={() => copyText(improved)}><Copy /> Copy</Button><Button variant="outline" onClick={save}><FileText /> Save prompt</Button></div></div><div className="comparison-columns"><div className="comparison-pane"><div className="comparison-pane-heading"><span className="comparison-label">ORIGINAL</span><span>{original.length} characters</span></div><p>{original}</p></div><div className="comparison-pane improved-pane"><div className="comparison-pane-heading"><span className="comparison-label after-label">IMPROVED · EDITABLE</span><span>{improved.length} characters</span></div><Textarea aria-label="Improved prompt, editable" value={improved} onChange={(event) => setImproved(event.target.value)} /></div></div><div className="improvements-row"><span>WHAT CHANGED</span>{["Clearer role", "Explicit task", "Relevant context", "Useful constraints", "Defined format", "Quality checks"].map((item) => <span className="improvement-tag" key={item}><Check />{item}</span>)}</div></section> : <div className="optimizer-empty"><div className="empty-icon"><WandSparkles /></div><strong>Your side-by-side comparison will appear here.</strong><span>Enter an original prompt to see its improved structure.</span></div>}
    </div>
  );
}

function PromptEvaluator() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<PromptEvaluation | null>(null);
  const evaluate = () => {
    if (!prompt.trim()) { toast.error("Enter a prompt to evaluate."); return; }
    setResult(evaluatePrompt(prompt));
  };
  const clear = () => { setPrompt(""); setResult(null); };

  return (
    <div className="view-stack">
      <PageHeading eyebrow="PROMPT QUALITY CHECK" title="Prompt Evaluator" description="Score a prompt against six transparent criteria and see practical ways to strengthen it." />
      <div className="evaluator-layout"><section className="work-panel evaluator-input"><div className="panel-heading"><div className="panel-icon violet-icon"><ClipboardCheck /></div><div><h2>Evaluate a prompt</h2><p>Paste the instruction you want to review.</p></div></div><div className="form-field"><label htmlFor="evaluator-prompt">PROMPT TEXT</label><Textarea id="evaluator-prompt" className="evaluator-textarea" placeholder="You are a… Your task is to…" value={prompt} onChange={(event) => setPrompt(event.target.value)} /><div className="field-meta"><span>Educational rubric · not an official model score</span><span>{prompt.length} characters</span></div></div><div className="form-actions"><Button className="button-lime" onClick={evaluate}><ClipboardCheck /> Evaluate prompt</Button><Button variant="outline" onClick={clear}><RotateCcw /> Clear</Button></div><div className="rubric-note"><span>SCORING RUBRIC</span><div><span>Clarity <b>25</b></span><span>Context <b>20</b></span><span>Specificity <b>20</b></span><span>Constraints <b>15</b></span><span>Format <b>10</b></span><span>Role <b>10</b></span></div></div></section>
        <section className="work-panel evaluator-results" aria-live="polite">{result ? <EvaluationResult result={result} /> : <div className="result-empty"><div className="result-empty-mark"><ClipboardCheck /></div><span className="eyebrow">PROMPT SCORE</span><h2>Check the ingredients.</h2><p>Your rubric breakdown and suggestions will appear here.</p><div className="empty-checklist"><span><Check /> Six weighted criteria</span><span><Check /> Transparent heuristics</span></div></div>}</section>
      </div>
    </div>
  );
}

function EvaluationResult({ result }: { result: PromptEvaluation }) {
  return <div className="evaluation-result"><div className="evaluation-total"><div><span className="eyebrow">EDUCATIONAL RUBRIC</span><strong>{result.total}<small>/100</small></strong></div><span className={`score-word ${result.total >= 80 ? "score-strong" : result.total >= 55 ? "score-mid" : "score-low"}`}>{result.total >= 80 ? "Strong foundation" : result.total >= 55 ? "Room to refine" : "Needs more detail"}</span></div><div className="category-scores">{result.categories.map((category) => <div className="category-score" key={category.name}><div className="category-score-label"><strong>{category.name}</strong><span>{category.score}<i> / {category.maximum}</i></span></div><div className="score-track"><div className={`score-fill ${category.score >= category.maximum * 0.6 ? "fill-good" : "fill-low"}`} style={{ width: `${(category.score / category.maximum) * 100}%` }} /></div><span>{category.note}</span></div>)}</div><div className="evaluation-feedback"><div><h3><Check /> Strengths</h3>{result.strengths.length ? <div className="feedback-tags">{result.strengths.map((item) => <span key={item}>{item}</span>)}</div> : <p>Add a role, context, or a more direct task to establish a stronger foundation.</p>}</div><div><h3><Lightbulb /> Suggested improvements</h3>{result.missing.length ? <ul>{result.missing.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul> : <p>Every rubric category received full points.</p>}</div></div><p className="evaluation-disclaimer">Heuristic classroom exercise. This score measures visible prompt ingredients, not the quality or truth of a model's answer.</p></div>;
}

function LearningHub() {
  const [selectedLesson, setSelectedLesson] = useState(0);
  const [answers, setAnswers] = useState<number[]>([-1, -1, -1, -1]);
  const [quizResult, setQuizResult] = useState<{ correct: number; total: number } | null>(null);
  const lesson = lessons[selectedLesson] ?? {
    title: "Introduction to Prompt Engineering",
    topic: "The craft of clear instructions",
    explanation: "Prompt engineering is the practice of writing, testing, and refining instructions so a model can respond more usefully.",
    weak: "Tell me about online safety.",
    improved: "Explain three ways a college student can verify an unexpected account alert.",
    application: "Turn a broad question into a focused request before using a writing or study assistant.",
  };
  const correctAnswers = quizQuestions.map((question) => question.correct);

  const submitQuiz = () => {
    if (answers.some((answer) => answer < 0)) { toast.error("Answer all four questions before checking your score."); return; }
    setQuizResult(calculateQuizScore(answers, correctAnswers));
  };
  const resetQuiz = () => { setAnswers([-1, -1, -1, -1]); setQuizResult(null); };

  return (
    <div className="view-stack">
      <PageHeading eyebrow="PROMPT ENGINEERING · FIELD NOTES" title="Learning Hub" description="Ten concise lessons connect prompt techniques to safer, more useful everyday requests." />
      <div className="learning-layout"><nav className="lesson-nav" aria-label="Lessons"><div className="lesson-nav-head"><span>LESSONS</span><span>10</span></div>{lessons.map((item, index) => <Button key={item.title} variant="ghost" className={`lesson-nav-item ${selectedLesson === index ? "is-active" : ""}`} aria-current={selectedLesson === index ? "page" : undefined} onClick={() => setSelectedLesson(index)}><span>{String(index + 1).padStart(2, "0")}</span><span>{item.title}</span>{selectedLesson === index && <ChevronRight />}</Button>)}</nav>
        <article className="work-panel lesson-content"><div className="lesson-kicker"><span>LESSON {String(selectedLesson + 1).padStart(2, "0")}</span><span><span className="lesson-dot" /> PROMPT CRAFT</span></div><h2>{lesson.title}</h2><h3>{lesson.topic}</h3><p className="lesson-explanation">{lesson.explanation}</p><div className="lesson-examples"><div className="lesson-example weak-example"><span>WEAK PROMPT</span><p>{lesson.weak}</p></div><div className="lesson-example strong-example"><span><Check /> IMPROVED PROMPT</span><p>{lesson.improved}</p></div></div><div className="application-note"><div className="tip-icon"><Lightbulb /></div><div><span>REAL-WORLD APPLICATION</span><p>{lesson.application}</p></div></div><div className="lesson-controls"><Button variant="outline" disabled={selectedLesson === 0} onClick={() => setSelectedLesson((current) => Math.max(0, current - 1))}><ChevronLeft /> Previous</Button><span>{selectedLesson + 1} <i>/</i> {lessons.length}</span><Button variant="outline" disabled={selectedLesson === lessons.length - 1} onClick={() => setSelectedLesson((current) => Math.min(lessons.length - 1, current + 1))}>Next <ChevronRight /></Button></div></article>
      </div>
      <section className="quiz-panel"><div className="quiz-heading"><div><div className="eyebrow"><span /> KNOWLEDGE CHECK</div><h2>Quick check</h2><p>Four questions · answers are scored in your browser.</p></div><div className="quiz-count"><span>{quizQuestions.length}</span><small>QUESTIONS</small></div></div><div className="quiz-list">{quizQuestions.map((item, questionIndex) => <div className="quiz-question" key={item.question}><div className="quiz-question-title"><span>{String(questionIndex + 1).padStart(2, "0")}</span><strong>{item.question}</strong></div><div className="quiz-choices">{item.choices.map((choice, choiceIndex) => <Button key={choice} type="button" variant="ghost" className={`quiz-choice ${answers[questionIndex] === choiceIndex ? "is-selected" : ""} ${quizResult && choiceIndex === item.correct ? "is-correct" : ""}`} aria-pressed={answers[questionIndex] === choiceIndex} disabled={Boolean(quizResult)} onClick={() => setAnswers((current) => current.map((answer, index) => index === questionIndex ? choiceIndex : answer))}><span className="choice-mark">{String.fromCharCode(65 + choiceIndex)}</span>{choice}{quizResult && choiceIndex === item.correct && <Check className="answer-check" />}</Button>)}</div></div>)}</div><div className="quiz-footer">{quizResult ? <div className="quiz-feedback"><strong>{quizResult.correct} / {quizResult.total} correct</strong><span>{quizResult.correct === quizResult.total ? "Excellent work — you have the core ideas." : quizResult.correct >= 2 ? "Good progress — revisit any lesson that felt uncertain." : "Review the lessons and try again when you're ready."}</span></div> : <span className="quiz-hint">Select one answer for each question.</span>}<div className="quiz-actions">{quizResult && <Button variant="outline" onClick={resetQuiz}><RotateCcw /> Try again</Button>}<Button className="button-lime" disabled={Boolean(quizResult)} onClick={submitQuiz}>Check answers <ArrowRight /></Button></div></div></section>
    </div>
  );
}

function ScanHistory({ history, onDelete, onClear }: { history: StoredScan[]; onDelete: (id: string) => void; onClear: () => void }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const filtered = history
    .filter((scan) => filter === "all" || scan.level.toLowerCase() === filter)
    .filter((scan) => `${scan.message} ${scan.sender} ${scan.level}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortOrder === "newest" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt));
  const selectedScan = history.find((scan) => scan.id === selectedId);

  const clearAll = () => {
    if (!history.length) return;
    if (window.confirm("Clear all saved scan history from this browser?")) {
      onClear(); setSelectedId(null); toast.success("Scan history cleared.");
    }
  };

  return (
    <div className="view-stack"><PageHeading eyebrow="LOCAL RECORDS" title="Scan History" description="Search and review saved results. Message snippets are redacted before storage; supplied links are never saved." />
      <section className="work-panel history-panel"><div className="history-toolbar"><div className="history-count"><span>{history.length}</span><span>SAVED SCANS</span></div><div className="history-controls"><label className="search-control"><Search /><Input aria-label="Search scan history" placeholder="Search messages…" value={search} onChange={(event) => setSearch(event.target.value)} /></label><Select value={filter} onValueChange={setFilter}><SelectTrigger className="filter-trigger" aria-label="Filter by risk"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All risks</SelectItem><SelectItem value="critical">Critical</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent></Select><Button variant="outline" onClick={() => setSortOrder((current) => current === "newest" ? "oldest" : "newest")}><Activity /> {sortOrder === "newest" ? "Newest" : "Oldest"}</Button><Button variant="outline" className="clear-history-button" disabled={!history.length} onClick={clearAll}><Trash2 /> Clear all</Button></div></div>
        {filtered.length ? <div className="history-table-wrap"><table className="history-table"><thead><tr><th>MESSAGE PREVIEW</th><th>SENDER</th><th>DATE & TIME</th><th>RISK</th><th>SCORE</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map((scan) => <tr key={scan.id}><td className="history-message">{scan.message || "Link-only scan"}</td><td>{scan.sender || "—"}</td><td>{formatDate(scan.createdAt)}</td><td><span className={`risk-pill ${riskClass(scan.level)}`}>{scan.level}</span></td><td className="history-score">{scan.score}<span> / 100</span></td><td className="history-actions"><Button variant="ghost" size="sm" onClick={() => setSelectedId((current) => current === scan.id ? null : scan.id)}>{selectedId === scan.id ? "Close" : "Details"}</Button><Button variant="ghost" size="icon" aria-label={`Delete scan ${scan.message.slice(0, 24)}`} onClick={() => { onDelete(scan.id); if (selectedId === scan.id) setSelectedId(null); toast.success("Scan removed from history."); }}><Trash2 /></Button></td></tr>)}</tbody></table></div> : <div className="history-empty"><div className="empty-icon"><History /></div><strong>{history.length ? "No matching scans" : "Your history is clear."}</strong><span>{history.length ? "Try a different search or risk filter." : "Completed scans will appear here. No data leaves this browser."}</span>{history.length > 0 && <Button variant="outline" size="sm" onClick={() => { setSearch(""); setFilter("all"); }}>Reset filters</Button>}</div>}
        {selectedScan && <div className="history-details"><div className="section-title-row"><div><div className="eyebrow">SCAN DETAILS</div><h3>{formatDate(selectedScan.createdAt)}</h3></div><Button variant="ghost" size="icon" aria-label="Close scan details" onClick={() => setSelectedId(null)}><X /></Button></div><div className="detail-summary"><span className={`risk-pill ${riskClass(selectedScan.level)}`}>{selectedScan.level} · {selectedScan.score}/100</span><span>{selectedScan.indicators.length} indicators detected</span></div>{selectedScan.message && <p className="detail-message">“{selectedScan.message}”</p>}<div className="detail-lists"><div><h4>Indicators</h4>{selectedScan.indicators.length ? <ul>{selectedScan.indicators.map((indicator) => <li key={indicator.id}><strong>{indicator.title}</strong><span>{indicator.explanation}</span></li>)}</ul> : <p>No common warning patterns matched.</p>}</div><div><h4>Suggested actions</h4><ul>{selectedScan.actions.map((action) => <li key={action}>{action}</li>)}</ul></div></div><p className="privacy-note"><LockKeyhole /> Links and credential-like values are not retained in scan history.</p></div>}
        <div className="history-footnote"><ShieldCheck /><span>Scan history is stored only in this browser. Clearing site data removes these records.</span></div>
      </section>
    </div>
  );
}