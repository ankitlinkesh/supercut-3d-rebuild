// Generate the shot list with the MiniMax video API (model MiniMax-H3).
//
//   set MINIMAX_API_KEY in your environment yourself (never commit it), then:
//   node video/generate.mjs                 # every shot not yet downloaded
//   node video/generate.mjs hero-flythrough # one shot
//   node video/generate.mjs --dry           # print requests only, no API calls
//
// API (docs read 2026-11-30): POST https://api.minimax.io/v2/video_generation -> { task_id }
// GET https://api.minimax.io/v2/query/video_generation/{task_id} -> { task: { status, content: { url }, error } }
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";

const HOST = "https://api.minimax.io";
const args = process.argv.slice(2);
const dry = args.includes("--dry");
const only = args.filter((a) => !a.startsWith("--"));
const { shots } = JSON.parse(readFileSync(new URL("./shots.json", import.meta.url)));
const outDir = new URL("./raw/", import.meta.url);
mkdirSync(outDir, { recursive: true });

// key from the environment, or from video/.env (MINIMAX_API_KEY=...), which is git-ignored
const envFile = new URL("./.env", import.meta.url);
const fileKey = existsSync(envFile) ? /MINIMAX_API_KEY\s*=\s*(\S+)/.exec(readFileSync(envFile, "utf8"))?.[1] : undefined;
const key = process.env.MINIMAX_API_KEY ?? fileKey;
if (!dry && !key) {
  console.error("MINIMAX_API_KEY is not set. Set it in your environment, then run again.");
  process.exit(1);
}
const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

const body = (s) => ({
  model: s.model,
  content: [{ type: "text", text: s.prompt }],
  resolution: s.resolution,
  duration: s.duration,
  ratio: s.ratio,
  generate_audio: false,
  response_format: "task",
});

async function run(s) {
  const file = new URL(`./${s.id}.mp4`, outDir);
  if (existsSync(file)) return console.log(`skip ${s.id} (already downloaded)`);
  if (dry) return console.log(`DRY ${s.id}`, JSON.stringify({ ...body(s), content: "[prompt]" }));

  const res = await fetch(`${HOST}/v2/video_generation`, { method: "POST", headers, body: JSON.stringify(body(s)) });
  const created = await res.json();
  if (!res.ok || !created.task_id) throw new Error(`${s.id}: create failed ${res.status} ${JSON.stringify(created.error ?? created.base_resp ?? created)}`);
  console.log(`${s.id}: task ${created.task_id}`);

  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 10000));
    const q = await fetch(`${HOST}/v2/query/video_generation/${created.task_id}`, { headers });
    const { task, error } = await q.json();
    if (error) throw new Error(`${s.id}: query error ${JSON.stringify(error)}`);
    process.stdout.write(`\r${s.id}: ${task.status} (${(i + 1) * 10}s)   `);
    if (task.status === "succeeded") {
      const video = await fetch(task.content.url);
      writeFileSync(file, Buffer.from(await video.arrayBuffer()));
      writeFileSync(new URL(`./${s.id}.json`, outDir), JSON.stringify({ id: s.id, task_id: task.id, usage: task.usage, prompt: s.prompt }, null, 2));
      return console.log(`\n${s.id}: saved video/raw/${s.id}.mp4`);
    }
    if (task.status === "failed" || task.status === "cancelled") throw new Error(`\n${s.id}: ${task.status} ${JSON.stringify(task.error)}`);
  }
  throw new Error(`${s.id}: timed out after 20 minutes`);
}

for (const s of shots.filter((s) => !only.length || only.includes(s.id))) {
  try {
    await run(s);
  } catch (e) {
    console.error(e.message);
  }
}
