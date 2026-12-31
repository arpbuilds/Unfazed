const Package = require('../models/Package');
const ClientPackage = require('../models/ClientPackage');
const Client = require('../models/Client');

// @desc    List packages for authenticated therapist
// @route   GET /api/packages
// @access  Private
const getPackages = async (req, res, next) => {
  try {
    const packages = await Package.find({ therapist: req.therapist._id }).sort({
      sessionCount: 1,
    });
    res.status(200).json({ success: true, packages });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a 3/6/12 session package
// @route   POST /api/packages
// @access  Private
const createPackage = async (req, res, next) => {
  try {
    const { name, sessionCount, totalPrice, validityDays, description } = req.body;

    if (!name || !sessionCount || totalPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: 'name, sessionCount (3, 6, or 12), and totalPrice are required',
      });
    }

    const pkg = await Package.create({
      therapist: req.therapist._id,
      name,
      sessionCount: Number(sessionCount),
      totalPrice: Number(totalPrice),
      validityDays: validityDays ? Number(validityDays) : 90,
      description: description || '',
    });

    res.status(201).json({ success: true, package: pkg });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a package to a client (creates ClientPackage with expiry)
// @route   POST /api/packages/:id/assign
// @access  Private
const assignPackageToClient = async (req, res, next) => {
  try {
    const { clientId } = req.body;

    const pkg = await Package.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    const client = await Client.findOne({
      _id: clientId,
      therapist: req.therapist._id,
    });
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found' });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (pkg.validityDays || 90));

    const clientPackage = await ClientPackage.create({
      therapist: req.therapist._id,
      client: client._id,
      package: pkg._id,
      totalSessions: pkg.sessionCount,
      remainingSessions: pkg.sessionCount,
      pricePaid: pkg.totalPrice,
      expiresAt,
    });

    const populated = await ClientPackage.findById(clientPackage._id)
      .populate('client', 'name email')
      .populate('package', 'name sessionCount perSessionRate');

    res.status(201).json({ success: true, clientPackage: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    List assigned client packages
// @route   GET /api/packages/client-packages
// @access  Private
const getClientPackages = async (req, res, next) => {
  try {
    const filter = { therapist: req.therapist._id };
    if (req.query.clientId) filter.client = req.query.clientId;

    const clientPackages = await ClientPackage.find(filter)
      .populate('client', 'name email')
      .populate('package', 'name sessionCount perSessionRate')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, clientPackages });
  } catch (error) {
    next(error);
  }
};

// @desc    Redeem 1 session credit from a client package
// @route   POST /api/packages/client-packages/:id/redeem
// @access  Private
const redeemSessionCredit = async (req, res, next) => {
  try {
    const cp = await ClientPackage.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!cp) {
      return res.status(404).json({ success: false, message: 'Client package not found' });
    }

    if (cp.status !== 'active' || cp.remainingSessions <= 0) {
      return res.status(400).json({ success: false, message: 'No remaining sessions' });
    }

    if (new Date() > cp.expiresAt) {
      cp.status = 'expired';
      await cp.save();
      return res.status(400).json({ success: false, message: 'Package has expired' });
    }

    cp.remainingSessions -= 1;
    if (cp.remainingSessions === 0) cp.status = 'exhausted';
    await cp.save();

    res.status(200).json({ success: true, clientPackage: cp });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPackages,
  createPackage,
  assignPackageToClient,
  getClientPackages,
  redeemSessionCredit,
};