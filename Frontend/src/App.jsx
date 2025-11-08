import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

/* === Crisp SVG icons === */
const IconSend = ({ size = 18, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 12h12" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path
      d="M13 6l6 6-6 6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconPaperclip = ({ size = 18, color = "#64748b" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M21 12.5l-8.5 8.5a6 6 0 01-8.5-8.5l10-10a4 4 0 015.5 5.5l-10 10a2 2 0 01-2.8-2.8l8.6-8.6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconClose = ({ size = 14, color = "#fff" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M18 6L6 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 6L18 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

const IconMoon = ({ size = 18, color = "#f8fafc" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
);

const IconSun = ({ size = 18, color = "#f8fafc" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </svg>
);

const ThemeSwitcher = ({ theme, toggleTheme }) => {
  const styles = st(theme);
  return (
    <button onClick={toggleTheme} style={styles.themeSwitch} title="Toggle theme">
        {theme === 'light' ? <IconMoon /> : <IconSun />}
    </button>
  );
};


export default function App() {
  const [form, setForm] = useState({
    breed: "",
    age: "",
    weight: "",
    lifestyle: "indoor",
  });
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState(null);
  const [err, setErr] = useState("");

  const [theme, setTheme] = useState('dark');
  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  const styles = st(theme);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setErr("");
    if (!form.breed.trim()) return setErr("Please enter a dog breed.");
    setLoading(true);
    setResp(null);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to fetch from backend");

      const data = await res.json();
      setResp(data);
    } catch (e) {
      console.error(e);
      setErr("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
            <ThemeSwitcher theme={theme} toggleTheme={toggleTheme} />
            <header style={styles.header}>
                <div style={styles.logo}>P</div>
                <div>
                    <h1 style={styles.title}>PetSpace</h1>
                    <p style={styles.subtitle}>
                        <b>Breed-aware dog care assistant</b>
                    </p>
                </div>
            </header>

            <div style={styles.divider} />

          <div style={styles.cardHead}>
            <p style={styles.cardHint}>
              <b>Fill the details and hit Generate.</b>
            </p>
          </div>

          <div style={styles.formGrid}>
            <Field label="Breed" theme={theme}>
              <input
                name="breed"
                placeholder="e.g., Labrador Retriever"
                value={form.breed}
                onChange={onChange}
                style={styles.input}
              />
            </Field>
            <Field label="Age (years)" theme={theme}>
              <input
                name="age"
                placeholder="e.g., 2"
                value={form.age}
                onChange={onChange}
                style={styles.input}
              />
            </Field>
            <Field label="Weight (kg)" theme={theme}>
              <input
                name="weight"
                placeholder="e.g., 28"
                value={form.weight}
                onChange={onChange}
                style={styles.input}
              />
            </Field>
            <Field label="Lifestyle" theme={theme}>
              <select
                name="lifestyle"
                value={form.lifestyle}
                onChange={onChange}
                style={styles.input}
              >
                <option value="indoor">Indoor</option>
                <option value="outdoor">Outdoor</option>
                <option value="mixed">Mixed</option>
              </select>
            </Field>

            <div style={styles.actionRow}>
              <button
                onClick={submit}
                disabled={loading}
                style={{ ...styles.button, ...styles.buttonFull, opacity: loading ? 0.85 : 1 }}
              >
                {loading ? "Generating…" : "Generate"}
              </button>
            </div>
            {err && <div style={styles.errorInline}>{err}</div>}
          </div>

          <div style={{ marginTop: resp ? 12 : 28 }}>
            {!resp && !loading && (
              <div style={{ display: 'grid', gap: 14 }}>
                <InitialPlaceholder theme={theme}/>
                <EmptyHint theme={theme}/>
              </div>
            )}
            {loading && <Loader theme={theme}/>}
            {resp && (
              <div style={styles.resultsGrid}>
                <ResultCard icon="🥩" title="Food" html={resp.food} theme={theme} />
                <ResultCard icon="🏥" title="Health" html={resp.health} theme={theme} />
                <ResultCard icon="🏃" title="Activity" html={resp.activity} theme={theme} />
                <ResultCard icon="🧼" title="Grooming & Tips" html={resp.grooming} theme={theme} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <ChatPanel formDetails={form} theme={theme} />
    </div>
  );
}


/* ---------- Docked Chat Panel (fixed right) ---------- */
function ChatPanel({ formDetails, theme }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text:
        "Hi! I’m PetSpace. Tell me your dog’s breed, age, weight, and lifestyle—or send a photo—and I’ll tailor care advice.",
    },
  ]);
  const [input, setInput] = useState("");
  const [pendingImg, setPendingImg] = useState(null);
  const [typing, setTyping] = useState(false);
  const fileRef = useRef(null);
  const endRef = useRef(null);
  
  const chatStyles = chat(theme);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const send = async () => {
    if (!input.trim() && !pendingImg) return;

    const userMessageText = input.trim();
    const userMessage = {
      role: "user",
      text: userMessageText,
      image: pendingImg ? pendingImg.url : null,
    };

    setMessages((m) => [...m, userMessage]);
    setInput("");
    setTyping(true);

    if (pendingImg) {
      const formData = new FormData();
      formData.append("image", pendingImg.file);
      const visionPrompt = userMessageText || "Analyze this image of my dog.";
      formData.append("prompt", visionPrompt);

      try {
        const res = await fetch("http://127.0.0.1:8000/api/analyze-image", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Image analysis failed");
        const data = await res.json();
        const assistantMessage = { role: "assistant", text: data.reply };
        setMessages((m) => [...m, assistantMessage]);
      } catch (error) {
        console.error("Image API error:", error);
        const errorMessage = { role: "assistant", text: "Sorry, I had trouble analyzing the image." };
        setMessages((m) => [...m, errorMessage]);
      } finally {
        setPendingImg(null);
        setTyping(false);
      }
    } else {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: userMessageText,
            chat_history: messages,
            pet_details: formDetails,
          }),
        });
        if (!res.ok) throw new Error("Backend chat error");
        const data = await res.json();
        const assistantMessage = { role: "assistant", text: data.reply };
        setMessages((m) => [...m, assistantMessage]);
      } catch (error) {
        console.error("Chat API error:", error);
        const errorMessage = { role: "assistant", text: "Sorry, I'm having trouble connecting." };
        setMessages((m) => [...m, errorMessage]);
      } finally {
        setTyping(false);
      }
    }
  };

  const onPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPendingImg({ file, url });
  };

  const prompts = [
    "Give a 7-day feeding plan",
    "Indoor games for high-energy dogs",
    "Grooming schedule for double-coat breeds",
  ];

  return (
    <div style={chatStyles.box}>
      <div style={chatStyles.head}>
        <div style={chatStyles.dot} />
        <div>
          <div style={chatStyles.hTitle}>PetSpace Chat</div>
          <div style={chatStyles.hSub}>Ask anything • Attach a photo</div>
        </div>
      </div>

      <div style={chatStyles.chips}>
        {prompts.map((p) => (
          <button key={p} style={chatStyles.chip} onClick={() => setInput(p)}>
            {p}
          </button>
        ))}
      </div>

      <div style={chatStyles.stream}>
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.text} image={m.image} theme={theme} />
        ))}
        {typing && <Typing theme={theme} />}
        <div ref={endRef} />
      </div>

      <div style={chatStyles.composer}>
        {pendingImg && (
          <div style={chatStyles.preview}>
            <img src={pendingImg.url} alt="preview" style={chatStyles.previewImg} />
            <button onClick={() => setPendingImg(null)} style={chatStyles.previewClose} title="Remove">
              <IconClose />
            </button>
          </div>
        )}

        <div style={chatStyles.row}>
          <button
            style={chatStyles.attachBtn}
            onClick={() => fileRef.current?.click()}
            title="Attach image"
          >
            <IconPaperclip color={theme === 'light' ? "#64748b" : "#94a3b8"} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onPick}
            style={{ display: "none" }}
          />
          <textarea
            rows={1}
            placeholder="Enter your query…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            style={chatStyles.textarea}
          />
          <button onClick={send} style={chatStyles.sendBtn} title="Send">
            <IconSend />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Chat atoms ---------- */

