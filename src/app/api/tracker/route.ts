import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { EMPTY_TRACKER, normalizeTracker } from "@/lib/tracker/schema";

export const dynamic = "force-dynamic";

const DATA_DIR = process.env.TRACKER_DATA_DIR ?? path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "tracker.json");
const MAX_BYTES = 1024 * 1024;

let writeChain: Promise<unknown> = Promise.resolve();

export async function GET() {
  try {
    const raw = await readFile(FILE, "utf8");
    return Response.json(normalizeTracker(JSON.parse(raw)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return Response.json(EMPTY_TRACKER);
    return Response.json({ error: "Could not read tracker data" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BYTES) return Response.json({ error: "Payload too large" }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const state = normalizeTracker(body);
  const write = writeChain.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const temp = `${FILE}.${process.pid}.tmp`;
    await writeFile(temp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
    await rename(temp, FILE);
  });
  writeChain = write.catch(() => undefined);

  try {
    await write;
    return Response.json(state);
  } catch {
    return Response.json({ error: "Could not save tracker data" }, { status: 500 });
  }
}
