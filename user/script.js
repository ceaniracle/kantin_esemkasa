// user/script.js

// --- DATA APLIKASI (Hanya data statis Kantin/Menu) ---
const dataApp = {
    "kantins": [
        { "idKantin": "K001", "namaKantin": "Bu Maulida", "deskripsi": "Es Pop Ice, Bakso, Nasi Campur, Jajan Beraneka Ragam" },
        { "idKantin": "K002", "namaKantin": "Bu Rima", "deskripsi": "Nasi Tempong, Nasi Pecel, Cireng, Jajan Beraneka Ragam" },
        { "idKantin": "K003", "namaKantin": "Bu Naryo", "deskripsi": "Nasi Ayam Geprek, Berbagai Gorengan, Jajan Beraneka Ragam" },
        { "idKantin": "K004", "namaKantin": "Bu Tanto", "deskripsi": "Kebab, Beraneka Macam Keripik, Gorengan, Jajan Beraneka Ragam" },
        { "idKantin": "K005", "namaKantin": "Bu Anita", "deskripsi": "Soto, Jus Buah, Berbagai Gorengan, Jajan Beraneka Ragam" },
        { "idKantin": "K006", "namaKantin": "Pak Hadi", "deskripsi": "Nasi Goreng, Berbagai Gorengan, Jajan Beraneka Ragam" }
    ],
    "menus": [
        { "idMenu": "M001", "idKantin": "K001", "namaMenu": "Es Pop Ice", "harga": 5000, "tipe": "varian", "varian": ["Cokelat", "Stroberi", "Taro", "Vanilla"] },
        { "idMenu": "M002", "idKantin": "K001", "namaMenu": "Pop Mie", "harga": 7000, "tipe": "varian", "varian": ["Ayam Bawang", "Soto", "Kari Ayam"] },
        { "idMenu": "M003", "idKantin": "K001", "namaMenu": "Bakso", "harga": 12000, "tipe": "standar" },
        { "idMenu": "M004", "idKantin": "K001", "namaMenu": "Nasi Campur", "harga": 10000, "tipe": "standar" },
        { "idMenu": "M005", "idKantin": "K002", "namaMenu": "Nasi Tempong", "harga": 15000, "tipe": "standar" },
        { "idMenu": "M006", "idKantin": "K002", "namaMenu": "Nasi Pecel", "harga": 10000, "tipe": "standar" },
        { "idMenu": "M007", "idKantin": "K003", "namaMenu": "Nasi Ayam Geprek", "harga": 15000, "tipe": "standar" },
        { "idMenu": "M008", "idKantin": "K004", "namaMenu": "Kebab", "harga": 18000, "tipe": "standar" },
        { "idMenu": "M009", "idKantin": "K005", "namaMenu": "Soto", "harga": 13000, "tipe": "standar" },
        { "idMenu": "M010", "idKantin": "K005", "namaMenu": "Jus Buah", "harga": 8000, "tipe": "varian", "varian": ["Alpukat", "Mangga", "Jeruk"] },
        { "idMenu": "M011", "idKantin": "K006", "namaMenu": "Nasi Goreng", "harga": 14000, "tipe": "standar" },
        { "idMenu": "M012", "idKantin": "K001", "namaMenu": "Jajan/Gorengan", "harga": 2000, "tipe": "varian", "varian": ["Tahu Isi", "Tempe", "Ote-Ote"] }
    ],
    "users": [{"idUser": "U001", "nama": "Budi Pembeli", "password": "123", "role": "siswa"}]
};
// --- END DATA APLIKASI ---

let keranjang = []; 
let keranjangModal;
let ongkir = 0;
const BIAYA_ONGKIR = 2000;
const USER_ID_SIMULASI = 'U001'; 
const LS_PESANANS_KEY = 'kantinEsemkasa_Pesanans'; // Kunci localStorage

// FUNGSI BARU: Memuat data transaksi dari localStorage
function loadDataTransaksi() {
    const dataString = localStorage.getItem(LS_PESANANS_KEY);
    return dataString ? JSON.parse(dataString) : { pesanans: [], detailPesanans: [] };
}

