import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";
import useEntitlement from "../../hooks/useEntitlement";
import UpgradeBanner from "../../components/common/UpgradeBanner";

const NOTE_TYPES = [
  { value: "progress", label: "Progress" },
  { value: "SOAP", label: "SOAP" },
  { value: "DAP", label: "DAP" },
  { value: "general", label: "General" },
];

const TEMPLATES = {
  SOAP: `<h3>Subjective</h3><p></p><h3>Objective</h3><p></p><h3>Assessment</h3><p></p><h3>Plan</h3><p></p>`,
  DAP: `<h3>Data</h3><p></p><h3>Assessment</h3><p></p><h3>Plan</h3><p></p>`,
  progress: `<h3>Session Focus</h3><p></p><h3>Key Takeaways</h3><ul><li></li></ul><h3>Homework / Next Steps</h3><p></p>`,
  general: `<p></p>`,
};

const TYPE_STYLES = {
  SOAP: "bg-indigo-50 text-indigo-700 border-indigo-200",
  DAP: "bg-purple-50 text-purple-700 border-purple-200",
  progress: "bg-emerald-50 text-emerald-700 border-emerald-200",
  general: "bg-slate-100 text-slate-600 border-slate-200",
};

const Notes = () => {
  const { therapist, logout } = useAuth();
  const { canUse } = useEntitlement();
  const [notes, setNotes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // Editor state
  const [activeNoteId, setActiveNoteId] = useState(null); // null = creating new note
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("");
  const [noteType, setNoteType] = useState("progress");
  const [visibility, setVisibility] = useState("private");
  const [tags, setTags] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [upgradeMsg, setUpgradeMsg] = useState("");

  const editor = useEditor({
    extensions: [StarterKit],
    content: TEMPLATES.progress,
    editorProps: {
      attributes: {
        class:
          "min-h-[240px] max-w-none p-4 focus:outline-none text-sm text-slate-800 leading-relaxed [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-slate-900 [&_h3]:mt-3 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600",
      },
    },
  });

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get("/notes", {
        params: {
          ...(clientFilter && { clientId: clientFilter }),
          ...(typeFilter !== "all" && { noteType: typeFilter }),
          ...(search.trim() && { search: search.trim() }),
        },
      });
      setNotes(data.notes || []);
    } catch {
      setFeedback({ type: "error", message: "Failed to load notes." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadClients = async () => {
      try {
        const { data } = await axiosInstance.get("/clients");
        setClients(data.clients || []);
        if (data.clients?.length > 0 && !clientId) {
          setClientId(data.clients[0]._id);
        }
      } catch {
        // ignore silently if no clients yet
      }
    };
    loadClients();
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [clientFilter, typeFilter]);

  const handleNewNote = () => {
    setActiveNoteId(null);
    setTitle("");
    setNoteType("progress");
    setVisibility("private");
    setTags("");
    setUpgradeMsg("");
    if (clients.length > 0) setClientId(clients[0]._id);
    editor?.commands.setContent(TEMPLATES.progress);
    setFeedback({ type: "", message: "" });
  };

  const handleSelectNote = (note) => {
    setActiveNoteId(note._id);
    setTitle(note.title || "");
    setClientId(note.client?._id || "");
    setNoteType(note.noteType || "progress");
    setVisibility(note.visibility || "private");
    setTags((note.tags || []).join(", "));
    setUpgradeMsg("");
    editor?.commands.setContent(note.content || "");
    setFeedback({ type: "", message: "" });
  };

  const applyTemplate = (type) => {
    if (["SOAP", "DAP"].includes(type) && !canUse("structuredNoteTemplates")) {
      setUpgradeMsg(
        "SOAP & DAP structured templates are available on the Pro plan and above."
      );
      return;
    }
    setUpgradeMsg("");
    setNoteType(type);
    if (!activeNoteId && editor) {
      editor.commands.setContent(TEMPLATES[type] || "<p></p>");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!clientId) {
      setFeedback({ type: "error", message: "Please select a client first." });
      return;
    }
    setSaving(true);
    setFeedback({ type: "", message: "" });
    setUpgradeMsg("");

    const payload = {
      clientId,
      title: title.trim(),
      noteType,
      visibility,
      content: editor?.getHTML() || "",
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (activeNoteId) {
        const { data } = await axiosInstance.put(
          `/notes/${activeNoteId}`,
          payload
        );
        setFeedback({ type: "success", message: "Note updated." });
        setNotes((prev) =>
          prev.map((n) => (n._id === activeNoteId ? data.note : n))
        );
      } else {
        const { data } = await axiosInstance.post("/notes", payload);
        setActiveNoteId(data.note._id);
        setFeedback({ type: "success", message: "Note saved." });
        setNotes((prev) => [data.note, ...prev]);
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.upgradeRequired) {
        setUpgradeMsg(err.response.data.message);
      } else {
        setFeedback({
          type: "error",
          message: err.response?.data?.message || "Failed to save note.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!activeNoteId || !window.confirm("Delete this note permanently?"))
      return;
    try {
      await axiosInstance.delete(`/notes/${activeNoteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== activeNoteId));
      handleNewNote();
      setFeedback({ type: "success", message: "Note deleted." });
    } catch {
      setFeedback({ type: "error", message: "Failed to delete note." });
    }
  };

  const toolbarBtn = (isActive) =>
    `px-2.5 py-1 rounded text-xs font-medium border cursor-pointer ${
      isActive
        ? "bg-slate-900 text-white border-slate-900"
        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Session Notes</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Profile
          </Link>
          <Link
            to="/schedule"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Schedule
          </Link>
          <Link
            to="/clients"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Clients
          </Link>
          <Link
            to="/notes"
            className="text-sm font-medium text-slate-900 underline"
          >
            Notes
          </Link>
          <Link
            to="/payments"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Payments
          </Link>
          <Link
            to="/analytics"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Analytics
          </Link>
          {therapist?.slug && (
            <Link
              to={`/${therapist.slug}`}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Public Page
            </Link>
          )}
          <button
            onClick={logout}
            className="text-sm rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar: Note list & filters */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Your Notes</h2>
            <button
              onClick={handleNewNote}
              className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              + New Note
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchNotes();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Go
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-700"
            >
              <option value="">All clients</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-700"
            >
              <option value="all">All types</option>
              {NOTE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500">Loading notes...</p>
          ) : notes.length === 0 ? (
            <p className="text-xs text-slate-500">
              No notes yet. Write your first one →
            </p>
          ) : (
            <div className="divide-y divide-slate-200 max-h-[480px] overflow-y-auto">
              {notes.map((n) => (
                <button
                  key={n._id}
                  onClick={() => handleSelectNote(n)}
                  className={`w-full text-left py-3 px-2 rounded-lg hover:bg-slate-50 cursor-pointer ${
                    activeNoteId === n._id ? "bg-slate-100" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {n.title}
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      {n.visibility === "shared" && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium border bg-emerald-50 text-emerald-700 border-emerald-200">
                          Shared
                        </span>
                      )}
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                          TYPE_STYLES[n.noteType] || TYPE_STYLES.general
                        }`}
                      >
                        {n.noteType}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {n.client?.name || "Unknown client"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Main Editor */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                {activeNoteId ? "Edit Session Note" : "New Session Note"}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {NOTE_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => applyTemplate(t.value)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                      noteType === t.value
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-300 hover:border-slate-900"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <UpgradeBanner
              message={upgradeMsg}
              onClose={() => setUpgradeMsg("")}
            />

            {feedback.message && (
              <div
                className={`p-3 rounded-lg text-sm border ${
                  feedback.type === "success"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }`}
              >
                {feedback.message}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Client
                </label>
                <select
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="" disabled>
                    Select a client...
                  </option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Note Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Session 1 — Anxiety Intake"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                placeholder="CBT, follow-up, breathing"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-600 mr-1">
                Visibility:
              </span>
              <button
                type="button"
                onClick={() => setVisibility("private")}
                className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                  visibility === "private"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-300 hover:border-slate-900"
                }`}
              >
                Private (Therapist Only)
              </button>
              <button
                type="button"
                onClick={() => setVisibility("shared")}
                className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                  visibility === "shared"
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-white text-slate-600 border-slate-300 hover:border-emerald-700"
                }`}
              >
                Shared with Client
              </button>
            </div>

            {/* TipTap Toolbar + Editor */}
            <div className="rounded-xl border border-slate-300 overflow-hidden">
              {editor && (
                <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={toolbarBtn(editor.isActive("bold"))}
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={toolbarBtn(editor.isActive("italic"))}
                  >
                    I
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor.chain().focus().toggleHeading({ level: 3 }).run()
                    }
                    className={toolbarBtn(
                      editor.isActive("heading", { level: 3 })
                    )}
                  >
                    Heading
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor.chain().focus().toggleBulletList().run()
                    }
                    className={toolbarBtn(editor.isActive("bulletList"))}
                  >
                    • List
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor.chain().focus().toggleOrderedList().run()
                    }
                    className={toolbarBtn(editor.isActive("orderedList"))}
                  >
                    1. List
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor.chain().focus().toggleBlockquote().run()
                    }
                    className={toolbarBtn(editor.isActive("blockquote"))}
                  >
                    Quote
                  </button>
                </div>
              )}
              <EditorContent editor={editor} />
            </div>

            <div className="flex items-center justify-between pt-2">
              {activeNoteId ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Delete Note
                </button>
              ) : (
                <div />
              )}
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 text-white px-5 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {saving
                  ? "Saving..."
                  : activeNoteId
                  ? "Update Note"
                  : "Save Note"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default Notes;