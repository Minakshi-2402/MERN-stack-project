const isOrganiser = (req, res, next) => {
  if (!req.user || req.user.role !== 'organiser') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Organiser access required for this action.',
    });
  }
  next();
};

const isUserOrOrganiser = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Please authenticate to proceed.',
    });
  }
  next();
};

module.exports = { isOrganiser, isUserOrOrganiser };
