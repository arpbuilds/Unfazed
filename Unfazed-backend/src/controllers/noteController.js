const SessionNote = require("../models/SessionNote");
const Client = require("../models/Client");
const { canAccess } = require("../services/entitlementService");

// @desc    List notes for the authenticated therapist (filter by clientId, noteType, search)
// @route   GET /api/notes?clientId=&noteType=&search=
// @access  Private
const getNotes = async (req, res, next) => {
  try {
    const { clientId, noteType, search } = req.query;
    const filter = { therapist: req.therapist._id };

    if (clientId) filter.client = clientId;
    if (noteType && noteType !== "all") filter.noteType = noteType;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
    }

    const notes = await SessionNote.find(filter)
      .populate("client", "name email")
      .populate("session", "date startTime endTime")
      .sort({ updatedAt: -1 });

    res.status(200).json({ success: true, notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single note by ID
// @route   GET /api/notes/:id
// @access  Private
const getNoteById = async (req, res, next) => {
  try {
    const note = await SessionNote.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    })
      .populate("client", "name email")
      .populate("session", "date startTime endTime");

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    res.status(200).json({ success: true, note });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new session note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res, next) => {
  try {
    const { clientId, sessionId, title, noteType, content, tags, visibility } =
      req.body;

    if (!clientId || !title) {
      return res.status(400).json({
        success: false,
        message: "clientId and title are required",
      });
    }

    if (["SOAP", "DAP"].includes(noteType)) {
      const access = await canAccess(
        req.therapist._id,
        "structuredNoteTemplates",
      );
      if (!access.allowed) {
        return res.status(403).json({
          success: false,
          upgradeRequired: true,
          featureKey: "structuredNoteTemplates",
          message: access.reason,
        });
      }
    }

    const client = await Client.findOne({
      _id: clientId,
      therapist: req.therapist._id,
    });
    if (!client) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" });
    }

    const note = await SessionNote.create({
      therapist: req.therapist._id,
      client: client._id,
      session: sessionId || null,
      title: title.trim(),
      noteType: noteType || "progress",
      content: content || "",
      tags: Array.isArray(tags) ? tags : [],
      visibility: visibility === "shared" ? "shared" : "private",
    });

    const populated = await SessionNote.findById(note._id)
      .populate("client", "name email")
      .populate("session", "date startTime endTime");

    res.status(201).json({ success: true, note: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a session note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res, next) => {
  try {
    const { title, noteType, content, tags, isLocked, visibility } = req.body;

    const note = await SessionNote.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    if (["SOAP", "DAP"].includes(noteType)) {
      const access = await canAccess(
        req.therapist._id,
        "structuredNoteTemplates",
      );
      if (!access.allowed) {
        return res.status(403).json({
          success: false,
          upgradeRequired: true,
          featureKey: "structuredNoteTemplates",
          message: access.reason,
        });
      }
    }

    if (title !== undefined) note.title = title.trim();
    if (noteType !== undefined) note.noteType = noteType;
    if (content !== undefined) note.content = content;
    if (Array.isArray(tags)) note.tags = tags;
    if (isLocked !== undefined) note.isLocked = isLocked;
    if (visibility === "private" || visibility === "shared") {
      note.visibility = visibility;
    }

    await note.save();

    const populated = await SessionNote.findById(note._id)
      .populate("client", "name email")
      .populate("session", "date startTime endTime");

    res.status(200).json({ success: true, note: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a session note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res, next) => {
  try {
    const note = await SessionNote.findOneAndDelete({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    res.status(200).json({ success: true, message: "Note deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
};
