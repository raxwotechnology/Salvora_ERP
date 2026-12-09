import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Last Express middleware: turns thrown errors (Express 5 forwards rejected promises here) into clean JSON. */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof ApiError) return res.status(err.status).json({ error: err.message });
  if (err instanceof ZodError)
    return res.status(400).json({ error: err.issues[0]?.message ?? "Invalid input" });
  if (err?.type === "entity.parse.failed")
    return res.status(400).json({ error: "Request body must be valid JSON" });
  console.error("[api]", err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}

export const parseBody = (req, schema) => schema.parse(req.body ?? {});

export const isObjectId = (id) => /^[a-f\d]{24}$/i.test(id);

export function clientKey(req) {
  const fwd = req.headers["x-forwarded-for"];
  return (fwd ? String(fwd).split(",")[0].trim() : req.headers["x-real-ip"]) || "unknown";
}