function Bubble({ role, text, image, theme }) {
  const me = role === "user";
  const chatStyles = chat(theme);
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start" }}>
      <div
        style={{
          ...chatStyles.bubble,
          background: me ? "linear-gradient(135deg,#4f46e5,#7c3aed)" : chatStyles.bubble.background,
          color: me ? "#fff" : chatStyles.bubble.color,
          borderTopRightRadius: me ? 6 : 18,
          borderTopLeftRadius: me ? 18 : 6,
          border: me ? "none" : chatStyles.bubble.border,
        }}
      >
        {image && (
          <img
            src={image}
            alt="user upload"
            style={{ width: 260, maxWidth: "100%", borderRadius: 12, marginBottom: 8 }}
          />
        )}
        {/* NOTE:
           - whiteSpace: 'pre-wrap' allows markdown newlines to display.
           - overflowWrap ensures long words/URLs don't poke out of the bubble.
           - The CSS block at bottom forces list markers INSIDE the bubble. */}
        <div
          className="markdown-container"
          style={{ whiteSpace: "pre-wrap", lineHeight: 1.55, maxWidth: 420, textAlign: 'left', overflowWrap: "anywhere" }}
        >
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function Typing({ theme }) {
    const chatStyles = chat(theme);
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", padding: "8px 4px", color: theme === 'light' ? "#64748b" : "#94a3b8" }}>
      <div style={chatStyles.typingDot} />
      <div style={{...chatStyles.typingDot, animationDelay: '0.2s'}} />
      <div style={{...chatStyles.typingDot, animationDelay: '0.4s'}}/>
      <span style={{ fontSize: 12 }}>PetSpace is typing…</span>
    </div>
  );
}

