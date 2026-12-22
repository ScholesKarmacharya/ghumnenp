// Test processes only: use explicit inert configuration without reading the
// developer's private environment files. Files on disk are never changed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { syncBuiltinESMExports } from "node:module";

if (process.env.GHUMNE_OFFLINE_VERIFICATION !== "1")
  throw Error("Offline test opt-in required");
const root = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
function privateEnvironment(file) {
  if (typeof file !== "string" && !(file instanceof URL)) return false;
  const target = path.resolve(file instanceof URL ? fileURLToPath(file) : file);
  return (
    path.dirname(target) === root &&
    /^\.env(?:\.|$)/.test(path.basename(target)) &&
    path.basename(target) !== ".env.example"
  );
}
function missing() {
  const error = new Error(
    "Private environment excluded from isolated local testing",
  );
  error.code = "ENOENT";
  throw error;
}
for (const method of ["statSync", "readFileSync"]) {
  const original = fs[method];
  fs[method] = function (file, ...args) {
    if (privateEnvironment(file)) return missing();
    return original.call(this, file, ...args);
  };
}
for (const method of ["stat", "readFile"]) {
  const original = fs.promises[method];
  fs.promises[method] = async function (file, ...args) {
    if (privateEnvironment(file)) return missing();
    return original.call(this, file, ...args);
  };
}
syncBuiltinESMExports();
