// src/routes/plan.routes.ts
import { Router, Request, Response } from "express";
import multer from "multer";
import { PrismaClient } from "@prisma/client";
import { generarCronogramaIA } from "../services/ia.service";

const pdfParse = require("pdf-parse");

const router = Router();
const prisma = new PrismaClient();
const upload = multer({ storage: multer.memoryStorage() });

router.post(
  "/generar-plan",
  upload.single("archivoPDF"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { tituloMateria, contenidosSolicitados, fechaParcial } = req.body;
      const archivo = req.file;

      if (!archivo) {
        res.status(400).json({ error: "Falta el archivo PDF del apunte." });
        return;
      }
      if (!tituloMateria || !contenidosSolicitados || !fechaParcial) {
        res.status(400).json({ error: "Faltan campos obligatorios." });
        return;
      }

      const fechaParcialDate = new Date(fechaParcial);
      if (isNaN(fechaParcialDate.getTime())) {
        res.status(400).json({ error: "La fecha del parcial no es válida." });
        return;
      }
      if (fechaParcialDate <= new Date()) {
        res.status(400).json({ error: "La fecha del parcial tiene que ser en el futuro." });
        return;
      }

      console.log("📄 Extrayendo texto del PDF...");
      const pdfData = await pdfParse(archivo.buffer);
      const textoExtraido = pdfData.text;

      if (!textoExtraido || textoExtraido.trim().length < 50) {
        res.status(400).json({ error: "No se pudo extraer texto del PDF." });
        return;
      }

      console.log("🤖 Generando plan con IA...");
      const planIA = await generarCronogramaIA(
        tituloMateria,
        contenidosSolicitados,
        textoExtraido,
        fechaParcial
      );

      if (!planIA.cronograma || planIA.cronograma.length === 0) {
        res.status(500).json({ error: "La IA no pudo generar un cronograma válido." });
        return;
      }

      console.log("💾 Guardando en base de datos...");
      const planGuardado = await prisma.planDeEstudio.create({
        data: {
          tituloMateria: planIA.tituloMateria,
          contenidosSolicitados: contenidosSolicitados,
          fechaParcial: fechaParcialDate,
          diasTotales: planIA.diasTotales,
          cronograma: {
            create: planIA.cronograma.map((dia: any) => ({
              diaNumero: dia.diaNumero,
              fechaAsignada: new Date(dia.fechaAsignada),
              temasALeer: dia.temasALeer,
              paginasAsignadas: dia.paginasAsignadas,
              horasEstimadas: dia.horasEstimadas,
            })),
          },
        },
        include: { cronograma: true },
      });

      console.log("✅ Plan generado y guardado!");
      res.json(planGuardado);
    } catch (error: any) {
      console.error("❌ Error:", error);
      if (error.message?.includes("JSON")) {
        res.status(500).json({ error: "La IA devolvió un formato inesperado. Intentá de nuevo." });
        return;
      }
      if (error.message?.includes("GoogleGenerativeAI")) {
        res.status(500).json({ error: "Error al conectar con Gemini. Verificá tu API key." });
        return;
      }
      res.status(500).json({ error: "Error interno al generar el plan." });
    }
  }
);

router.get("/planes", async (_req: Request, res: Response): Promise<void> => {
  try {
    const planes = await prisma.planDeEstudio.findMany({
      include: { cronograma: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(planes);
  } catch (error) {
    console.error("❌ Error al obtener planes:", error);
    res.status(500).json({ error: "Error al obtener los planes guardados." });
  }
});

router.get("/planes/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const plan = await prisma.planDeEstudio.findUnique({
      where: { id: parseInt(id) },
      include: { cronograma: true },
    });
    if (!plan) {
      res.status(404).json({ error: "Plan no encontrado." });
      return;
    }
    res.json(plan);
  } catch (error) {
    console.error("❌ Error al obtener el plan:", error);
    res.status(500).json({ error: "Error al obtener el plan." });
  }
});

export default router;