/* ---------- Shared bits ---------- */

const Field = ({ label, children, theme }) => {
  return (
    <label style={{ display: "grid", gap: 8 }}>
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: theme === 'light' ? "#0f172a" : "#f8fafc",
          textAlign: "center",
        }}
      >
        {label}
      </span>
      {children}
    </label>
  );
};

const ResultCard = ({ icon, title, html, theme }) => {
    const styles = st(theme);
    return (
      <section style={styles.resultCard}>
        <div style={styles.resultHeader}>
          <div style={styles.resultIcon}>{icon}</div>
          <h3 style={styles.resultTitle}>{title}</h3>
        </div>
        <div style={styles.resultBody} dangerouslySetInnerHTML={{ __html: html }} />
      </section>
    );
};

const InitialPlaceholder = ({ theme }) => {
    const styles = st(theme);
    return (
        <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>✨</div>
            <p style={styles.placeholderText}>
                Your personalized pet care plan will appear here.
            </p>
        </div>
    );
};

// --- MODIFICATION: EmptyHint component restored ---
const EmptyHint = ({ theme }) => {
    const styles = st(theme);
    return (
      <div style={styles.empty}>
        <div style={styles.emptyBadge}>Tip</div>
        <p style={{ margin: 0, textAlign: "center" }}>
          Try breeds like <b>Labrador Retriever</b>, <b>German Shepherd</b>, or <b>Beagle</b>.
        </p>
      </div>
    );
};

const Loader = ({ theme }) => {
    const styles = st(theme);
    return (
      <div style={styles.loaderWrap}>
        <div style={styles.loaderBar} />
      </div>
    );
};

/* ---------- Styles ---------- */

