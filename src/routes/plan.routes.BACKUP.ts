// src/services/ia.service.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function generarCronogramaIA(
  titulo: string,
  temas: string,
  textoPdf: string,
  fechaParcial: string
) {
  // ✅ FIX: "gemini-1.5-flash-latest" no existe en v1beta → usar "gemini-1.5-flash"
  const modelo = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const hoy = new Date().toISOString().split("T")[0];

  const prompt = `
Sos un experto en pedagogía y planificación académica. Tu tarea es crear un plan de estudio detallado.

MATERIA: "${titulo}"
TEMAS A ESTUDIAR: ${temas}
CONTENIDO DEL MATERIAL (primeras páginas):
---
${textoPdf.substring(0, 8000)}
---
FECHA DEL PARCIAL: ${fechaParcial}
FECHA DE HOY: ${hoy}

INSTRUCCIONES ESTRICTAS:
1. Calculá la cantidad de días disponibles desde HOY hasta UN DÍA ANTES del parcial (inclusive).
2. Distribuí los temas de forma progresiva: de lo más simple a lo más complejo.
3. El último día SIEMPRE debe ser "Repaso General" con un resumen de todo.
4. Estimá horas de estudio realistas (entre 1 y 4 horas por día).
5. En "paginasAsignadas" indicá un rango estimado (ej: "pp. 1-25") o "Sin páginas específicas" si no aplica.
6. Respondé ÚNICAMENTE con el JSON, sin texto adicional, sin bloques de código markdown.

FORMATO DE RESPUESTA (JSON puro):
{
  "tituloMateria": "string",
  "diasTotales": number,
  "cronograma": [
    {
      "diaNumero": number,
      "fechaAsignada": "YYYY-MM-DD",
      "temasALeer": "string",
      "paginasAsignadas": "string",
      "horasEstimadas": number
    }
  ]
}
  `;

  const resultado = await modelo.generateContent(prompt);
  const respuesta = resultado.response.text();

  // Limpieza robusta: elimina posibles bloques markdown que la IA agregue igual
  const jsonLimpio = respuesta
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(jsonLimpio);
}