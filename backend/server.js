import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { verifyToken } from "./middleware/auth.js";

import authRoutes from "./routes/auth.js";
import landlordRoutes from "./routes/landlord.js";
import agreementRoutes from "./routes/agreement.js";
import lawyerRoutes from "./routes/lawyer.js";
import tenantRoutes from "./routes/tenant.js";
import consultationRoutes from "./routes/consultation.js";


dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Serve static folders
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/pdfs", express.static(path.join(process.cwd(), "generated_pdfs"))); // <--- ADD THIS LINE

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/landlord", landlordRoutes);
app.use("/api/agreement", agreementRoutes);
app.use("/api/lawyer", lawyerRoutes);
app.use("/api/tenant", tenantRoutes);
app.use("/api/consultation", lawyerRoutes);

app.get("/api/protected", verifyToken, (req, res) => {
  res.json({ message: `Hello ${req.user.role}, access granted!` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