const st = (theme = 'light') => ({
  page: {
    height: "100vh",
    background: theme === 'light' ? "#f6f7fb" : "#0f172a",
    padding: "24px 16px",
    paddingRight: "500px",
    overflowY: "hidden",
  },
  themeSwitch: {
      padding: 0,
      paddingLeft: 1,
      position: 'absolute',
      top: 20,
      left: 20,
      width: 44,
      height: 44,
      borderRadius: 12,
      border: 'none',
      background: theme === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      cursor: 'pointer',
      backdropFilter: 'blur(8px)',
      zIndex: 100,
  },
  container: {
    width: "calc(100vw - 540px)",
    height: "100%",
    margin: "0",
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
  },
  header: {
    position: 'relative',
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
    textAlign: "center",
  },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 14,
    background: "#4f46e5",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontWeight: 800,
    boxShadow: "0 12px 28px rgba(79,70,229,.35)",
  },
  title: { margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: -0.2, color: theme === 'light' ? "#0f172a" : "#f8fafc" },
  subtitle: { margin: 0, color: theme === 'light' ? "#64748b" : "#94a3b8", fontSize: 13 },

  card: {
    position: 'relative',
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: theme === 'light' ? "#fff" : "#1e293b",
    border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#334155'}`,
    borderRadius: 20,
    boxShadow: "0 24px 60px rgba(2,6,23,.06)",
    padding: 15,
    paddingTop: 20,
    overflowY: "auto",
    minHeight: 0,
  },
  
  divider: {
    borderBottom: `1px dotted ${theme === 'light' ? '#9f9f9fff' : '#334155'}`,
    paddingTop: 16,
    marginBottom: 20,
    width: '100%',
    alignSelf: 'center',
  },

  cardHead: { marginBottom: 30, textAlign: "center" },
  cardTitle: { margin: 0, fontSize: 22, fontWeight: 800, color: theme === 'light' ? "#0f172a" : "#f8fafc" },
  cardHint: { margin: 0, color: theme === 'light' ? "#64748b" : "#94a3b8", fontSize: 13 },

  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 },

  input: {
    height: 44,
    borderRadius: 12,
    border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#475569'}`,
    background: theme === 'light' ? "#f1f5f9" : "#334155",
    padding: "0 12px",
    outline: "none",
    color: theme === 'light' ? "#0f172a" : "#f8fafc",
  },

  button: {
    height: 44,
    borderRadius: 14,
    border: "none",
    padding: "0 20px",
    background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
    color: "#fff",
    fontWeight: 800,
    letterSpacing: 0.3,
    boxShadow: "0 14px 28px rgba(79,70,229,.35)",
    cursor: 'pointer',
  },

  actionRow: {
    gridColumn: "1 / -1",
    marginTop: 20,
    display: "flex",
    justifyContent: "center",
  },
  buttonFull: {
    width: "80%",
    maxWidth: 520,
    minWidth: 260,
    height: 48,
    borderRadius: 12,
  },
  errorInline: {
    gridColumn: "1 / -1",
    textAlign: "center",
    color: "#ef4444",
    fontSize: 13,
    marginTop: 6,
  },

  loaderWrap: { height: 10, background: theme === 'light' ? "#eef2ff" : "#334155", borderRadius: 999, overflow: "hidden" },
  loaderBar: {
    height: "100%",
    width: "35%",
    borderRadius: 999,
    background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
    animation: "slide 1.1s infinite",
  },

  resultsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
    marginTop: 14,
    alignItems: "stretch",
  },

  resultCard: {
    background: theme === 'light' ? "#fff" : "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    boxShadow: "0 16px 34px rgba(2,6,23,.06)",
    padding: 16,
    paddingLeft: 35,
    border: `1px dashed ${theme === 'light' ? 'grey' : '#475569'}`,
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },
  resultHeader: {
    display: "flex",
    alignItems: "left",
    justifyContent: "center",
    gap: 5,
    marginBottom: 10,
  },
  resultIcon: { width: 30, height: 30, borderRadius: 8, display: "grid", placeItems: "center", background: theme === 'light' ? "#f1f5ff" : "#334155" },
  resultTitle: { margin: 0, fontSize: 16, color: theme === 'light' ? "#000" : "#fff" },
  resultBody: {
    color: theme === 'light' ? "#334155" : "#cbd5e1",
    fontSize: 14,
    lineHeight: 1.7,
    textAlign: "left",
    flex: 1,
  },

  placeholder: {
    padding: '40px 20px',
    background: theme === 'light' ? "#f8fafc" : "rgba(255, 255, 255, 0.05)",
    border: `1px dashed ${theme === 'light' ? '#e5e7eb' : '#475569'}`,
    borderRadius: 16,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  placeholderIcon: {
      width: 60,
      height: 60,
      borderRadius: '50%',
      background: theme === 'light' ? '#eef2ff' : 'rgba(79, 70, 229, 0.2)',
      display: 'grid',
      placeItems: 'center',
      fontSize: 28,
      color: '#4f46e5'
  },
  placeholderText: {
      margin: 0,
      color: theme === 'light' ? '#64748b' : '#94a3b8',
      fontSize: 15,
  },

  // --- MODIFICATION: EmptyHint styles restored ---
  empty: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    background: theme === 'light' ? "#f8fafc" : "rgba(255, 255, 255, 0.05)",
    border: `1px dashed ${theme === 'light' ? '#e5e7eb' : '#475569'}`,
    padding: 12,
    borderRadius: 12,
    color: theme === 'light' ? "#475569" : "#94a3b8",
    fontSize: 14,
    textAlign: "center",
  },
  emptyBadge: {
    fontSize: 12,
    fontWeight: 800,
    color: "#4338ca",
    background: "#eef2ff",
    padding: "4px 8px",
    borderRadius: 999,
    boxShadow: "inset 0 0 0 1px #c7d2fe",
  },
});

