import express from "express";
import cors from "cors";
import syncRoutes from "./routes/sync.js";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use("/", syncRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Todo PWA Backend is running" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
