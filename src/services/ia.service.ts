// src/services/ia.service.ts

export async function generarCronogramaIA(
  titulo: string,
  temas: string,
  textoPdf: string,
  fechaParcial: string
) {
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

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Planificador de Estudio",
    },
    body: JSON.stringify({
      // Modelos gratuitos en OpenRouter (el primero disponible se usa como fallback)
      model: "openrouter/hunter-alpha",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`OpenRouter error: ${JSON.stringify(errorData)}`);
  }

  const data = await response.json();
  const respuesta = data.choices[0].message.content;

  // Limpieza robusta de posibles bloques markdown
  const jsonLimpio = respuesta
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(jsonLimpio);
}