const chat = (theme = 'light') => ({
  box: {
    position: "fixed",
    right: 40,
    top: 24,
    bottom: 24,
    width: 450,
    zIndex: 50,
    background: theme === 'light' ? "#fff" : "#1e293b",
    border: `1px solid ${theme === 'light' ? '#eef2ff' : '#334155'}`,
    borderRadius: 18,
    boxShadow: "0 16px 40px rgba(2,6,23,.06)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    color: theme === 'light' ? "#0f172a" : "#f8fafc"
  },
  head: {
    padding: "14px 14px 10px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    borderBottom: `1px solid ${theme === 'light' ? '#eef2ff' : '#334155'}`,
    background: theme === 'light' ? "#fff" : "#1e293b",
  },
  dot: { width: 10, height: 10, borderRadius: 20, background: "#22c55e", boxShadow: "0 0 0 3px #dcfce7" },
  hTitle: { fontWeight: 800, letterSpacing: -0.2 },
  hSub: { fontSize: 12, color: theme === 'light' ? "#64748b" : "#94a3b8" },

  chips: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
    marginTop: "20px",
    padding: "12px",
    flexWrap: "wrap",
    background: theme === 'light' ? "#fafafa" : "#192333",
  },
  chip: { border: `1px dashed ${theme === 'light' ? 'grey' : '#475569'}`, background: theme === 'light' ? "#ffffff" : "#334155", color: theme === 'light' ? "#0f172a" : "#f8fafc", borderRadius: 999, padding: "6px 10px", fontSize: 12, cursor: "pointer" },

  stream: { padding: "10px 12px 6px", overflowY: "auto", flex: 1, background: theme === 'light' ? "#fff" : "#1e293b" },

  bubble: { padding: 12, borderRadius: 18, boxShadow: "0 4px 14px rgba(2,6,23,.06)", margin: "6px 0", background: theme === 'light' ? "#ffffff" : "#334155", color: theme === 'light' ? "#0f172a" : "#f8fafc", border: `1px solid ${theme === 'light' ? '#eef2ff' : '#475569'}` },

  composer: { borderTop: `1px solid ${theme === 'light' ? '#eef2ff' : '#334155'}`, padding: 10, display: "grid", gap: 8, background: theme === 'light' ? "#fff" : "#1e293b" },

  row: { display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 8, alignItems: "center" },

  attachBtn: {
    padding: 0,
    paddingLeft: 1,
    height: 44,
    width: 44,
    borderRadius: 12,
    border: `2px solid ${theme === 'light' ? 'grey' : '#475569'}`,
    background: theme === 'light' ? "#ffffff" : "#334155",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    boxShadow: "0 6px 14px rgba(2,6,23,.06)",
    lineHeight: 0,
  },

  textarea: {
    height: 44,
    maxHeight: 140,
    borderRadius: 12,
    border: `2px solid ${theme === 'light' ? 'grey' : '#475569'}`,
    padding: "10px 12px",
    outline: "none",
    resize: "vertical",
    background: theme === 'light' ? "#ffffff" : "#334155",
    color: theme === 'light' ? "#0f172a" : "#f8fafc"
  },

  sendBtn: {
    padding: 0,
    paddingLeft: 1,
    height: 44,
    width: 44,
    borderRadius: 12,
    border: "none",
    background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 12px 24px rgba(79,70,229,.35)",
    lineHeight: 0,
  },

  preview: { position: "relative", border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#475569'}`, borderRadius: 12, overflow: "hidden", maxHeight: 160 },
  previewImg: { width: "100%", display: "block" },
  previewClose: {
    padding: 0,
    paddingLeft: 1,
    position: "absolute",
    top: 6,
    right: 6,
    border: "none",
    borderRadius: '50%',
    background: "rgba(15,23,42,0.75)",
    color: "#fff",
    width: 24,
    height: 24,
    cursor: "pointer",
    display: 'grid',
    placeItems: 'center',
    lineHeight: 0,
    fontSize: 14,
  },
  typingDot: { width: 8, height: 8, borderRadius: 40, background: theme === 'light' ? "#c7d2fe" : "#4f46e5", animation: "pop 1.2s infinite ease-in-out" },
});

