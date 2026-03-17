// src/index.ts
import dotenv from "dotenv";
dotenv.config(); // Siempre primero, antes de cualquier otro import

import express from "express";
import cors from "cors";

// require() en vez de import para evitar problemas de resolución con ts-node-dev
const planRoutes = require("./routes/plan.routes").default;

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  methods: ["GET", "POST"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ mensaje: "¡Motor del Planificador IA funcionando al 100%!" });
});

app.use("/api", planRoutes);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("💥 Error no controlado:", err);
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`🔑 Gemini: ${process.env.OPENROUTER_API_KEY ? "✅ Cargada" : "❌ NO encontrada"}`);
  console.log(`🗄️  DB:     ${process.env.DATABASE_URL ? "✅ Cargada" : "❌ NO encontrada"}`);
});