import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = "rahasia_super_aman";

// Setup folder uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
app.use("/uploads", express.static(uploadDir));

// Koneksi MongoDB
mongoose
  .connect("mongodb://localhost:27017/slti_library")
  .then(() => console.log("MongoDB Terhubung Sempurna!"))
  .catch((err) => console.error("Gagal konek MongoDB:", err));

// ==================== SCHEMAS & MODELS ====================
const userSchema = new mongoose.Schema({
  name: { type: String, default: "Admin S1TI" },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});
const User = mongoose.model("User", userSchema);

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  image: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
});
const Book = mongoose.model("Book", bookSchema);

// ==================== MIDDLEWARE AUTH ====================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Akses ditolak, token hilang!" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Token tidak valid atau kedaluwarsa!" });
    req.user = user;
    next();
  });
};

// ==================== CONFIG MULTER ====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// ==================== AUTO-GENERATE ADMIN ====================
const createAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ email: "admin@s1ti.test" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await User.create({
        name: "Admin S1TI",
        email: "admin@s1ti.test",
        password: hashedPassword,
      });
      console.log("Akun default admin berhasil dibuat!");
    }
  } catch (error) {
    console.error(error);
  }
};
createAdminUser();

// ==================== AUTH ENDPOINTS ====================
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Email tidak terdaftar!" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Password salah!" });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login berhasil!",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Ada masalah di server!" });
  }
});

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Gagal memuat profil" });
  }
});

// ==================== BOOK ENDPOINTS ====================

// 1) Ambil Semua Daftar Buku + Populate Data Pembuat
app.get("/api/books", async (req, res) => {
  try {
    const books = await Book.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data buku" });
  }
});

// 2) Tambah Buku Baru (wajib authenticateToken)
app.post("/api/books", authenticateToken, upload.single("image"), async (req, res) => {
  const { title, author } = req.body;
  try {
    if (!title || !author) return res.status(400).json({ message: "Judul dan penulis wajib diisi!" });

    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

    const newBook = await Book.create({
      title,
      author,
      image: imagePath,
      createdBy: req.user.id,
    });

    const populatedBook = await Book.findById(newBook._id).populate("createdBy", "name email");
    res.status(201).json(populatedBook);
  } catch (error) {
    res.status(500).json({ message: "Gagal menambahkan buku" });
  }
});

app.listen(5000, () => console.log("Backend berjalan di http://localhost:5000"));

