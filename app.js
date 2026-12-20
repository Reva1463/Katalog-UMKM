const isi = document.getElementById("isi");
const WARNA = ["#b93f2a", "#14533c", "#1f5f99", "#8a4b08", "#7a3b78"];
const daftarKategori = [...new Set(DATA_UMKM.map((u) => u.kategori))].sort();
const warna = (k) => WARNA[daftarKategori.indexOf(k) % WARNA.length];
const aman = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let pilihan = "Semua",
  kata = "";

const gambar = (u) =>
  `<div class="gambar">${
    u.foto
      ? `<img src="${aman(u.foto)}" alt="Foto ${aman(u.nama)}" loading="lazy">`
      : `<span aria-hidden="true">${aman(u.nama.replace(/^Contoh /, "").charAt(0))}</span>`
  }</div>`;

const kartu = (
  u,
) => `<a class="kartu" style="--warna:${warna(u.kategori)}" href="#/umkm/${DATA_UMKM.indexOf(u)}">
  <div class="tenda"></div>${gambar(u)}
  <div class="teks"><h3>${aman(u.nama)}</h3><span class="kat">${aman(u.kategori)}</span><p>${aman(u.deskripsi)}</p></div></a>`;

// Deretan booth di beranda: warna atap, tulisan papan
const BOOTH = [
  ["#b93f2a", "Kuliner"],
  ["#1f5f99", "Dagang"],
  ["#8a4b08", "Jasa"],
];
const booth = ([w, label]) => `<svg viewBox="0 0 240 210">
  <path d="M28 60V200M212 60V200" stroke="#8a5a2b" stroke-width="8"/>
  <path d="M30 14H210L232 62H8Z" fill="${w}"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${8 + i * 28} 62h28v8a14 14 0 0 1-28 0Z" fill="${i % 2 ? "#fff3d1" : w}"/>`).join("")}
  <rect x="18" y="132" width="204" height="14" rx="4" fill="#f2b731"/>
  <rect x="26" y="146" width="188" height="56" fill="#c98a4b"/>
  <rect x="62" y="158" width="116" height="30" rx="6" fill="#fff3d1"/>
  <text x="120" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="#17281f">${label}</text>
  <g fill="#fff3d1"><circle cx="66" cy="119" r="13"/><circle cx="92" cy="121" r="11"/><rect x="140" y="104" width="20" height="28" rx="5"/><rect x="166" y="112" width="22" height="20" rx="5"/></g>
</svg>`;
const pemandangan = `<div class="booth" aria-hidden="true">${BOOTH.map(booth).join("")}</div>`;

function beranda() {
  isi.innerHTML = `<section class="hero"><div>
      <h1>Belanja dari tetangga di Widengan</h1>
      <p>Temukan makanan, dagang, dan jasa warga desa, lalu hubungi pemiliknya langsung.</p>
      <a class="tombol" href="#/katalog">Lihat katalog</a>
    </div>
    ${pemandangan}</section>
    <section class="bagian"><h2>Usaha warga</h2>
      <div class="grid">${DATA_UMKM.slice(0, 3).map(kartu).join("")}</div></section>`;
}

function katalog() {
  isi.innerHTML = `<section class="bagian"><h1>Katalog UMKM</h1>
    <input class="cari" type="search" placeholder="Cari nama usaha atau produk" aria-label="Cari UMKM" value="${aman(kata)}">
    <div class="filter">${["Semua", ...daftarKategori].map((k) => `<button type="button" data-k="${aman(k)}">${aman(k)}</button>`).join("")}</div>
    <p class="jumlah" aria-live="polite"></p><div id="hasil"></div></section>`;
  const saring = () => {
    const q = kata.trim().toLowerCase();
    const hasil = DATA_UMKM.filter(
      (u) =>
        (pilihan === "Semua" || u.kategori === pilihan) &&
        `${u.nama} ${u.deskripsi} ${u.kategori}`.toLowerCase().includes(q),
    );
    isi.querySelector(".jumlah").textContent =
      `${hasil.length} usaha ditemukan`;
    isi.querySelector("#hasil").innerHTML = hasil.length
      ? `<div class="grid">${hasil.map(kartu).join("")}</div>`
      : `<div class="kosong">Belum ada usaha yang cocok. Coba kata lain atau pilih "Semua".</div>`;
    isi
      .querySelectorAll("[data-k]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === pilihan));
  };
  isi.querySelector(".cari").oninput = (e) => {
    kata = e.target.value;
    saring();
  };
  isi.querySelector(".filter").onclick = (e) => {
    if (e.target.dataset.k) {
      pilihan = e.target.dataset.k;
      saring();
    }
  };
  saring();
}

function detail(u) {
  if (!u) return katalog();
  let nomor = String(u.telepon || "").replace(/\D/g, "");
  if (nomor.startsWith("0")) nomor = "62" + nomor.slice(1);
  
  isi.innerHTML = `<section class="bagian"><a href="#/katalog">Kembali ke katalog</a>
    <div class="detail" style="--warna:${warna(u.kategori)}">${gambar(u)}
    <div><h1>${aman(u.nama)}</h1><span class="kat">${aman(u.kategori)}</span>
      <p>${aman(u.deskripsi)}</p>
      <dl><dt>Alamat</dt><dd>${aman(u.alamat)}</dd>
        <dt>Telepon</dt><dd>${aman(u.telepon) || "Belum tersedia"}</dd>
        <dt>Jam buka</dt><dd>${aman(u.jam) || "Belum tersedia"}</dd></dl>
      <div class="aksi">
        ${nomor ? `<a class="tombol" href="https://wa.me/${nomor}" target="_blank" rel="noopener">Chat WhatsApp</a>` : ""}
      </div></div></div></section>`;
}

function tentang() {
  isi.innerHTML = `<section class="bagian prosa"><h1>Tentang katalog ini</h1>
    <p>Website ini mengumpulkan informasi usaha warga Desa Widengan dalam satu tempat, dikelompokkan menurut bidang usaha.</p>
    <p>Dikembangkan oleh Reva Anindya Octavina, mahasiswa D4 Manajemen Informatika Universitas Negeri Surabaya, dalam kegiatan Studi Independen bersama PT. Mitra Talenta Group (Celerates).</p></section>`;
}

function rute() {
  const [halaman = "", id] = location.hash.replace(/^#\/?/, "").split("/");
  if (halaman === "katalog") katalog();
  else if (halaman === "umkm") detail(DATA_UMKM[id]);
  else if (halaman === "tentang") tentang();
  else beranda();
  const aktif = halaman === "umkm" ? "katalog" : halaman || "beranda";
  document
    .querySelectorAll("[data-nav]")
    .forEach((a) =>
      a.dataset.nav === aktif
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"),
    );
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => {
  rute();
  isi.focus({ preventScroll: true });
});
rute();
