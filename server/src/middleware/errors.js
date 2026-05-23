export function notFound(req, res) {
  res.status(404).json({ error: "Not Found" });
}

export function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);
  const status = err?.status || 500;
  const message = err?.message || "Server Error";
  res.status(status).json({ error: message });
}

