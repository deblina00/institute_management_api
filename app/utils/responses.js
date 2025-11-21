module.exports.ok = (res, data, message = "OK") =>
  res.json({ success: true, message, data });
module.exports.created = (res, data, message = "Created") =>
  res.status(201).json({ success: true, message, data });
