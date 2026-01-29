import express from "express";
import path from "path";
import fs from "fs";
import db from "../config/db.js";
import { verifyToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

/**
 * 🧾 GET /api/tenant/my-agreements
 * Fetch all rental agreements for the logged-in tenant
 */
router.get("/my-agreements", verifyToken, requireRole("tenant"), async (req, res) => {
  try {
    const tenantId = req.user.id;
    console.log("👤 Logged-in Tenant ID:", tenantId);

    const [rows] = await db.query(
      `SELECT 
         a.id,
         a.start_date,
         a.end_date,
         a.status,
         a.terms,
         a.file_path,
         p.property_name,
         p.location,
         p.rent,
         u.name AS landlord_name,
         u.email AS landlord_email
       FROM agreements a
       JOIN properties p ON a.property_id = p.id
       JOIN users u ON a.landlord_id = u.id
       WHERE a.tenant_id = ?`,
      [tenantId]
    );

    console.log("🧾 Agreements fetched:", rows.length);
    res.status(200).json(rows);
  } catch (err) {
    console.error("❌ Get Tenant Agreements Error:", err);
    res.status(500).json({ message: "Server error while fetching agreements" });
  }
});

/**
 * 📄 GET /api/tenant/agreements/download/:id
 * Download the agreement PDF for the given ID (tenant-only)
 */
router.get("/agreements/download/:id", verifyToken, requireRole("tenant"), async (req, res) => {
  try {
    const agreementId = req.params.id;
    const [[row]] = await db.query("SELECT file_path FROM agreements WHERE id = ?", [agreementId]);

    if (!row) return res.status(404).json({ message: "Agreement not found" });

    const filePath = row.file_path;
    if (!filePath)
      return res.status(404).json({ message: "No file available for this agreement" });

    const absolutePath = path.resolve(`.${filePath}`);
    if (!fs.existsSync(absolutePath))
      return res.status(404).json({ message: "File not found on server" });

    res.download(absolutePath, (err) => {
      if (err) {
        console.error("❌ Error sending file:", err);
        res.status(500).json({ message: "Error while downloading file" });
      }
    });
  } catch (err) {
    console.error("❌ Download Agreement Error:", err);
    res.status(500).json({ message: "Server error while downloading file" });
  }
});

/**
 * ✅ Get all approved agreements for tenant
 */
router.get("/approved", verifyToken, requireRole("tenant"), async (req, res) => {
  const tenant_id = req.user.id;

  try {
    const [rows] = await db.query(
      `SELECT 
         a.id, a.start_date, a.end_date, a.status, a.terms, a.file_path,
         p.property_name, p.location, p.rent,
         l.name AS landlord_name
       FROM agreements a
       JOIN users l ON a.landlord_id = l.id
       JOIN properties p ON a.property_id = p.id
       WHERE a.tenant_id = ? AND a.status = 'Approved'`,
      [tenant_id]
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching approved agreements:", err);
    res.status(500).json({ message: "Failed to fetch approved agreements" });
  }
});

router.get("/approved/:id", verifyToken, requireRole("tenant"), async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, p.property_name, p.location, p.rent, u.name AS landlord_name, u.email AS landlord_email
       FROM agreements a
       JOIN properties p ON a.property_id = p.id
       JOIN users u ON a.landlord_id = u.id
       WHERE a.tenant_id = ? AND a.status = 'Approved'`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch approved agreements" });
  }
});


export default router;
