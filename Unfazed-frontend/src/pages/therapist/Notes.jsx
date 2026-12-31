import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Layout from "../../components/common/Layout";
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
  SOAP: "bg-[#EBF1EE] text-[#1E3A34]",
  DAP: "bg-[#FDF3E3] text-[#9A5B13]",
  progress: "bg-[#E6F4EE] text-[#176044]",
  general: "bg-[#EFEFEA] text-[#5C6660]",
};

const Notes = () => {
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
          "min-h-[260px] max-w-none p-5 focus:outline-none text-sm text-[#1E2421] leading-relaxed [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-[#1E3A34] [&_h3]:mt-4 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-[#3F6A5A] [&_blockquote]:pl-3.5 [&_blockquote]:italic [&_blockquote]:text-[#5C6660]",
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
        "SOAP & DAP structured templates are available on the Pro plan and above.",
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
          payload,
        );
        setFeedback({ type: "success", message: "Note updated." });
        setNotes((prev) =>
          prev.map((n) => (n._id === activeNoteId ? data.note : n)),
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
    `px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
      isActive
        ? "bg-[#1E3A34] text-white border-[#1E3A34]"
        : "bg-white text-[#1E2421] border-[#E5E7E2] hover:bg-[#EBF1EE] hover:text-[#1E3A34]"
    }`;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
              Session Notes
            </h1>
            <p className="text-sm text-[#5C6660] mt-1">
              Keep private clinical notes or share takeaways directly with
              clients.
            </p>
          </div>
          <button
            onClick={handleNewNote}
            className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer self-start"
          >
            + New Note
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Sidebar: Note list & filters */}
          <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-4 sm:p-5 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
              Your Notes
            </h2>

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
                className="flex-1 min-w-0 rounded-xl border border-[#E5E7E2] bg-white px-3 py-1.5 text-xs text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
              />
              <button
                type="submit"
                className="border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E2421] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              >
                Go
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
                className="rounded-xl border border-[#E5E7E2] bg-white px-2.5 py-1.5 text-xs text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
                className="rounded-xl border border-[#E5E7E2] bg-white px-2.5 py-1.5 text-xs text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
              <div className="py-8 text-center text-[#5C6660]">
                <div className="inline-block w-5 h-5 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
                <p className="text-xs">Loading notes...</p>
              </div>
            ) : notes.length === 0 ? (
              <div className="py-8 text-center rounded-xl bg-[#F7F7F4]/70 border border-dashed border-[#E5E7E2] px-3">
                <p className="text-xs font-medium text-[#1E2421]">
                  No notes yet
                </p>
                <p className="text-[11px] text-[#5C6660] mt-1">
                  Write your first session note using the editor.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7E2] max-h-[500px] overflow-y-auto unfazed-scroll -mx-2 px-2">
                {notes.map((n) => {
                  const isActive = activeNoteId === n._id;
                  return (
                    <button
                      key={n._id}
                      onClick={() => handleSelectNote(n)}
                      className={`w-full text-left py-3 px-3 rounded-xl transition-colors cursor-pointer ${
                        isActive ? "bg-[#EBF1EE]" : "hover:bg-[#F7F7F4]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#1E2421] truncate">
                          {n.title}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
                          {n.visibility === "shared" && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#E6F4EE] text-[#176044]">
                              Shared
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                              TYPE_STYLES[n.noteType] || TYPE_STYLES.general
                            }`}
                          >
                            {n.noteType}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-[#5C6660] mt-1 truncate">
                        {n.client?.name || "Unknown client"}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Main Editor */}
          <section className="lg:col-span-2 rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 sm:p-7">
            <form onSubmit={handleSave} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
                  {activeNoteId ? "Edit Session Note" : "New Session Note"}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {NOTE_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => applyTemplate(t.value)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        noteType === t.value
                          ? "bg-[#1E3A34] text-white border-[#1E3A34]"
                          : "bg-white text-[#5C6660] border-[#E5E7E2] hover:border-[#3F6A5A] hover:text-[#1E3A34]"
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
                  className={`p-3.5 rounded-xl text-sm border ${
                    feedback.type === "success"
                      ? "bg-[#E6F4EE] text-[#176044] border-[#CBE6D9]"
                      : "bg-[#FDECEC] text-[#9E2A2B] border-[#F5CECE]"
                  }`}
                >
                  {feedback.message}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1.5">
                    Client
                  </label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
                  <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1.5">
                    Note Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Session 1 — Anxiety Intake"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1.5">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="CBT, follow-up, breathing"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#5C6660] uppercase tracking-wider mr-1">
                  Visibility:
                </span>
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    visibility === "private"
                      ? "bg-[#1E3A34] text-white border-[#1E3A34]"
                      : "bg-white text-[#5C6660] border-[#E5E7E2] hover:border-[#3F6A5A]"
                  }`}
                >
                  Private (Therapist Only)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility("shared")}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    visibility === "shared"
                      ? "bg-[#E6F4EE] text-[#176044] border-[#CBE6D9]"
                      : "bg-white text-[#5C6660] border-[#E5E7E2] hover:border-[#3F6A5A]"
                  }`}
                >
                  Shared with Client
                </button>
              </div>

              {/* TipTap Toolbar + Editor */}
              <div className="rounded-xl border border-[#E5E7E2] overflow-hidden focus-within:border-[#3F6A5A] focus-within:ring-2 focus-within:ring-[#3F6A5A]/15 transition-colors">
                {editor && (
                  <div className="bg-[#F7F7F4] border-b border-[#E5E7E2] px-3 py-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().toggleBold().run()}
                      className={toolbarBtn(editor.isActive("bold"))}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        editor.chain().focus().toggleItalic().run()
                      }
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
                        editor.isActive("heading", { level: 3 }),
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
                    className="rounded-xl border border-[#F5CECE] bg-[#FDECEC]/60 hover:bg-[#FDECEC] px-4 py-2 text-sm font-medium text-[#9E2A2B] transition-colors cursor-pointer"
                  >
                    Delete Note
                  </button>
                ) : (
                  <div />
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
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
        </div>
      </div>
    </Layout>
  );
};

export default Notes;