/* tiny keyframes */
const style = document.createElement("style");
style.innerHTML = `
@keyframes slide { 0%{transform:translateX(-60%)} 50%{transform:translateX(10%)} 100%{transform:translateX(120%)} }
@keyframes pop { 0%{opacity:.3; transform:scale(.9)} 50%{opacity:1; transform:scale(1)} 100%{opacity:.3; transform:scale(.9)} }
/* --- STYLE FIX FOR MARKDOWN --- */
/* Reset + general safety for chat markdown layout */
.markdown-container{max-width:100%;word-break:break-word;overflow-wrap:anywhere;}
/* UL bullets (your original rules kept) */
.markdown-container ul {
  margin: 0;
  padding-left: 1.5em;
  text-align: left;
}
/* >>> NEW: OL numbered lists kept INSIDE the bubble <<< */
.markdown-container ol {
  margin: 0;                 /* remove default UA margin that pushes left */
  padding-left: 0;           /* cancel extra indent so numbers start at bubble padding */
  list-style: decimal;       /* explicit decimal markers */
  list-style-position: inside; /* <-- keeps "1., 2., 3." INSIDE the bubble */
}
/* Spacing and inline paragraph behavior so markers stay aligned */
.markdown-container p {
  margin-top: 0;
  margin-bottom: 0.5em;
}
.markdown-container p:last-child {
  margin-bottom: 0;
}
.markdown-container li > p {
  display: inline;
}
.markdown-container li {
  margin-bottom: 0.5em;
  padding-left: .25rem;      /* tiny breathing room between number and text */
}
/* Optional: prevent deep nested lists from drifting left */
.markdown-container li > ol,
.markdown-container li > ul{
  margin-top: .25em;
  margin-bottom: .25em;
  padding-left: 1.25em;      /* nested lists indent inside the bubble */
}
/* You can switch to a "hanging indent" style by commenting the inside-position rule above
   and enabling the following two lines:
   .markdown-container ol{list-style-position:outside;}
   .markdown-container ol > li{ text-indent:-1.25em; padding-left:1.25em; }
*/
`;
document.head.appendChild(style);
