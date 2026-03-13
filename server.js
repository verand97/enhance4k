const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;

// Directories
const PUBLIC_DIR = path.join(__dirname, "public");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const PROCESSED_DIR = path.join(__dirname, "processed");

// Ensure directories exist
for (const dir of [UPLOAD_DIR, PROCESSED_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

app.use(cors());
app.use(express.json());
app.use(express.static(PUBLIC_DIR));
app.use("/processed", express.static(PROCESSED_DIR));

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    const safeBase = base.replace(/[^a-zA-Z0-9_-]/g, "_");
    const timestamp = Date.now();
    cb(null, `${safeBase}_${timestamp}${ext || ".mp4"}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 1024 * 1024 * 1024, // 1GB max
  },
  fileFilter: (req, file, cb) => {
    const allowed = ["video/mp4", "video/x-matroska", "video/quicktime", "video/webm"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Format video tidak didukung. Gunakan MP4, MKV, MOV, atau WebM."));
    }
    cb(null, true);
  },
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Enhance4K API berjalan." });
});

// Enhancement endpoint: benar-benar mengubah resolusi video ke 4K menggunakan FFmpeg
app.post("/api/enhance", upload.single("video"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "File video wajib diunggah." });
    }

    const inputPath = req.file.path;
    const ext = path.extname(inputPath) || ".mp4";
    const base = path.basename(inputPath, ext);
    const outputFileName = `${base}_enhanced4k${ext}`;
    const outputPath = path.join(PROCESSED_DIR, outputFileName);

    // Pastikan ffmpeg tersedia
    const ffmpeg = spawn("ffmpeg", ["-version"]);

    ffmpeg.on("error", () => {
      return res.status(500).json({
        error:
          "FFmpeg tidak ditemukan di sistem. Install FFmpeg dan pastikan perintah 'ffmpeg' tersedia di PATH.",
      });
    });

    // Setelah cek versi selesai, jalankan proses upscale
    ffmpeg.on("close", (code) => {
      if (code !== 0) {
        return res.status(500).json({
          error: "Gagal memeriksa FFmpeg. Pastikan FFmpeg terinstall dengan benar.",
        });
      }

      // Proses utama: upscale ke 4K menggunakan filter berkualitas tinggi
      const upscale = spawn(
        "ffmpeg",
        [
          "-y",
          "-i",
          inputPath,
          "-vf",
          "scale=3840:2160:flags=lanczos",
          "-c:a",
          "copy",
          outputPath,
        ],
        { stdio: "ignore" }
      );

      upscale.on("error", (err) => {
        console.error("FFmpeg error:", err);
        return res.status(500).json({ error: "Gagal menjalankan FFmpeg untuk memproses video." });
      });

      upscale.on("close", (upscaleCode) => {
        if (upscaleCode !== 0) {
          console.error("FFmpeg exit code:", upscaleCode);
          return res
            .status(500)
            .json({ error: "FFmpeg gagal memproses video. Periksa format atau ukuran file." });
        }

        const publicUrl = `/processed/${outputFileName}`;
        res.json({
          message: "Video berhasil di-upscale ke 4K menggunakan FFmpeg.",
          downloadUrl: publicUrl,
          resolution: "3840 x 2160",
        });
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Terjadi kesalahan saat memproses video." });
  }
});

// Fallback ke SPA
app.get("*", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Enhance4K server berjalan di http://localhost:${PORT}`);
});

