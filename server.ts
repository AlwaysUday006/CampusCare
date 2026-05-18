import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import cookieParser from "cookie-parser";
import fs from "fs";
import { Server as SocketIOServer } from "socket.io";
import http from "http";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret_jwt_key_that_is_long_enough";

async function seedDatabase() {
  const existingAdmin = await prisma.user.findUnique({ where: { email: "admin@g.com" } });
  let adminId = "";
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("admin", 10);
    const newAdmin = await prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@g.com",
        password: hashedPassword,
        role: "admin",
      }
    });
    adminId = newAdmin.id;
  } else {
    adminId = existingAdmin.id;
  }

  const complaintsCount = await prisma.complaint.count();
  if (complaintsCount === 0) {
    const sampleComplaints = [
      { title: "Broken classroom projector", category: "Infrastructure", description: "The projector in Room 304 is completely broken and shows a blue tint.", status: "Submitted" },
      { title: "Hostel water leakage", category: "Hostel", description: "There is constant water leakage from the ceiling in Block A, Room 102.", status: "In Review" },
      { title: "WiFi not working", category: "IT", description: "The library public WiFi keeps dropping connection every 5 minutes.", status: "Resolved" },
      { title: "Library AC issue", category: "Infrastructure", description: "The central AC in the 2nd floor of the library is not cooling.", status: "Submitted" },
      { title: "Dirty washroom complaint", category: "Other", description: "Washrooms near the main auditorium have not been cleaned since yesterday.", status: "In Review" },
      { title: "Cafeteria hygiene issue", category: "Other", description: "Found a bug in the food served at the main cafeteria.", status: "Resolved" }
    ];

    for (const c of sampleComplaints) {
      // Offset timestamps slightly for realism
      const createdAt = new Date();
      createdAt.setHours(createdAt.getHours() - Math.floor(Math.random() * 48));
      
      await prisma.complaint.create({
        data: {
          ...c,
          createdAt,
          updatedAt: createdAt,
          userId: adminId // Just using admin's ID since we need a valid userId
        }
      });
    }
    console.log("Database seeded with sample complaints.");
  }
}

export async function startServer() {
  await seedDatabase();
  const app = express();
  const PORT = 3000;
  
  const server = http.createServer(app);
  const io = new SocketIOServer(server, { cors: { origin: "*" } });

  if (!fs.existsSync("public/uploads")) {
    fs.mkdirSync("public/uploads", { recursive: true });
  }

  app.use(express.json());
  app.use(cookieParser());
  app.use("/uploads", express.static(path.join(process.cwd(), "public/uploads")));

  // Multer setup
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "public/uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
  });
  const upload = multer({ storage });

  // Public Complaints
  app.get("/api/complaints/public", async (req, res) => {
    try {
      const complaints = await prisma.complaint.findMany({
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          status: true,
          imageUrl: true,
          createdAt: true,
          // Explicitly excluding user data
        },
        orderBy: { createdAt: "desc" }
      });
      res.json(complaints);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Auth Middleware
  const authenticate = (req: Request, res: Response, next: NextFunction): void => {
    const token = req.cookies.token;
    if (!token) {
       res.status(401).json({ error: "Unauthorized" });
       return;
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      (req as any).user = decoded;
      next();
    } catch {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const authorizeAdmin = (req: Request, res: Response, next: NextFunction): void => {
    if ((req as any).user.role !== "admin") {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };

  // API Routes
  
  // Auth
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) { res.status(400).json({ error: "Email exists" }); return; }
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: { name, email, password: hashedPassword, role: email.includes("admin") ? "admin" : "student" }
      });
      res.json({ message: "Registered", user: { id: user.id, email: user.email, role: user.role } });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) { res.status(400).json({ error: "Invalid credentials" }); return; }
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) { res.status(400).json({ error: "Invalid credentials" }); return; }

      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "1d" });
      res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
      res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token", { httpOnly: true, secure: true, sameSite: "none" });
    res.json({ message: "Logged out" });
  });

  app.get("/api/auth/me", authenticate, async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: (req as any).user.userId }, select: { id: true, name: true, email: true, role: true } });
    res.json({ user });
  });

  // Complaints
  app.get("/api/complaints", authenticate, async (req, res) => {
    const user = (req as any).user;
    if (user.role === "admin") {
      const complaints = await prisma.complaint.findMany({ include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" } });
      res.json(complaints);
    } else {
      const complaints = await prisma.complaint.findMany({ where: { userId: user.userId }, orderBy: { createdAt: "desc" } });
      res.json(complaints);
    }
  });

  app.get("/api/complaints/:id", authenticate, async (req, res) => {
    const user = (req as any).user;
    const complaint = await prisma.complaint.findUnique({ where: { id: req.params.id }, include: { user: { select: { name: true, email: true } } } });
    if (!complaint) {
       res.status(404).json({ error: "Not found" });
       return;
    }
    if (user.role !== "admin" && complaint.userId !== user.userId) {
       res.status(403).json({ error: "Forbidden" });
       return;
    }
    res.json(complaint);
  });

  app.post("/api/complaints", authenticate, upload.single("image"), async (req, res) => {
    try {
      const { title, description, category } = req.body;
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
      const complaint = await prisma.complaint.create({
        data: { title, description, category, imageUrl, userId: (req as any).user.userId },
        include: { user: { select: { name: true, email: true } } }
      });
      io.emit("complaint_created", complaint);
      res.json(complaint);
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.put("/api/complaints/:id", authenticate, authorizeAdmin, async (req, res) => {
    try {
      const { status, assignedTo } = req.body;
      const dataToUpdate: any = { status, assignedTo };
      
      if (status === "Resolved") {
        dataToUpdate.resolvedAt = new Date();
      } else {
        dataToUpdate.resolvedAt = null;
      }

      const complaint = await prisma.complaint.update({
        where: { id: req.params.id },
        data: dataToUpdate,
        include: { user: { select: { name: true, email: true } } }
      });
      io.emit("complaint_updated", complaint);
      res.json(complaint);
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.delete("/api/complaints/:id", authenticate, authorizeAdmin, async (req, res) => {
    try {
      await prisma.complaint.delete({ where: { id: req.params.id } });
      io.emit("complaint_deleted", req.params.id);
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // Analytics
  app.get("/api/analytics", authenticate, authorizeAdmin, async (req, res) => {
    const total = await prisma.complaint.count();
    const open = await prisma.complaint.count({ where: { status: { not: "Resolved" } } });
    const resolved = await prisma.complaint.count({ where: { status: "Resolved" } });
    
    const byCategoryRaw = await prisma.complaint.groupBy({ by: ["category"], _count: { _all: true } });
    const byCategory = byCategoryRaw.map(x => ({ name: x.category, value: x._count._all }));
    
    res.json({ total, open, resolved, byCategory });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
