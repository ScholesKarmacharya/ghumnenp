// Manual asset preparation only. Builds and page views use the local files.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const photos = JSON.parse(
  await readFile("public/images/home/photography.json", "utf8"),
);
for (const photo of photos) {
  if (!/^[a-z0-9-]+\.webp$/.test(photo.file))
    throw new Error("Expected a local image filename.");
  const url = new URL(photo.download);
  if (url.protocol !== "https:" || url.hostname !== "upload.wikimedia.org")
    throw new Error("Expected the documented Wikimedia original.");
  const response = await fetch(url, {
    headers: { "User-Agent": "GhumneHomepageAssetPreparation/1.0" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok)
    throw new Error(`Photo download failed: HTTP ${response.status}`);
  const input = Buffer.from(await response.arrayBuffer());
  const metadata = await sharp(input).metadata();
  if (
    metadata.width !== photo.originalWidth ||
    metadata.height !== photo.originalHeight
  )
    throw new Error("Source dimensions changed; review the licensed original.");
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: photo.outputWidth, withoutEnlargement: true })
    .webp({ quality: 85, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(`public/images/home/${photo.file}`, data);
  console.log(
    `${photo.file}: ${info.width} × ${info.height}, ${data.length} bytes`,
  );
}
