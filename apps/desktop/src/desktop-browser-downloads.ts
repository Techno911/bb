import { mkdirSync, mkdtempSync, rmdirSync } from "node:fs";
import { join, win32 } from "node:path";
import { app, type DownloadItem } from "electron";

export function saveDesktopBrowserAutomationDownload(item: DownloadItem): void {
  const filename = win32
    .basename(item.getFilename())
    .replace(/[<>:"|?*\p{Cc}]/gu, "_")
    .replace(/^[. ]+|[. ]+$/g, "");
  const reserved = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\.|$)/i;
  const safeName = reserved.test(filename)
    ? `_${filename}`
    : filename || "download";
  const root = join(app.getPath("downloads"), "bb-automation");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const directory = mkdtempSync(join(root, "download-"));
  const removeEmptyDirectory = () => {
    try {
      rmdirSync(directory);
    } catch {}
  };
  try {
    item.setSavePath(join(directory, safeName));
    item.once("done", (_event, state) => {
      if (state !== "completed") removeEmptyDirectory();
    });
  } catch (error) {
    removeEmptyDirectory();
    throw error;
  }
}
