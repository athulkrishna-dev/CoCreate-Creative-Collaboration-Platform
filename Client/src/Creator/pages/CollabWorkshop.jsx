import { useState, useRef, useEffect } from "react";
import styles from "./CollabWorkshop.module.css";
import axios from "axios";
import { useParams } from "react-router-dom";

const FILE_ICONS = {
  image: "🖼",
  audio: "🎵",
  video: "🎬",
  pdf: "📄",
  zip: "🗜",
  other: "📎",
};

function getFileType(file) {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type.startsWith("video/")) return "video";
  if (file.type === "application/pdf") return "pdf";
  if (file.type.includes("zip") || file.type.includes("compressed")) return "zip";
  return "other";
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function GrainOverlay() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const draw = () => {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = v; d[i + 1] = v; d[i + 2] = v;
        d[i + 3] = Math.random() < 0.5 ? 16 : 0;
      }
      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvasRef} className={styles.grain} />;
}

function AttachmentPreview({ files, onRemove }) {
  if (!files.length) return null;
  return (
    <div className={styles.attachPreview}>
      {files.map((f, i) => (
        <div key={i} className={styles.attachChip}>
          <span className={styles.attachChipIcon}>{FILE_ICONS[getFileType(f)]}</span>
          <div className={styles.attachChipInfo}>
            <span className={styles.attachChipName}>{f.name}</span>
            <span className={styles.attachChipSize}>{formatBytes(f.size)}</span>
          </div>
          <button className={styles.attachChipRemove} onClick={() => onRemove(i)}>✕</button>
        </div>
      ))}
    </div>
  );
}

function FileBubble({ file }) {
  const type = file.fileType;
  const isImage = type === "image";
  return (
    <div className={styles.fileBubble}>
      {isImage ? (
        <div className={styles.fileBubbleImage}>
          <img src={file.previewUrl} alt={file.name} className={styles.fileBubbleImg} />
          <div className={styles.fileBubbleImageMeta}>
            <span className={styles.fileBubbleName}>{file.name}</span>
            <span className={styles.fileBubbleSize}>{formatBytes(file.size)}</span>
          </div>
        </div>
      ) : (
        <div className={styles.fileBubbleGeneric}>
          <span className={styles.fileBubbleIcon}>{FILE_ICONS[type]}</span>
          <div className={styles.fileBubbleMeta}>
            <span className={styles.fileBubbleName}>{file.name}</span>
            <span className={styles.fileBubbleSize}>{formatBytes(file.size)}</span>
          </div>
          <span className={styles.fileBubbleDownload}>↓</span>
        </div>
      )}
    </div>
  );
}