// FUNGSI BARU: Menyimpan data transaksi ke localStorage
function saveDataTransaksi(pesanans, detailPesanans) {
    const dataToSave = { pesanans, detailPesanans };
    localStorage.setItem(LS_PESANANS_KEY, JSON.stringify(dataToSave));
}


document.addEventListener('DOMContentLoaded', () => {
    keranjangModal = new bootstrap.Modal(document.getElementById('keranjangModal'));
    displayKantin(dataApp.kantins);

    document.getElementById('keranjang-btn').addEventListener('click', () => {
        tampilkanKeranjang();
        keranjangModal.show();
    });
    document.getElementById('btn-checkout').addEventListener('click', konfirmasiPesanan);
});


// =======================
// TAHAP 1 & 2: NAVIGASI & MENU (Tidak Berubah)
// =======================

function kembaliKeKantin() {
    document.getElementById('section-menu').style.display = 'none';
    document.getElementById('section-kantin').style.display = 'block';
}

function displayKantin(kantins) {
    const container = document.getElementById('daftar-kantin');
    container.innerHTML = ''; 

    kantins.forEach(kantin => {
        const cardHtml = `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="card shadow-sm h-100 card-kantin">
                    <div class="card-body">
                        <h5 class="card-title text-primary">⭐ ${kantin.namaKantin}</h5>
                        <p class="card-text text-muted">${kantin.deskripsi}</p>
                        <button class="btn btn-sm btn-success w-100" onclick="lihatMenu('${kantin.idKantin}', '${kantin.namaKantin}')">Lihat Menu</button>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', cardHtml);
    });
}

function lihatMenu(idKantin, namaKantin) {
    document.getElementById('section-kantin').style.display = 'none';
    document.getElementById('section-menu').style.display = 'block';
    document.getElementById('nama-kantin-terpilih').textContent = namaKantin;

    const menuKantin = dataApp.menus.filter(menu => menu.idKantin === idKantin);
    const menuListContainer = document.getElementById('menu-list');
    menuListContainer.innerHTML = '';
    
    menuKantin.forEach(menu => {
        const varianSelectId = `varian-${menu.idMenu}`;
        
        let dynamicInput = '';

        if (menu.tipe === 'varian') {
             dynamicInput = `
                <div>
                    <select id="${varianSelectId}" class="form-select form-select-sm my-2">
                        <option value="" selected disabled>Pilih Varian (Wajib)</option>
                        ${menu.varian.map(v => `<option value="${v}">${v}</option>`).join('')}
                    </select>
                </div>`;
        } else {
             dynamicInput = `<input type="hidden" id="${varianSelectId}" value="Standar">`;
        }

        const menuItemHtml = `
            <div class="col-12">
                <div class="card shadow-sm">
                    <div class="card-body d-flex justify-content-between align-items-center">
                        <div>
                            <h5 class="mb-0">${menu.namaMenu}</h5>
                            <p class="text-success fw-bold mb-0">Rp ${menu.harga.toLocaleString('id-ID')}</p>
                            ${dynamicInput}
                        </div>
                        <div class="text-end">
                            <input type="number" id="qty-${menu.idMenu}" value="1" min="1" class="form-control form-control-sm mb-1" style="width: 70px;">
                            <button class="btn btn-warning btn-sm" onclick="addToCart('${menu.idMenu}', ${menu.harga}, '${menu.namaMenu}', '${varianSelectId}')">
                                + Keranjang
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        menuListContainer.insertAdjacentHTML('beforeend', menuItemHtml);
    });
}

