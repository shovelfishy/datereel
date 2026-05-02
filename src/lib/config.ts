export const DEMO_CURRENT_USER_ID = Number.parseInt(
  process.env.DEMO_CURRENT_USER_ID ?? "1001",
  10,
);

if (Number.isNaN(DEMO_CURRENT_USER_ID)) {
  throw new Error("DEMO_CURRENT_USER_ID must be a valid integer.");
}

