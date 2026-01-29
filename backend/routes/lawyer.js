import express from "express";
import db from "../config/db.js";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import { verifyToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

/* ===============================
   ✅ 1. Get all pending agreements
================================== */
router.get("/pending", verifyToken, requireRole("lawyer"), async (req, res) => {
  try {
    console.log("👩‍⚖️ Lawyer fetching agreements...");
    const [rows] = await db.query(`
      SELECT a.*, 
             l.name AS landlord_name, 
             t.name AS tenant_name, 
             p.title AS property_title 
      FROM agreements a
      JOIN users l ON a.landlord_id = l.id
      JOIN users t ON a.tenant_id = t.id
      JOIN properties p ON a.property_id = p.id
      WHERE a.status = 'Pending'
    `);
    console.log("Fetched:", rows.length);
    res.json(rows);
  } catch (error) {
    console.error("Error fetching agreements:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/profile", verifyToken, requireRole("lawyer"), async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, email, role, is_verified FROM users WHERE id = ?", [req.user.id]);
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching lawyer profile:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
/* ===============================
   ✅ 2. Approve Agreement + Generate PDF
================================== */
router.post("/agreement/:id/approve", verifyToken, requireRole("lawyer"), async (req, res) => {
  const { id } = req.params;
  const lawyer_id = req.user.id;

  try {
    // Fetch agreement details
    const [[agreement]] = await db.query(
      `SELECT a.*, l.name AS landlord_name, t.name AS tenant_name, 
              p.property_name, p.location, p.rent
       FROM agreements a
       JOIN users l ON a.landlord_id = l.id
       JOIN users t ON a.tenant_id = t.id
       JOIN properties p ON a.property_id = p.id
       WHERE a.id = ?`,
      [id]
    );

    if (!agreement) {
      return res.status(404).json({ message: "Agreement not found" });
    }

    // Update DB status
    await db.query(
      "UPDATE agreements SET status = 'Approved', lawyer_id = ? WHERE id = ?",
      [lawyer_id, id]
    );

    // Create directory for PDFs if not exists
    const pdfDir = path.join(process.cwd(), "generated_pdfs");
    if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir);

    const pdfPath = path.join(pdfDir, `agreement_${id}.pdf`);
    const doc = new PDFDocument({ margin: 50 });

    // Stream to file
    doc.pipe(fs.createWriteStream(pdfPath));

    // Header
   doc.fontSize(22).text("SmartLease Rental Agreement", { align: "center", underline: true });
doc.moveDown(2);

doc.fontSize(14);
doc.text(`Agreement ID: ${agreement.id}`);
doc.text(`Property: ${agreement.property_name}`);
doc.text(`Location: ${agreement.location}`);
doc.text(`Rent: ₹${agreement.rent}`);
doc.text(`Landlord: ${agreement.landlord_name}`);
doc.text(`Tenant: ${agreement.tenant_name}`);
doc.text(`Lawyer ID: ${lawyer_id}`);
doc.text(`Start Date: ${agreement.start_date}`);
doc.text(`End Date: ${agreement.end_date}`);
 
    doc.moveDown(1.5);

    // Terms Section
    doc.fontSize(16).text("Terms & Conditions", { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(13).text(
      agreement.terms ||
        `1. The tenant shall pay the rent on or before the due date every month.
2. The landlord shall maintain the property in habitable condition.
3. Any damage caused by negligence will be borne by the tenant.
4. This agreement is valid for the duration stated above and renewable upon mutual consent.`
    );

    doc.moveDown(2);

    // Signature section
    doc.fontSize(14).text("__________________________", { align: "left" });
    doc.text("Landlord Signature", { align: "left" });

    doc.moveDown(2);
    doc.text("__________________________", { align: "left" });
    doc.text("Tenant Signature", { align: "left" });

    doc.moveDown(2);
    doc.text("__________________________", { align: "left" });
    doc.text("Lawyer Signature & Seal", { align: "left" });

    doc.moveDown(3);
    doc.fontSize(16).text("✅ Agreement Approved by Lawyer", { align: "center", bold: true });

    doc.end();

    // Save path in DB
    const pdfURL = `/pdfs/agreement_${id}.pdf`;
    await db.query("UPDATE agreements SET file_path = ? WHERE id = ?", [pdfURL, id]);

    res.json({
      message: "Agreement approved and PDF generated successfully",
      pdf_url: pdfURL,
    });
  } catch (err) {
    console.error("❌ Approval failed:", err);
    res.status(500).json({ message: "Approval failed", error: err.message });
  }
});

/* ===============================
   ❌ 3. Reject Agreement
================================== */
router.post("/agreement/:id/reject", verifyToken, requireRole("lawyer"), async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const lawyer_id = req.user.id;

  try {
    const [result] = await db.query(
      "UPDATE agreements SET status = ?, lawyer_id = ?, lawyer_notes = ? WHERE id = ?",
      ["Rejected", lawyer_id, reason, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Agreement not found" });
    }

    res.json({ message: "Agreement rejected successfully" });
  } catch (err) {
    console.error("❌ Rejection failed:", err);
    res.status(500).json({ message: "Rejection failed" });
  }
});

/* ===============================
   👤 4. Lawyer Profile
================================== */
router.get("/profile", verifyToken, requireRole("lawyer"), async (req, res) => {
  try {
    const email = req.user.email;
    const [rows] = await db.query(
      "SELECT id, name, email, role FROM users WHERE email = ? AND role = 'lawyer'",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Lawyer not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Fetch Lawyer Profile Error:", err);
    res.status(500).json({ message: "Failed to fetch lawyer profile" });
  }
});

export default router;
