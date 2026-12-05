const { handleContactSubmission } = require('./_lib/contact-service');

module.exports = async (req, res) => {
  const result = await handleContactSubmission(req.method, req.body);
  if (result.status === 204) {
    return res.status(204).end();
  }
  return res.status(result.status).json(result.body);
};
