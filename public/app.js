const videoInput = document.getElementById("video-input");
const dropzone = document.getElementById("dropzone");
const fileInfo = document.getElementById("file-info");
const fileNameEl = document.getElementById("file-name");
const fileMetaEl = document.getElementById("file-meta");
const clearFileBtn = document.getElementById("clear-file");
const enhanceBtn = document.getElementById("enhance-btn");
const enhanceBtnLabel = document.getElementById("enhance-btn-label");
const helperText = document.getElementById("helper-text");
const errorText = document.getElementById("error-text");
const profileSelect = document.getElementById("profile-select");
const progressWrapper = document.getElementById("progress-wrapper");
const progressBar = document.getElementById("progress-bar");
const progressLabel = document.getElementById("progress-label");
const progressPercent = document.getElementById("progress-percent");
const yearSpan = document.getElementById("year");

let selectedFile = null;
let fakeProgressTimer = null;

if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

function formatBytes(bytes) {
  if (bytes === 0 || !Number.isFinite(bytes)) return "0 B";
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(1)} ${sizes[i]}`;
}

function resetState() {
  selectedFile = null;
  if (fakeProgressTimer) {
    clearInterval(fakeProgressTimer);
    fakeProgressTimer = null;
  }
  fileInfo.classList.add("hidden");
  enhanceBtn.disabled = true;
  enhanceBtnLabel.textContent = "Enhance ke 4K Sekarang";
  progressWrapper.classList.add("hidden");
  progressBar.style.width = "0%";
  progressPercent.textContent = "0%";
  progressLabel.textContent = "Menyiapkan pemrosesan...";
  errorText.classList.add("hidden");
  errorText.textContent = "";
  helperText.classList.remove("text-red-300");
}

function showFile(file) {
  selectedFile = file;
  fileNameEl.textContent = file.name;
  fileMetaEl.textContent = `${formatBytes(file.size)} • ${file.type || "video"}`;
  fileInfo.classList.remove("hidden");
  enhanceBtn.disabled = false;
}

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("border-cyan-400", "bg-slate-900");
});

dropzone.addEventListener("dragleave", (e) => {
  e.preventDefault();
  dropzone.classList.remove("border-cyan-400", "bg-slate-900");
});

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("border-cyan-400", "bg-slate-900");
  const file = e.dataTransfer.files[0];
  if (file) {
    handleFile(file);
  }
});

dropzone.addEventListener("click", () => {
  videoInput.click();
});

videoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    handleFile(file);
  }
});

clearFileBtn.addEventListener("click", () => {
  videoInput.value = "";
  resetState();
});

function handleFile(file) {
  const maxSize = 1024 * 1024 * 1024; // 1GB
  if (file.size > maxSize) {
    errorText.textContent = "Ukuran file melebihi 1GB. Pilih video yang lebih kecil.";
    errorText.classList.remove("hidden");
    return;
  }

  const allowed = ["video/mp4", "video/x-matroska", "video/quicktime", "video/webm"];
  if (file.type && !allowed.includes(file.type)) {
    errorText.textContent = "Format video tidak didukung. Gunakan MP4, MKV, MOV, atau WebM.";
    errorText.classList.remove("hidden");
    return;
  }

  errorText.classList.add("hidden");
  errorText.textContent = "";
  showFile(file);
}

function startFakeProgress() {
  let current = 0;
  progressWrapper.classList.remove("hidden");
  progressBar.style.width = "0%";
  progressPercent.textContent = "0%";
  progressLabel.textContent = "Mengunggah & memproses video...";

  fakeProgressTimer = setInterval(() => {
    if (current < 80) {
      current += Math.random() * 8;
      if (current > 80) current = 80;
      progressBar.style.width = `${current}%`;
      progressPercent.textContent = `${Math.round(current)}%`;
    }
  }, 400);
}

async function enhance() {
  if (!selectedFile) return;

  enhanceBtn.disabled = true;
  enhanceBtnLabel.textContent = "Memproses...";
  helperText.classList.remove("text-red-300");
  errorText.classList.add("hidden");
  errorText.textContent = "";

  startFakeProgress();

  const formData = new FormData();
  formData.append("video", selectedFile);
  formData.append("profile", profileSelect.value);

  try {
    const response = await fetch("/api/enhance", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Gagal memproses video.");
    }

    if (fakeProgressTimer) {
      clearInterval(fakeProgressTimer);
      fakeProgressTimer = null;
    }
    progressBar.style.width = "100%";
    progressPercent.textContent = "100%";
    progressLabel.textContent = "Selesai diproses (simulasi).";

    enhanceBtnLabel.textContent = "Diproses • Unduh Hasil";
    enhanceBtn.disabled = false;

    const url = data.downloadUrl;
    if (url) {
      helperText.innerHTML =
        `<a href="${url}" class="text-cyan-300 underline" download>Klik di sini untuk mengunduh video 4K</a> ` +
        `<span class="text-slate-400">(${data.resolution || "3840 × 2160"})</span>`;
    } else {
      helperText.textContent = "Video berhasil diproses. Endpoint tidak mengembalikan URL unduhan.";
    }
  } catch (err) {
    console.error(err);
    if (fakeProgressTimer) {
      clearInterval(fakeProgressTimer);
      fakeProgressTimer = null;
    }
    progressWrapper.classList.add("hidden");
    progressBar.style.width = "0%";
    progressPercent.textContent = "0%";
    progressLabel.textContent = "Menyiapkan pemrosesan...";

    enhanceBtn.disabled = false;
    enhanceBtnLabel.textContent = "Enhance ke 4K Sekarang";
    errorText.textContent = err.message || "Terjadi kesalahan saat memproses video.";
    errorText.classList.remove("hidden");
    helperText.classList.add("text-red-300");
  }
}

enhanceBtn.addEventListener("click", enhance);

