// Alma Viajera · manda el último backup (comprimido .json.gz) a la casilla personal de Hernan, una vez por backup.
// Lo llama la tarea programada «backup-mail» (03:15). Solo envía a la dirección fija de abajo.
import { createClient } from "npm:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const DE = "info@almaviajeraturismo.com";
const PARA = "hernanmariano@gmail.com";
const HOST = Deno.env.get("SMTP_HOST") || "c265.ferozo.com";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = (() => { try { const j = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return j.default || Object.values(j)[0] || ""; } catch { return ""; } })() || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const db = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const resp = (b: string | object, status = 200) => new Response(typeof b === "string" ? b : JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const asunto = (s: string) => {
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const enc = new TextEncoder(), partes: string[] = []; let buf = "";
  for (const ch of s) { if (enc.encode(buf + ch).length > 42) { partes.push(buf); buf = ""; } buf += ch; }
  if (buf) partes.push(buf);
  return partes.map((p) => "=?UTF-8?B?" + btoa(String.fromCharCode(...enc.encode(p))) + "?=").join(" ");
};
async function gzipB64(texto: string) {
  const s = new Blob([texto]).stream().pipeThrough(new CompressionStream("gzip"));
  const u8 = new Uint8Array(await new Response(s).arrayBuffer());
  let bin = ""; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return { b64: btoa(bin), bytes: u8.length };
}

Deno.serve(async () => {
  try {
    const { data: ult, error } = await db.from("backups").select("id, creado, registros, tablas, enviado, datos").order("creado", { ascending: false }).limit(1);
    if (error) throw error;
    const b = ult?.[0];
    if (!b) return resp({ ok: false, motivo: "no hay backups" });
    if (b.enviado) return resp({ ok: true, motivo: "ya enviado" });
    const pass = (Deno.env.get("SMTP_PASS") || "").trim();
    if (!pass) return resp("Falta la contraseña de info@", 500);
    const d = new Date(new Date(b.creado).getTime() - 3 * 3600 * 1000), p = (n: number) => String(n).padStart(2, "0");
    const dia = d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate()), hora = p(d.getUTCHours()) + ":" + p(d.getUTCMinutes());
    const { b64, bytes } = await gzipB64(JSON.stringify(b.datos));
    const nombre = "alma-viajera-backup-" + dia + ".json.gz";
    const titulo = "🛟 Backup Alma Viajera · " + dia.split("-").reverse().join("/");
    const texto = "Backup diario del sistema de gestión de Alma Viajera Turismo.\n\nFecha: " + dia.split("-").reverse().join("/") + " " + hora + "\nRegistros: " + b.registros + " de " + b.tablas + " tablas\nArchivo adjunto: " + nombre + " (" + Math.round(bytes / 1024) + " KB, comprimido)\n\nGuardalo: si algún día hace falta restaurar el sistema, este archivo tiene todos los datos de ese día.\nContiene datos personales de pasajeros: no lo reenvíes.";
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222;line-height:1.6">${texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>")}</div>`;
    const client = new SMTPClient({ connection: { hostname: HOST, port: 465, tls: true, auth: { username: DE, password: pass } } });
    try {
      await client.send({ from: "Alma Viajera Turismo <" + DE + ">", to: [PARA], subject: asunto(titulo), content: texto, html,
        attachments: [{ filename: nombre, content: b64, encoding: "base64", contentType: "application/gzip" }] });
    } finally { await client.close(); }
    await db.from("backups").update({ enviado: new Date().toISOString() }).eq("id", b.id);
    return resp({ ok: true, enviado: nombre, kb: Math.round(bytes / 1024) });
  } catch (e) {
    console.error(e);
    return resp(String((e as Error).message || e), 500);
  }
});