function addToCart(idMenu, harga, namaMenu, varianSelectId) {
    const qty = parseInt(document.getElementById(`qty-${idMenu}`).value) || 1;
    const varianElement = document.getElementById(varianSelectId);
    let catatan = '';

    if (varianElement.tagName === 'SELECT' && !varianElement.value) {
        alert('Mohon pilih varian/rasa terlebih dahulu!');
        return;
    }
    if (varianElement.tagName === 'SELECT') {
        catatan = varianElement.value;
    } else {
        catatan = 'Standar';
    }

    const existingItemIndex = keranjang.findIndex(item => item.id === idMenu && item.catatan === catatan);

    if (existingItemIndex !== -1) {
        keranjang[existingItemIndex].qty += qty;
    } else {
        keranjang.push({ id: idMenu, nama: namaMenu, harga: harga, qty: qty, catatan: catatan });
    }
    
    document.getElementById('jumlah-keranjang').textContent = keranjang.reduce((sum, item) => sum + item.qty, 0);
    alert(`${qty}x ${namaMenu} (${catatan}) berhasil ditambahkan ke keranjang!`);
}

// =======================
// TAHAP 3: CHECKOUT (KERANJANG MODAL) (Logika tampilan tidak berubah)
// =======================

function tampilkanKeranjang() {
    const detailContainer = document.getElementById('detail-item-keranjang');
    let subtotal = 0;

    if (keranjang.length === 0) {
        detailContainer.innerHTML = '<p class="text-muted text-center">Keranjang masih kosong.</p>';
        document.getElementById('btn-checkout').disabled = true;
    } else {
        document.getElementById('btn-checkout').disabled = false;
        detailContainer.innerHTML = ''; 
        
        // --- 1. Kelompokkan item berdasarkan Kantin ---
        const groupedItems = keranjang.reduce((acc, item) => {
            const menuDetail = dataApp.menus.find(m => m.idMenu === item.id);
            const idKantinItem = menuDetail ? menuDetail.idKantin : 'K000';
            const kantinDetail = dataApp.kantins.find(k => k.idKantin === idKantinItem);
            const namaKantinItem = kantinDetail ? kantinDetail.namaKantin : 'Kantin Unknown';

            if (!acc[namaKantinItem]) {
                acc[namaKantinItem] = [];
            }
            acc[namaKantinItem].push(item);
            return acc;
        }, {});
        // --- Akhir Pengelompokan ---


        // --- 2. Iterasi dan Tampilkan dengan Sub Judul Kantin ---
        for (const [namaKantin, items] of Object.entries(groupedItems)) {
            detailContainer.insertAdjacentHTML('beforeend', `
                <div class="mt-3 mb-2 ps-2 pt-1 pb-1 bg-light border-start border-3 border-primary rounded-end">
                    <strong class="text-primary">${namaKantin}</strong>
                </div>
            `);

            items.forEach((item) => {
                const itemTotal = item.harga * item.qty;
                subtotal += itemTotal;

                const itemHtml = `
                    <div class="d-flex justify-content-between align-items-center mb-2 ps-4 pe-2 border-bottom">
                        <div>
                            <span class="badge bg-secondary me-2">${item.qty}x</span>
                            <span class="fw-bold">${item.nama}</span> 
                            <span class="text-muted small">(${item.catatan})</span>
                        </div>
                        <span class="fw-bold text-end">Rp ${itemTotal.toLocaleString('id-ID')}</span>
                    </div>
                `;
                detailContainer.insertAdjacentHTML('beforeend', itemHtml);
            });
        }
        // --- Akhir Iterasi ---
    }

    document.getElementById('subtotal-display').textContent = `Rp ${subtotal.toLocaleString('id-ID')}`;
    document.getElementById('subtotal-display').dataset.value = subtotal; 
    
    document.getElementById('ambilSendiri').checked = true;
    hitungTotal();
}

window.hitungTotal = function() {
    const subtotal = parseInt(document.getElementById('subtotal-display').dataset.value) || 0;
    const isDiantar = document.getElementById('diantar').checked;
    
    ongkir = isDiantar ? BIAYA_ONGKIR : 0;
    
    const grandTotal = subtotal + ongkir;
    
    document.getElementById('ongkir-display').textContent = `Rp ${ongkir.toLocaleString('id-ID')}`;
    document.getElementById('grand-total-display').textContent = `Rp ${grandTotal.toLocaleString('id-ID')}`;
}

