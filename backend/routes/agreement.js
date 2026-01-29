import express from "express";
import db from "../config/db.js";
import { verifyToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

/**
 * 🧾 Create Agreement (Landlord only)
 */
router.post("/create", verifyToken, requireRole("landlord"), async (req, res) => {
  try {
    const { tenant_id, property_id, start_date, end_date, terms } = req.body;
    const landlord_id = req.user.id;

    console.log("Creating agreement with:", {
      landlord_id,
      tenant_id,
      property_id,
      start_date,
      end_date,
      terms,
    });

    await db.query(
      `INSERT INTO agreements 
       (landlord_id, tenant_id, property_id, start_date, end_date, terms, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [landlord_id, tenant_id, property_id, start_date, end_date, terms]
    );

    res.json({ message: "Agreement created and sent for lawyer review ✅" });
  } catch (error) {
    console.error("Error creating agreement:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/**
 * 👩‍⚖️ Get Pending Agreements (Lawyer only)
 */
router.get("/pending", verifyToken, requireRole("lawyer"), async (req, res) => {
  try {
    console.log("👩‍⚖️ Lawyer fetching pending agreements...");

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

    console.log("Fetched agreements:", rows.length);
    res.json(rows);
  } catch (error) {
    console.error("Error fetching pending agreements:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/**
 * ✅ Approve Agreement (Lawyer only)
 */
router.put("/approve/:id", verifyToken, requireRole("lawyer"), async (req, res) => {
  try {
    const { id } = req.params;
    await db.query(`UPDATE agreements SET status='Approved' WHERE id=?`, [id]);
    res.json({ message: "Agreement approved ✅" });
  } catch (error) {
    console.error("Error approving agreement:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/**
 * ❌ Reject Agreement (Lawyer only)
 */
router.put("/reject/:id", verifyToken, requireRole("lawyer"), async (req, res) => {
  try {
    const { id } = req.params;
    await db.query(`UPDATE agreements SET status='Rejected' WHERE id=?`, [id]);
    res.json({ message: "Agreement rejected ❌" });
  } catch (error) {
    console.error("Error rejecting agreement:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/**
 * 🏠 Landlord Dashboard - View All Agreements
 */
// routes/agreementRoutes.js
router.get("/landlord/my-agreements", verifyToken, requireRole("landlord"), async (req, res) => {
  try {
    const landlord_id = req.user.id;

    const [rows] = await db.query(`
      SELECT a.*, 
             t.name AS tenant_name, 
             t.email AS tenant_email, 
             p.title AS property_name, 
             p.location, 
             p.rent, 
             a.file_path
      FROM agreements a
      JOIN users t ON a.tenant_id = t.id
      JOIN properties p ON a.property_id = p.id
      WHERE a.landlord_id = ?
      ORDER BY a.created_at DESC
    `, [landlord_id]);

    res.json(rows);
  } catch (error) {
    console.error("Error fetching landlord agreements:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


/**
 * 👨‍💼 Tenant Dashboard - View All Agreements
 */
router.get("/tenant/my-agreements", verifyToken, requireRole("tenant"), async (req, res) => {
  try {
    const tenant_id = req.user.id;
    console.log("👤 Logged-in Tenant ID:", tenant_id);

    const [rows] = await db.query(`
      SELECT a.*, 
             l.name AS landlord_name, 
             p.title AS property_title
      FROM agreements a
      JOIN users l ON a.landlord_id = l.id
      JOIN properties p ON a.property_id = p.id
      WHERE a.tenant_id = ?
      ORDER BY a.created_at DESC
    `, [tenant_id]);

    console.log("🧾 Agreements fetched for tenant:", rows.length);
    res.json(rows);
  } catch (error) {
    console.error("Error fetching tenant agreements:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
