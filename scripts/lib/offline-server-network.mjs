// Strict composition for the owned test servers; never an application import.
import "./offline-verification-network.mjs";
if (process.env.GHUMNE_CONNECTED_AUTH_TEST === "1")
  await import("./connected-auth-network.mjs");
