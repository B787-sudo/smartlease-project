import express from "express";
import db from "../config/db.js";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import { verifyToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

/**
 * 🏠 ADD Property (Landlord)
 */
// routes/landlordRoutes.js
router.post("/property", verifyToken, requireRole("landlord"), async (req, res) => {
  const { property_name, location, rent } = req.body;
  const landlord_id = req.user.id;

  if (!property_name || !location || !rent)
    return res.status(400).json({ message: "All fields are required" });

  try {
    await db.query(
      "INSERT INTO properties (landlord_id, property_name, location, rent) VALUES (?, ?, ?, ?)",
      [landlord_id, property_name, location, rent]
    );
    res.status(201).json({ message: "Property added successfully" });
  } catch (error) {
    console.error("Add Property Error:", error);
    res.status(500).json({ message: "Failed to add property" });
  }
});


/**
 * 🏘️ VIEW Landlord’s Properties
 */
router.get("/properties/:landlordId", verifyToken, requireRole("landlord"), async (req, res) => {
  const { landlordId } = req.params;

  try {
    const [rows] = await db.query(
      "SELECT id, property_name, location, rent FROM properties WHERE landlord_id = ?",
      [landlordId]
    );
    res.json(rows);
  } catch (error) {
    console.error("Fetch Properties Error:", error);
    res.status(500).json({ message: "Failed to fetch properties" });
  }
});


/**
 * ❌ DELETE Property (Only if not linked to an agreement)
 */
router.delete("/property/:id", verifyToken, requireRole("landlord"), async (req, res) => {
  const { id } = req.params;
  const landlord_id = req.user.id;

  try {
    const [check] = await db.query(
      "SELECT * FROM properties WHERE id = ? AND landlord_id = ?",
      [id, landlord_id]
    );
    if (check.length === 0)
      return res.status(403).json({ message: "Unauthorized or property not found" });

    const [linked] = await db.query("SELECT property_id FROM agreements WHERE property_id = ?", [id]);
    if (linked.length > 0)
      return res.status(400).json({
        message: "❌ Cannot delete property because it's linked to an agreement.",
      });

    await db.query("DELETE FROM properties WHERE id = ?", [id]);
    res.json({ message: "✅ Property deleted successfully" });
  } catch (err) {
    console.error("Delete Property Error:", err);
    res.status(500).json({ message: "Failed to delete property" });
  }
});

/**
 * 🧾 CREATE Agreement (Landlord → Lawyer) + PDF Generation
 */
router.post("/agreement", verifyToken, requireRole("landlord"), async (req, res) => {
  const { property_id, tenant_id, start_date, end_date, terms } = req.body;
  const landlord_id = req.user.id;

  try {
    // Insert agreement record
    const [result] = await db.query(
      `INSERT INTO agreements (landlord_id, tenant_id, property_id, start_date, end_date, terms, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [landlord_id, tenant_id, property_id, start_date, end_date, terms]
    );

    const agreementId = result.insertId;

    // Generate Agreement PDF
    const pdfDir = path.join("uploads", "agreements");
    if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });

    const filePath = path.join(pdfDir, `agreement_${agreementId}.pdf`);
    const doc = new PDFDocument();
    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);

    doc.fontSize(18).text("Rental Agreement", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Agreement ID: ${agreementId}`);
    doc.text(`Landlord ID: ${landlord_id}`);
    doc.text(`Tenant ID: ${tenant_id}`);
    doc.text(`Property ID: ${property_id}`);
    doc.text(`Start Date: ${start_date}`);
    doc.text(`End Date: ${end_date}`);
    doc.moveDown();
    doc.text(`Terms: ${terms}`);
    doc.moveDown();
    doc.text(`Status: Pending Lawyer Approval`);

    doc.end();

    writeStream.on("finish", async () => {
      const relativePath = `/uploads/agreements/agreement_${agreementId}.pdf`;
      await db.query("UPDATE agreements SET file_path = ? WHERE id = ?", [relativePath, agreementId]);
      res.json({ message: "Agreement created & PDF generated successfully", file: relativePath });
    });
  } catch (err) {
    console.error("Error creating agreement:", err);
    res.status(500).json({ message: "Failed to create agreement" });
  }
});

/**
 * 📄 VIEW All Agreements (Landlord side)
 */
router.get("/agreements", verifyToken, requireRole("landlord"), async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
         a.id, a.start_date, a.end_date, a.status, a.terms, a.file_path,
         p.property_name, p.location, p.rent,
         u.name AS tenant_name, u.email AS tenant_email
       FROM agreements a
       JOIN properties p ON a.property_id = p.id
       JOIN users u ON a.tenant_id = u.id
       WHERE a.landlord_id = ?`,
      [req.user.id]
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("Fetch Agreements Error:", err);
    res.status(500).json({ success: false, message: "Error fetching agreements" });
  }
});

export default router;
