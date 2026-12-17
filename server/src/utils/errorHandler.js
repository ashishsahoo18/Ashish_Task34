export function handleRouteError(err, res) {
  if (err?.code === 11000) {
    return res.status(409).json({
      message: "A user with this email already exists.",
    });
  }

  if (err?.name === "ValidationError") {
    const firstMessage =
      Object.values(err.errors || {})[0]?.message || "Validation failed.";
    return res.status(400).json({ message: firstMessage });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format." });
  }

  console.error("Unhandled route error:", err);
  return res.status(500).json({ message: "Internal server error." });
}
