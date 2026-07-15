// ===== DATA (seed) =====
let semuaTugas = [
  { id: 1, namaTugas: "UAS Jaringan Komputer", kategori: "Kuliah", prioritas: "Tinggi", tenggat: "2026-08-02", catatan: "Semoga aku bisa", selesai: false, dibuat: 1 },
  { id: 2, namaTugas: "Olahraga pagi minimal 10 menit", kategori: "Kesehatan", prioritas: "Rendah", tenggat: "2026-07-10", catatan: "", selesai: true, dibuat: 2 },
  { id: 3, namaTugas: "Membeli buku bahasa inggris", kategori: "Belanja", prioritas: "Sedang", tenggat: "2026-07-15", catatan: "", selesai: false, dibuat: 3 }
];

let idBerikutnya = 4;
let filterAktif = "semua";

// ===== OFFCANVAS & TOAST INSTANCE =====
const offcanvasEl = document.getElementById('offcanvasTugas');
const offcanvasTugas = new bootstrap.Offcanvas(offcanvasEl);
const toastEl = document.getElementById('liveToast');
const liveToast = new bootstrap.Toast(toastEl, { delay: 3000 });

// ===== UTIL =====
function formatTanggal(tanggalStr) {
  const d = new Date(tanggalStr + "T00:00:00");
  const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return `${String(d.getDate()).padStart(2,'0')} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

function apakahTerlambat(tanggalStr, selesai) {
  if (selesai) return false;
  const hariIni = new Date(); hariIni.setHours(0,0,0,0);
  const d = new Date(tanggalStr + "T00:00:00");
  return d < hariIni;
}

function tampilkanToast(pesan) {
  document.getElementById('toastMsg').textContent = pesan;
  liveToast.show();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function kelasPrioritas(prioritas) {
  if (prioritas === "Tinggi") return "bg-danger";
  if (prioritas === "Sedang") return "bg-warning text-dark";
  return "bg-success";
}

// ===== FILTER =====
function setFilter(f) {
  filterAktif = f;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('btn-primary', 'active');
    btn.classList.add('btn-outline-primary');
  });
  const btnAktif = document.querySelector(`.filter-btn[data-filter="${f}"]`);
  btnAktif.classList.remove('btn-outline-primary');
  btnAktif.classList.add('btn-primary', 'active');
  render();
}

// ===== OFFCANVAS: MODE TAMBAH / EDIT =====
function bukaOffcanvasTambah() {
  document.getElementById('offcanvasTitle').textContent = "Tugas Baru";
  document.getElementById('editIndeks').value = -1;
  document.getElementById('fNamaTugas').value = "";
  document.getElementById('fKategori').value = "";
  document.getElementById('fPrioritas').value = "Sedang";
  document.getElementById('fTenggat').value = "";
  document.getElementById('fCatatan').value = "";
}

function bukaOffcanvasEdit(indeks) {
  const t = semuaTugas[indeks];
  document.getElementById('offcanvasTitle').textContent = "Edit Tugas";
  document.getElementById('editIndeks').value = indeks;
  document.getElementById('fNamaTugas').value = t.namaTugas;
  document.getElementById('fKategori').value = t.kategori;
  document.getElementById('fPrioritas').value = t.prioritas;
  document.getElementById('fTenggat').value = t.tenggat;
  document.getElementById('fCatatan').value = t.catatan;
  offcanvasTugas.show();
}

// ===== CREATE & UPDATE =====
function simpanTugas() {
  const indeks = Number(document.getElementById('editIndeks').value);
  const namaTugas = document.getElementById('fNamaTugas').value.trim();
  const kategori = document.getElementById('fKategori').value.trim() || "Umum";
  const prioritas = document.getElementById('fPrioritas').value;
  const tenggat = document.getElementById('fTenggat').value;
  const catatan = document.getElementById('fCatatan').value.trim();

  if (!namaTugas) { alert("Judul tugas tidak boleh kosong."); return; }
  if (!tenggat) { alert("Tenggat waktu harus diisi."); return; }

  if (indeks >= 0) {
    // UPDATE (Edit)
    semuaTugas[indeks].namaTugas = namaTugas;
    semuaTugas[indeks].kategori = kategori;
    semuaTugas[indeks].prioritas = prioritas;
    semuaTugas[indeks].tenggat = tenggat;
    semuaTugas[indeks].catatan = catatan;
    tampilkanToast("Tugas berhasil diperbarui!");
  } else {
    // CREATE (Tambah)
    semuaTugas.push({
      id: idBerikutnya,
      namaTugas, kategori, prioritas, tenggat, catatan,
      selesai: false,
      dibuat: idBerikutnya
    });
    idBerikutnya++;
    tampilkanToast("Tugas baru berhasil ditambahkan!");
  }

  offcanvasTugas.hide();
  render();
}

// ===== UPDATE: TANDAI SELESAI =====
function toggleSelesai(indeks) {
  semuaTugas[indeks].selesai = !semuaTugas[indeks].selesai;
  tampilkanToast(semuaTugas[indeks].selesai ? "Tugas ditandai selesai!" : "Tugas ditandai belum selesai.");
  render();
}

// ===== DELETE =====
function hapusTugas(indeks) {
  if (!confirm("Yakin ingin menghapus tugas ini?")) return;
  semuaTugas.splice(indeks, 1);
  tampilkanToast("Tugas berhasil dihapus!");
  render();
}

// ===== READ / RENDER =====
function render() {
  const total = semuaTugas.length;
  const selesai = semuaTugas.filter(t => t.selesai).length;
  const belum = total - selesai;
  const progres = total ? Math.round((selesai / total) * 100) : 0;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statBelum').textContent = belum;
  document.getElementById('statSelesai').textContent = selesai;
  document.getElementById('statProgress').textContent = progres + "%";
  document.getElementById('progressText').textContent = `${selesai} dari ${total} selesai`;
  document.getElementById('progressFill').style.width = progres + "%";
  document.getElementById('badgeCount').textContent = belum;

  // Buat daftar dengan indeks asli agar Edit/Hapus/Toggle tetap akurat setelah difilter/diurutkan
  let daftar = semuaTugas.map((t, i) => ({ ...t, indeksAsli: i }));

  if (filterAktif === "belum") daftar = daftar.filter(t => !t.selesai);
  if (filterAktif === "selesai") daftar = daftar.filter(t => t.selesai);

  const filterPrioritas = document.getElementById('priorityFilter').value;
  if (filterPrioritas !== "semua") daftar = daftar.filter(t => t.prioritas === filterPrioritas);

  const modeUrutan = document.getElementById('sortSelect').value;
  if (modeUrutan === "terbaru") daftar.sort((a, b) => b.dibuat - a.dibuat);
  if (modeUrutan === "terlama") daftar.sort((a, b) => a.dibuat - b.dibuat);
  if (modeUrutan === "tenggat") daftar.sort((a, b) => new Date(a.tenggat) - new Date(b.tenggat));

  const kontainer = document.getElementById('taskGrid');
  kontainer.innerHTML = "";

  if (daftar.length === 0) {
    kontainer.innerHTML = `<div class="col-12"><div class="empty-state">Belum ada tugas untuk ditampilkan.</div></div>`;
    return;
  }

  daftar.forEach(t => {
    const terlambat = apakahTerlambat(t.tenggat, t.selesai);
    const kolom = document.createElement('div');
    kolom.className = "col-12 col-md-6 col-lg-4";
    kolom.innerHTML = `
      <div class="card shadow-sm h-100 task-card ${t.selesai ? 'selesai' : ''}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <h6 class="card-title judul-tugas mb-0">${escapeHtml(t.namaTugas)}</h6>
            <span class="badge ${kelasPrioritas(t.prioritas)}">${t.prioritas}</span>
          </div>
          <div class="small fw-semibold text-secondary mb-2">${escapeHtml(t.kategori)}</div>
          <div class="small mb-1 ${terlambat ? 'tenggat-terlambat' : 'text-muted'}">
            <i class="bi bi-calendar-event"></i> Tenggat: ${formatTanggal(t.tenggat)}${terlambat ? ' (Terlambat!)' : ''}
          </div>
          ${t.catatan ? `<div class="small text-muted mb-2"><i class="bi bi-sticky"></i> ${escapeHtml(t.catatan)}</div>` : ''}
          <div class="mt-auto d-flex gap-2 flex-wrap pt-2">
            <button class="btn btn-sm btn-outline-success" onclick="toggleSelesai(${t.indeksAsli})">
              <i class="bi bi-check-lg"></i> ${t.selesai ? 'Batal' : 'Selesai'}
            </button>
            <button class="btn btn-sm btn-outline-primary" data-bs-toggle="offcanvas" data-bs-target="#offcanvasTugas" onclick="bukaOffcanvasEdit(${t.indeksAsli})">
              <i class="bi bi-pencil"></i> Edit
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="hapusTugas(${t.indeksAsli})">
              <i class="bi bi-trash"></i> Hapus
            </button>
          </div>
        </div>
      </div>
    `;
    kontainer.appendChild(kolom);
  });
}

// ===== INISIALISASI =====
render();
