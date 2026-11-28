// Cómo se dice en voz alta lo que Aksu va escribiendo: sin código ni marcas, frase por frase.
// Archivo puro (sin navegador) para poder probarlo.

/** Lo que se dice en voz alta: sin bloques de código ni marcas de Markdown. */
export function paraVoz(todo) {
  let t = String(todo ?? "").replace(/```[\s\S]*?```/g, " ");
  const abierto = t.indexOf("```");
  if (abierto >= 0) t = t.slice(0, abierto); // un bloque que todavía no se cierra no se lee
  return t.replace(/[`*_#>]/g, "");
}

/**
 * Corta el texto nuevo en frases completas listas para decir; lo que queda a medias espera al
 * siguiente trozo. Con final = true se dice todo lo que quede.
 * @returns {{ frases: string[], usado: number }}  usado: cuántos caracteres se consumieron
 */
export function frasesListas(nuevo, final = false) {
  let corte = final ? nuevo.length : -1;
  if (!final) {
    const re = /[.!?…:;](?=\s)|\n/g;
    for (let m = re.exec(nuevo); m; m = re.exec(nuevo)) corte = m.index + m[0].length;
  }
  if (corte <= 0) return { frases: [], usado: 0 };
  const frases = nuevo
    .slice(0, corte)
    .split(/(?<=[.!?…:;])\s+|\n+/)
    .map((f) => f.trim())
    .filter((f) => /[a-záéíóúñ0-9]/i.test(f));
  return { frases, usado: corte };
}

// ---------- Conversación por voz ----------
const palabras = (t) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .match(/[a-z0-9ñ]+/g) ?? [];

/**
 * ¿Lo que oyó el micrófono es la propia voz de Aksu saliendo por los parlantes? Pasa si no usas
 * audífonos. Es eco si casi todas las palabras oídas están en lo que él acaba de decir.
 * Una sola palabra suelta no cuenta como que le hablaste (tos, ruido, un "eh").
 */
export function esEco(oido, hablado) {
  const oidas = palabras(oido);
  if (oidas.length < 2) return true;
  const suyas = new Set(palabras(hablado));
  const repetidas = oidas.filter((p) => suyas.has(p)).length;
  return repetidas / oidas.length >= 0.6;
}

/** ¿Te estás despidiendo? Entonces responde y deja de escuchar. */
export const esDespedida = (texto) => /^\s*(chau|chao|adi[oó]s|bye|nos vemos|hasta luego|eso es todo|ya terminamos|terminamos|listo,? gracias|gracias,? eso es todo)\b/i.test(String(texto ?? ""));