// --- FUNGSI KONFIRMASI PESANAN (MENGGUNAKAN LOCAL STORAGE) ---
function konfirmasiPesanan() {
    const namaPemesan = document.getElementById('namaPemesan').value.trim();
    
    if (keranjang.length === 0) {
        alert("Keranjang Anda masih kosong!");
        return;
    }

    if (namaPemesan === "") {
        alert("Mohon masukkan nama pemesan terlebih dahulu!");
        document.getElementById('namaPemesan').focus();
        return;
    }
    
    const subtotal = parseInt(document.getElementById('subtotal-display').dataset.value);
    const pengiriman = document.querySelector('input[name="deliveryOption"]:checked').value;
    const totalAkhir = subtotal + ongkir;
    
    // 1. Muat data transaksi yang sudah ada
    let dataTransaksi = loadDataTransaksi();
    let pesanans = dataTransaksi.pesanans;
    let detailPesanans = dataTransaksi.detailPesanans;
    
    // Tentukan ID baru
    const idPesananBaru = 'P' + (pesanans.length + 1).toString().padStart(3, '0');
    
    // 2. Buat objek Pesanan baru
    const newPesanan = {
        idPesanan: idPesananBaru,
        namaPemesan: namaPemesan,
        idUser: USER_ID_SIMULASI,
        tanggal: new Date().toISOString(),
        totalHarga: totalAkhir,
        metodePengiriman: pengiriman,
        ongkir: ongkir,
        metodePembayaran: 'COD', 
        status: 'Menunggu Konfirmasi' 
    };
    
    // 3. Buat objek Detail Pesanan baru
    const newDetailPesanans = keranjang.map((item, index) => {
        const menuDetail = dataApp.menus.find(m => m.idMenu === item.id);
        const idKantinItem = menuDetail ? menuDetail.idKantin : 'K000'; 
        const kantinDetail = dataApp.kantins.find(k => k.idKantin === idKantinItem);
        const namaKantinItem = kantinDetail ? kantinDetail.namaKantin : 'Kantin Unknown';

        return {
            idDetail: 'D' + (detailPesanans.length + index + 1).toString().padStart(3, '0'),
            idPesanan: idPesananBaru,
            idMenu: item.id,
            idKantin: idKantinItem, 
            namaKantin: namaKantinItem, 
            jumlah: item.qty,
            catatan: item.catatan,
            total: item.harga * item.qty
        };
    });

    // 4. Tambahkan dan SIMPAN ke localStorage
    pesanans.push(newPesanan);
    detailPesanans.push(...newDetailPesanans);
    saveDataTransaksi(pesanans, detailPesanans);
    
    // --- Notifikasi (Logika tidak berubah) ---
    const ringkasanKantin = newDetailPesanans.reduce((acc, detail) => {
        if (!acc[detail.namaKantin]) {
            acc[detail.namaKantin] = 0;
        }
        acc[detail.namaKantin] += detail.total;
        return acc;
    }, {});

    let notifRingkasan = "Pesanan Anda terbagi ke:\n";
    for (const [kantin, total] of Object.entries(ringkasanKantin)) {
        notifRingkasan += `- ${kantin}: Rp ${total.toLocaleString('id-ID')}\n`;
    }
    
    // Reset
    keranjang = [];
    document.getElementById('jumlah-keranjang').textContent = 0;
    
    keranjangModal.hide();
    alert(`🎉 Pesanan ${idPesananBaru} berhasil dibuat atas nama ${newPesanan.namaPemesan}!
    
${notifRingkasan}

Total Akhir: Rp ${totalAkhir.toLocaleString('id-ID')}
Pengiriman: ${pengiriman === 'diantar' ? 'Diantar (COD)' : 'Diambil Sendiri (COD)'}.
Status: Menunggu Konfirmasi Kantin.`);
    
    document.getElementById('namaPemesan').value = ''; 
    kembaliKeKantin();
}