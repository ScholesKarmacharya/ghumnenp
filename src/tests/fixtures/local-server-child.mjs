import { createServer } from "node:net";
import { installTestServerShutdown } from "../../../scripts/lib/local-test-server.ts";
const mode = process.env.GHUMNE_SERVER_FIXTURE_CASE;
const port = Number(process.env.GHUMNE_SERVER_FIXTURE_PORT);
const server = createServer();
const sockets = new Set();
server.on("connection", (socket) => {
  sockets.add(socket);
  socket.on("close", () => sockets.delete(socket));
});
await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
if (mode === "no-ack" || mode === "bad-exit") {
  process.send({
    type: "ready",
    id: process.env.GHUMNE_TEST_SERVER_ID,
    ports: [port],
  });
  process.on("message", (message) => {
    if (message.type !== "stop") return;
    server.close(() => {
      if (mode === "bad-exit")
        process.send({
          type: "stopped",
          id: process.env.GHUMNE_TEST_SERVER_ID,
          ok: true,
        });
      process.exitCode = mode === "bad-exit" ? 7 : 0;
      process.disconnect();
    });
  });
} else if (mode === "startup-timeout") {
  // Intentionally omit readiness; the owner must reap only this child and fail.
} else {
  installTestServerShutdown({
    servers: [server],
    sockets,
    closeApplication: async () => {
      if (mode === "cleanup-error")
        throw new Error("Synthetic cleanup failure");
      if (mode === "cleanup-timeout") await new Promise(() => {});
    },
  });
}
