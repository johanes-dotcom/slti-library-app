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

// Membuat folder "uploads" otomatis jika belum ada jika frontend mengirim gambar
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
app.use("/uploads", express.static(uploadDir));

mongoose.connect("mongodb://localhost:27017/slti_library")
  .then(() => console.log("MongoDB Terhubung Sempurna!"))
  .catch(err => console.error("Gagal konek MongoDB:", err));

// ==================== SCHEMAS & MODELS ====================
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model("User", userSchema);

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  image: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});
const Book = mongoose.model("Book", bookSchema);

// ==================== CONFIG MULTER (UPLOAD) ====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// ==================== AUTO-GENERATE ADMIN ====================
const createAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ email: "admin@s1ti.test" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await User.create({ email: "admin@s1ti.test", password: hashedPassword });
      console.log("Akun default admin berhasil dibuat!");
    }
  } catch (error) {
    console.error("Gagal membuat user default:", error);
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
    const token = jwt.sign({ id: user._id }, "rahasia_super_aman", { expiresIn: "1h" });
    res.json({ message: "Login berhasil!", token, user: { id: user._id, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Ada masalah di server!" });
  }
});

// ==================== BOOK ENDPOINTS ====================
// Ambil Semua Daftar Buku
app.get("/api/books", async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data buku" });
  }
});

// Tambah Buku Baru dengan Dukungan Upload Gambar Opsional
app.post("/api/books", upload.single("image"), async (req, res) => {
  const { title, author } = req.body;
  try {
    if (!title || !author) return res.status(400).json({ message: "Judul dan penulis wajib diisi!" });
    
    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";
    
    const newBook = await Book.create({
      title,
      author,
      image: imagePath
    });
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({ message: "Gagal menambahkan buku" });
  }
});
