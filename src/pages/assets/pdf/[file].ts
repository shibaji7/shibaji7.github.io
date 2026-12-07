import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';

const DIR = path.resolve('assets/pdf');

export function getStaticPaths() {
  return fs.readdirSync(DIR).filter((f) => !f.startsWith('.')).map((file) => ({ params: { file } }));
}

const TYPES: Record<string, string> = { '.pdf': 'application/pdf', '.bib': 'text/plain; charset=utf-8', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

export const GET: APIRoute = ({ params }) => {
  const f = path.join(DIR, String(params.file));
  return new Response(fs.readFileSync(f), { headers: { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' } });
};
