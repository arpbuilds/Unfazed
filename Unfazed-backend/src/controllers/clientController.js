const Client = require("../models/Client");
const Session = require("../models/Session");

// @desc    List all clients for the authenticated therapist (with optional search/status filter)
// @route   GET /api/clients?search=&status=
// @access  Private
const getClients = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = { therapist: req.therapist._id };

    if (status && status !== "all") {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const clients = await Client.find(filter).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, clients });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single client by ID (with their session history)
// @route   GET /api/clients/:id
// @access  Private
const getClientById = async (req, res, next) => {
  try {
    const client = await Client.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!client) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" });
    }

    const sessions = await Session.find({
      therapist: req.therapist._id,
      clientEmail: client.email,
    }).sort({ date: -1, startTime: -1 });

    res.status(200).json({ success: true, client, sessions });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a client manually
// @route   POST /api/clients
// @access  Private
const createClient = async (req, res, next) => {
  try {
    const { name, email, phone, status, tags, intakeNotes, emergencyContact } =
      req.body;

    if (!name || !email) {
      return res
        .status(400)
        .json({ success: false, message: "Name and email are required" });
    }

    const existing = await Client.findOne({
      therapist: req.therapist._id,
      email: email.toLowerCase(),
    });
    if (existing) {
      return res
        .status(409)
        .json({
          success: false,
          message: "Client with this email already exists",
        });
    }

    const client = await Client.create({
      therapist: req.therapist._id,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || "",
      status: status || "active",
      source: "manual",
      tags: Array.isArray(tags) ? tags : [],
      intakeNotes: intakeNotes || "",
      emergencyContact: emergencyContact || { name: "", phone: "" },
    });

    res.status(201).json({ success: true, client });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a client record
// @route   PUT /api/clients/:id
// @access  Private
const updateClient = async (req, res, next) => {
  try {
    const { name, phone, status, tags, intakeNotes, emergencyContact } =
      req.body;

    const client = await Client.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!client) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" });
    }

    if (name !== undefined) client.name = name.trim();
    if (phone !== undefined) client.phone = phone.trim();
    if (status !== undefined) client.status = status;
    if (Array.isArray(tags)) client.tags = tags;
    if (intakeNotes !== undefined) client.intakeNotes = intakeNotes;
    if (emergencyContact !== undefined)
      client.emergencyContact = emergencyContact;

    await client.save();

    res.status(200).json({ success: true, client });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a client record
// @route   DELETE /api/clients/:id
// @access  Private
const deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!client) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" });
    }

    res.status(200).json({ success: true, message: "Client deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
};
