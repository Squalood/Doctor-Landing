/** Reglas del formulario de cita. Cada función devuelve el mensaje de error o null si el valor es válido. */

export type CampoCita = "nombre" | "tel" | "acepta";
export type ErroresCita = Partial<Record<CampoCita, string>>;

/** Nombre y al menos un apellido, solo letras (con acentos), espacios, guion, apóstrofo y punto. */
export function validarNombre(valor: string): string | null {
  const nombre = valor.trim().replace(/\s+/g, " ");
  if (!nombre) return "Escribe el nombre del paciente.";
  if (!/^[\p{L}][\p{L}' .-]*$/u.test(nombre)) return "Usa solo letras en el nombre.";
  const palabras = nombre.split(" ").filter((p) => /\p{L}{2,}/u.test(p));
  if (palabras.length < 2) return "Escribe nombre y apellido.";
  if (nombre.length > 80) return "El nombre es demasiado largo.";
  return null;
}

/**
 * Deja solo los dígitos del número y lo lleva a formato internacional sin "+".
 * Acepta 10 dígitos (se asume México), +52, +52 1 (formato antiguo de celular) y +1 (EE. UU., por la frontera).
 * Devuelve null si no es un número reconocible.
 */
export function normalizarWhatsApp(valor: string): string | null {
  const d = valor.replace(/\D/g, "");
  if (d.length === 10) return `52${d}`;
  if (d.length === 12 && d.startsWith("52")) return d;
  if (d.length === 13 && d.startsWith("521")) return `52${d.slice(3)}`;
  if (d.length === 11 && d.startsWith("1")) return d;
  return null;
}

export function validarWhatsApp(valor: string): string | null {
  if (!valor.trim()) return "Escribe tu número de WhatsApp.";
  if (/[^\d\s()+.-]/.test(valor)) return "Usa solo números.";
  if (!normalizarWhatsApp(valor)) return "Escribe los 10 dígitos de tu número, por ejemplo 656 123 4567.";
  return null;
}

export function validarConsentimiento(acepta: boolean): string | null {
  return acepta ? null : "Necesitamos tu autorización para coordinar la cita.";
}

export function validarCita(form: { nombre: string; tel: string; acepta: boolean }): ErroresCita {
  const errores: ErroresCita = {};
  const nombre = validarNombre(form.nombre);
  const tel = validarWhatsApp(form.tel);
  const acepta = validarConsentimiento(form.acepta);
  if (nombre) errores.nombre = nombre;
  if (tel) errores.tel = tel;
  if (acepta) errores.acepta = acepta;
  return errores;
}
