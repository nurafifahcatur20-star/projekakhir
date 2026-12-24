const layanan = [
  {id:'L001', nama:'Ganti Oli', kategori:'Jasa', harga:80000, gambar:'oli', deskripsi:'Penggantian oli untuk kendaraan motor maupun mobil agar performa mesin tetap terjaga. Tarif jasa belum termasuk suku cadang.'},
  {id:'L002', nama:'Servis Rem', kategori:'Jasa', harga:150000, gambar:'rem', deskripsi:'Pemeriksaan dan perawatan sistem rem kendaraan motor dan mobil. Tarif jasa belum termasuk suku cadang.'},
  {id:'L003', nama:'Servis Rutin', kategori:'Jasa', harga:100000, gambar:'servis', deskripsi:'Pemeriksaan dan perawatan berkala untuk kendaraan motor atau mobil sesuai kebutuhan servis rutin.'},
  {id:'SC001', nama:'Oli Mesin', kategori:'Suku Cadang', harga:60000, stok:25, gambar:'botol', deskripsi:'Suku cadang oli mesin untuk membantu melumasi komponen mesin kendaraan motor maupun mobil.'},
  {id:'SC002', nama:'Kampas Rem', kategori:'Suku Cadang', harga:120000, stok:10, gambar:'kampas', deskripsi:'Komponen sistem pengereman kendaraan. Pastikan kesesuaian untuk motor atau mobil sebelum pemasangan.'},
  {id:'SC003', nama:'Busi', kategori:'Suku Cadang', harga:25000, stok:40, gambar:'busi', deskripsi:'Suku cadang sistem pengapian untuk kendaraan, cocok untuk kebutuhan servis kelistrikan.'}
];
function ambil(id) { return document.getElementById(id); }
function rupiah(angka) { return "Rp " + angka.toLocaleString("id-ID"); }
const pilihan = ambil("pilihan"), jumlah = ambil("jumlah"), total = ambil("total");
const tanggal = ambil("tanggal"), jam = ambil("jam"), polisi = ambil("polisi");
const kendaraan = ambil("kendaraan"), montir = ambil("montirPilihan");
const form = ambil("formPesan"), hasil = ambil("hasil");
const modal = new bootstrap.Modal(ambil("detailModal"));
let pilihanModal = "";

function tampilkanLayanan() {
  const kategori = ambil("filter").value;
  let isi = "", banyak = 0;
  for (const item of layanan) {
    if (kategori === "semua" || kategori === item.kategori) {
      isi += `<div class="col-md-6 col-lg-4"><div class="card service-card h-100">
        <img src="img/${item.gambar}.svg" class="card-img-top" alt="${item.nama}">
        <div class="card-body d-flex flex-column">
          <div class="mb-2"><span class="badge ${item.kategori === "Jasa" ? "badge-jasa" : "badge-suku"}">${item.kategori}</span></div>
          <h5 class="card-title fw-bold">${item.nama}</h5>
          <p class="card-text">${item.deskripsi}</p>
          ${item.stok === undefined ? "" : '<p class="small text-secondary">Stok: ' + item.stok + '</p>'}
          <div class="d-flex justify-content-between align-items-center mt-auto pt-2">
            <strong>${rupiah(item.harga)}</strong><button type="button" class="btn btn-outline-bengkel btn-sm" onclick="detail('${item.id}')">Detail</button>
          </div>
        </div></div></div>`;
      banyak++;
    }
  }
  ambil("daftarLayanan").innerHTML = isi;
  ambil("jumlahData").textContent = banyak + " pilihan tersedia";
}
function cari(id) { return layanan.find(item => item.id === id); }
function detail(id) {
  const item = cari(id);
  pilihanModal = id;
  ambil("judulModal").textContent = item.nama;
  ambil("deskripsiModal").textContent = item.deskripsi;
  ambil("hargaModal").textContent = "Harga: " + rupiah(item.harga);
  ambil("stokModal").textContent = item.stok === undefined ? "" : "Stok tersedia: " + item.stok;
  modal.show();
}
function validasiJadwal() {
  const sekarang = new Date().toLocaleString("sv-SE", {timeZone: "Asia/Jakarta"});
  tanggal.min = sekarang.slice(0, 10);
  jam.setCustomValidity("");
  if (!jam.disabled && tanggal.value === tanggal.min && jam.value && jam.value < sekarang.slice(11, 16)) {
    jam.setCustomValidity("Jam servis tidak boleh sudah lewat.");
  }
}
function aturForm() {
  const item = cari(pilihan.value);
  const servis = item && item.kategori === "Jasa";
  for (const bagian of document.querySelectorAll(".data-servis")) bagian.classList.toggle("d-none", !servis);
  for (const input of [kendaraan, polisi, tanggal, jam, montir]) {
    input.disabled = !servis;
    input.required = !!servis && input !== montir;
    if (!servis) input.value = input === montir ? "otomatis" : "";
  }
  ambil("infoPesanan").textContent = servis ? "Jenis kendaraan, nomor polisi lengkap, tanggal dan jam wajib diisi." : "Pembelian barang tidak memerlukan data kendaraan dan jadwal servis.";
  ambil("infoBiaya").textContent = servis ? "Biaya jasa belum termasuk suku cadang." : "Harga barang dikalikan jumlah pembelian.";
  ambil("pesan").placeholder = servis ? "Tuliskan keluhan kendaraan Anda..." : "Tambahkan catatan pembelian...";
  form.querySelector('button[type="submit"]').textContent = servis ? "Pesan Servis" : "Pesan Suku Cadang";
  validasiJadwal();
  hitungTotal();
}
function hitungTotal() {
  const item = cari(pilihan.value);
  jumlah.max = item && item.stok !== undefined ? item.stok : 100;
  total.value = rupiah(item && jumlah.checkValidity() ? item.harga * Number(jumlah.value) : 0);
}
function pilihPesanan(id) {
  pilihan.value = id;
  jumlah.value = 1;
  aturForm();
  ambil("booking").scrollIntoView();
}
ambil("filter").onchange = tampilkanLayanan;
pilihan.onchange = aturForm;
jumlah.oninput = hitungTotal;
tanggal.onchange = validasiJadwal;
jam.oninput = validasiJadwal;
ambil("pesanModal").onclick = function () { modal.hide(); pilihPesanan(pilihanModal); };
for (const tombol of document.querySelectorAll(".pilih-montir")) {
  tombol.onclick = function () {
    if (!cari(pilihan.value) || cari(pilihan.value).kategori !== "Jasa") pilihPesanan("L001");
    montir.value = tombol.dataset.montir;
    ambil("booking").scrollIntoView();
  };
}