function SubmitModal({ collaborator, onClose, onConfirm }) {
  const [submitFiles, setSubmitFiles] = useState([]);
  const [note, setNote] = useState("");
  const dropRef = useRef(null);
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const addFiles = (incoming) => {
    setSubmitFiles((prev) => [...prev, ...Array.from(incoming)]);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalGlow} />
        <h2 className={styles.modalTitle}>Submit Your Work</h2>
        <p className={styles.modalBody}>
          Upload your deliverables below. <strong>{collaborator}</strong> will be notified
          to review and mark this collaboration complete.
        </p>

        <div
          ref={dropRef}
          className={`${styles.dropZone} ${dragging ? styles.dropZoneActive : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className={styles.fileInputHidden}
            onChange={(e) => addFiles(e.target.files)}
          />
          <span className={styles.dropZoneIcon}>↑</span>
          <span className={styles.dropZoneText}>
            {dragging ? "Release to attach" : "Drag & drop files or click to browse"}
          </span>
          <span className={styles.dropZoneHint}>Images, audio, PDF, ZIP — any format</span>
        </div>

        {submitFiles.length > 0 && (
          <div className={styles.submitFileList}>
            {submitFiles.map((f, i) => (
              <div key={i} className={styles.submitFileRow}>
                <span className={styles.submitFileIcon}>{FILE_ICONS[getFileType(f)]}</span>
                <span className={styles.submitFileName}>{f.name}</span>
                <span className={styles.submitFileSize}>{formatBytes(f.size)}</span>
                <button
                  className={styles.submitFileRemove}
                  onClick={() => setSubmitFiles((prev) => prev.filter((_, j) => j !== i))}
                >✕</button>
              </div>
            ))}
          </div>
        )}

        <textarea
          className={styles.submitNote}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a handoff note for your collaborator (optional)…"
          rows={3}
        />

        <div className={styles.modalActions}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            className={`${styles.confirmBtn} ${!submitFiles.length ? styles.confirmBtnDisabled : ""}`}
            onClick={() => onConfirm({ files: submitFiles, note })}
            disabled={!submitFiles.length}
          >
            Submit Work
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────
export default function CollabWorkshop() {
  const { requestId } = useParams();

  const [project, setProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadMessages = async () => {
    try {
      const res = await axios.get(`/api/workshop/messages/${requestId}`);
      const mapped = res.data.map((m) => ({
        ...m,
        id: m._id,
        from: m.sender_role === "creator" ? "you" : "other",
        text: m.message,
        time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        files: m.files?.map((f) => ({
          ...f,
          fileType: f.type?.startsWith("image/") ? "image" : "other",
          previewUrl: `http://localhost:5000${f.url}`,
        })),
      }));
      setMessages(mapped);
      // restore submitted state if already submitted
      const alreadySubmitted = res.data.some(m => m.isSubmission === true && m.sender_role === "creator");
      if (alreadySubmitted) setSubmitted(true);
    } catch (err) {
      console.error("messages fetch failed:", err.response?.status, err.response?.data);
    }
  };

  useEffect(() => {
    axios.get(`/api/workshop/${requestId}`)
      .then((res) => setProject(res.data))
      .catch((err) => console.error("project fetch failed:", err.response?.status, err.response?.data));
    loadMessages();
  }, [requestId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addAttachments = (files) => {
    setAttachments((prev) => [...prev, ...Array.from(files)]);
  };

  const removeAttachment = (i) => {
    setAttachments((prev) => prev.filter((_, j) => j !== i));
  };

  const sendMessage = async () => {
    if (!input.trim() && !attachments.length) return;
    const formData = new FormData();
    formData.append("request_id", requestId);
    formData.append("sender_id", sessionStorage.getItem("crid"));
    formData.append("sender_role", "creator");
    formData.append("message", input);
    formData.append("isSubmission", "false");
    attachments.forEach((file) => formData.append("files", file));

    await axios.post("/api/workshop/send", formData);
    loadMessages();
    setInput("");
    setAttachments([]);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  // ✅ saves to backend with isSubmission: true so collaborator can see it
  const handleConfirmSubmit = async ({ files, note }) => {
  try {
    const formData = new FormData();
    formData.append("request_id", requestId);
    formData.append("sender_id", sessionStorage.getItem("crid"));
    formData.append("sender_role", "creator");
    formData.append("message", note || "📎 Work submitted for review.");
    formData.append("isSubmission", "true");
    files.forEach((file) => formData.append("files", file));

    const res = await axios.post("http://localhost:5000/api/workshop/send", formData);
    console.log("submit response:", res.data)
    setSubmitted(true);
    setShowModal(false);
    loadMessages();
  } catch (err) {
    console.error("submit error:", err.response?.data) // 👈 this will show exact backend error
  }
};

  if (!project) return <div>Loading workspace...</div>;

  return (
    <div className={styles.root}>
      <GrainOverlay />

      <header className={styles.header}>
        <div className={styles.eyebrow}>Collaboration Workshop · CREO</div>
        <h1 className={styles.projectTitle}>{project.title}</h1>
        <p className={styles.collabLine}>Ongoing Collaboration</p>
        <div className={styles.metaRow}>
          <div className={styles.party}>
            <span className={styles.partyRole}>Creator</span>
            <span className={styles.partyName}>{project.creator}</span>
          </div>
          <span className={styles.sep}>✕</span>
          <div className={styles.party}>
            <span className={styles.partyRole}>Collaborator</span>
            <span className={styles.partyName}>{project.collaborator}</span>
          </div>
          <span className={styles.statusBadge}>
            <span className={styles.statusDot} />
            {project.status}
          </span>
        </div>
        <div className={styles.headerRule} />
      </header>

      <main className={styles.body}>
        <section className={styles.leftPanel}>
          <div className={styles.panelHead}>
            <span className={styles.panelLabel}>Project Details</span>
            <div className={styles.panelRule} />
          </div>
          <div className={styles.descBlock}>
            <span className={styles.fieldLabel}>Description</span>
            <p className={styles.descText}>{project.description}</p>
          </div>
          <div className={styles.fields}>
            {[["Deadline", project.deadline], ["Budget", project.budget], ["Category", project.category]].map(([l, v]) => (
              <div key={l} className={styles.fieldRow}>
                <span className={styles.fieldLabel}>{l}</span>
                <span className={styles.fieldValue}>{v}</span>
              </div>
            ))}
          </div>
          <div className={styles.leftDecor}>
            <div className={styles.decorLineL} />
            <span className={styles.decorText}>CREO</span>
            <div className={styles.decorLineR} />
          </div>
        </section>

        <div className={styles.divider} />

        <section className={styles.rightPanel}>
          <div className={styles.panelHead}>
            <span className={styles.panelLabel}>Correspondence</span>
            <div className={styles.panelRule} />
          </div>
          <div className={styles.chatFeed}>
            {messages.map((msg) => (
              <div key={msg.id} className={`${styles.msg} ${msg.from === "you" ? styles.msgYou : styles.msgOther}`}>
                {msg.from !== "you" && <span className={styles.msgName}>{msg.name}</span>}
                {msg.isSubmission && <div className={styles.submissionTag}>Final Submission</div>}
                {msg.text && <div className={styles.bubble}>{msg.text}</div>}
                {msg.files?.length > 0 && (
                  <div className={styles.fileBubbleList}>
                    {msg.files.map((f, i) => <FileBubble key={i} file={f} />)}
                  </div>
                )}
                <span className={styles.msgTime}>{msg.time}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <AttachmentPreview files={attachments} onRemove={removeAttachment} />

          <div className={styles.inputRow}>
            <button className={styles.attachBtn} onClick={() => fileInputRef.current?.click()} title="Attach files">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66L9.41 17.41a2 2 0 01-2.83-2.83l8.49-8.48" />
              </svg>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className={styles.fileInputHidden}
              onChange={(e) => addAttachments(e.target.files)}
            />
            <textarea
              className={styles.chatInput}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Write a message…"
              rows={2}
            />
            <button className={styles.sendBtn} onClick={sendMessage}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          {!submitted ? (
            <>
              <span className={styles.footerNote}>Ready to hand off your deliverables?</span>
              <button className={styles.submitBtn} onClick={() => setShowModal(true)}>
                <span>↑</span> Submit Work
              </button>
            </>
          ) : (
            <span className={styles.submittedState}>
              <span className={styles.submittedIcon}>✓</span>
              Work submitted — awaiting collaborator review
            </span>
          )}
        </div>
      </footer>

      {showModal && (
        <SubmitModal
          collaborator={project.collaborator}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirmSubmit}
        />
      )}
    </div>
  );
}