function ringkasan(label, nilai) {
  const baris = document.createElement("div");
  baris.textContent = label + ": " + nilai;
  hasil.appendChild(baris);
}
form.onsubmit = function (e) {
  e.preventDefault();
  ambil("nama").value = ambil("nama").value.trim();
  polisi.value = polisi.value.trim().toUpperCase().replace(/^([A-Z]{1,2}) *([0-9]{1,4}) *([A-Z]{1,3})$/, "$1 $2 $3");
  validasiJadwal();
  hitungTotal();
  form.classList.add("was-validated");
  hasil.classList.add("d-none");
  if (!form.checkValidity()) return;
  const item = cari(pilihan.value), servis = item.kategori === "Jasa";
 hasil.innerHTML = servis ? '<h5 class="fw-bold">Pemesanan Servis Berhasil!</h5>' : '<h5 class="fw-bold">Pemesanan Suku Cadang Berhasil!</h5>';
  ringkasan("Nama", ambil("nama").value);
  ringkasan("Email", ambil("email").value);
  ringkasan("Nomor Telepon", ambil("telepon").value);
  ringkasan("Jenis Pesanan", servis ? "Jasa Servis" : "Pembelian Suku Cadang");
  ringkasan("Waktu Pemesanan", new Date().toLocaleString("id-ID", {timeZone: "Asia/Jakarta"}) + " WIB");
  if (servis) {
    ringkasan("Jenis Kendaraan", kendaraan.value);
    ringkasan("Nomor Polisi", polisi.value);
    ringkasan("Montir", montir.options[montir.selectedIndex].text);
    ringkasan("Tanggal Servis", tanggal.value.split("-").reverse().join("-"));
    ringkasan("Jam Servis", jam.value + " WIB");
  }
  ringkasan(servis ? "Layanan" : "Suku Cadang", item.nama);
  ringkasan("Jumlah", jumlah.value);
  ringkasan("Total Biaya", total.value);
  ringkasan("Keterangan", ambil("pesan").value || "-");
  ringkasan("Catatan", "Simulasi pemesanan. Data belum dikirim ke bengkel dan ketersediaan montir belum dikonfirmasi.");
  hasil.classList.remove("d-none");
  form.reset();
  pilihan.value = "L001";
  form.classList.remove("was-validated");
  aturForm();
  hasil.scrollIntoView();
};
function tampilkanGaleri() {
  const galeri = [{gambar:"servis", judul:"Servis Rutin Motor & Mobil"}, {gambar:"rem", judul:"Pemeriksaan Rem Kendaraan"}, {gambar:"busi", judul:"Pengecekan Suku Cadang"}];
  let isi = "";
  for (const item of galeri) isi += `<div class="col-md-4"><img src="img/${item.gambar}.svg" class="gallery-img" alt="${item.judul}"><h6 class="text-center mt-2">${item.judul}</h6></div>`;
  ambil("galeri").innerHTML = isi;
}
for (const kategori of ["Jasa", "Suku Cadang"]) {
  const grup = document.createElement("optgroup");
  grup.label = kategori === "Jasa" ? "Jasa Servis" : kategori;
  for (const item of layanan) if (item.kategori === kategori) grup.appendChild(new Option(item.nama, item.id));
  pilihan.appendChild(grup);
}
for (const link of document.querySelectorAll(".navbar a[href^='#']")) {
  link.onclick = function () {
    if (ambil("menu").classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(ambil("menu")).hide();
  };
}
pilihan.value = "L001";
tampilkanLayanan();
tampilkanGaleri();
aturForm();
