// ==========================================
// DATA DEFAULT & INISIALISASI LOCALSTORAGE
// ==========================================
const STORAGE_PRODUCTS = 'pos_products_v1';
const STORAGE_TRANSACTIONS = 'pos_transactions_v1';

const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Kopi Susu Gula Aren', price: 18000, category: 'Minuman', stock: 25 },
  { id: 'p2', name: 'Es Teh Manis', price: 6000, category: 'Minuman', stock: 40 },
  { id: 'p3', name: 'Nasi Goreng Spesial', price: 22000, category: 'Makanan', stock: 15 },
  { id: 'p4', name: 'Roti Bakar Cokelat Keju', price: 15000, category: 'Snack', stock: 20 },
  { id: 'p5', name: 'Air Mineral 600ml', price: 5000, category: 'Minuman', stock: 50 }
];

let products = JSON.parse(localStorage.getItem(STORAGE_PRODUCTS)) || DEFAULT_PRODUCTS;
let transactions = JSON.parse(localStorage.getItem(STORAGE_TRANSACTIONS)) || [];
let cart = [];
let selectedCategory = 'Semua';
let currentReceiptText = '';

// Simpan inisialisasi pertama kali jika kosong
if (!localStorage.getItem(STORAGE_PRODUCTS)) {
  localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(products));
}

// Helper Format Rupiah
function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

// Helper Toast Notifikasi
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function saveData() {
  localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(products));
  localStorage.setItem(STORAGE_TRANSACTIONS, JSON.stringify(transactions));
}

// ==========================================
// NAVIGASI BAWAH (ANDROID TABS)
// ==========================================
const navItems = document.querySelectorAll('.nav-item');
const tabSections = document.querySelectorAll('.tab-section');
const pageTitle = document.getElementById('page-title');

navItems.forEach(btn => {
  btn.addEventListener('click', () => {
    navItems.forEach(n => n.classList.remove('active'));
    tabSections.forEach(s => s.classList.remove('active'));

    btn.classList.add('active');
    const targetId = btn.getAttribute('data-target');
    document.getElementById(targetId).classList.add('active');
    pageTitle.textContent = btn.getAttribute('data-title');

    if (targetId === 'tab-kasir') {
      renderCategories();
      renderKasirProducts();
    } else if (targetId === 'tab-produk') {
      renderManageProducts();
    } else if (targetId === 'tab-laporan') {
      renderReports();
    }
  });
});

// ==========================================
// TAB 1: KASIR & KERANJANG BELANJA
// ==========================================
function renderCategories() {
  const container = document.getElementById('category-filter');
  const categories = ['Semua', ...new Set(products.map(p => p.category))];

  container.innerHTML = categories.map(cat => `
    <button class="filter-chip ${selectedCategory === cat ? 'active' : ''}" data-cat="${cat}">
      ${cat}
    </button>
  `).join('');

  container.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      selectedCategory = chip.getAttribute('data-cat');
      renderCategories();
      renderKasirProducts();
    });
  });
}

function renderKasirProducts() {
  const grid = document.getElementById('kasir-product-list');
  const keyword = document.getElementById('search-kasir').value.toLowerCase();

  const filtered = products.filter(p => {
    const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
    const matchKey = p.name.toLowerCase().includes(keyword) || p.category.toLowerCase().includes(keyword);
    return matchCat && matchKey;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-text" style="grid-column: span 2;">Produk tidak ditemukan.</p>';
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const outOfStock = p.stock <= 0;
    return `
      <div class="product-card ${outOfStock ? 'out-of-stock' : ''}" onclick="addToCart('${p.id}')">
        <span class="prod-cat">${p.category}</span>
        <div class="prod-title">${p.name}</div>
        <div class="prod-bottom">
          <span class="prod-price">${formatRupiah(p.price)}</span>
          <span class="prod-stock">Stok: ${p.stock}</span>
        </div>
      </div>
    `;
  }).join('');
}

document.getElementById('search-kasir').addEventListener('input', renderKasirProducts);

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product || product.stock <= 0) {
    showToast('Stok barang habis!');
    return;
  }

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      showToast('Mencapai batas stok tersedia');
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  updateCartUI();
  showToast(`+1 ${product.name}`);
}

function changeCartQty(productId, delta) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex === -1) return;

  const product = products.find(p => p.id === productId);
  const newQty = cart[itemIndex].qty + delta;

  if (newQty <= 0) {
    cart.splice(itemIndex, 1);
  } else if (product && newQty > product.stock) {
    showToast('Stok tidak mencukupi');
    return;
  } else {
    cart[itemIndex].qty = newQty;
  }

  updateCartUI();
}

function updateCartUI() {
  const countEl = document.getElementById('cart-count');
  const totalEl = document.getElementById('cart-total-text');
  const listEl = document.getElementById('cart-items-list');
  const btnCheckout = document.getElementById('btn-checkout');

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  countEl.textContent = totalQty;
  totalEl.textContent = formatRupiah(totalAmount);
  btnCheckout.disabled = cart.length === 0;

  if (cart.length === 0) {
    listEl.innerHTML = '<p class="empty-text">Keranjang masih kosong</p>';
    return;
  }

  listEl.innerHTML = cart.map(item => `
    <div class="cart-item-row">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>${formatRupiah(item.price)} x ${item.qty} = <strong>${formatRupiah(item.price * item.qty)}</strong></span>
      </div>
      <div class="qty-controls">
        <button class="btn-qty" onclick="changeCartQty('${item.id}', -1)">-</button>
        <span>${item.qty}</span>
        <button class="btn-qty plus" onclick="changeCartQty('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join('');
}

// Expand / Collapse Keranjang
const cartBody = document.getElementById('cart-body');
const cartChevron = document.getElementById('cart-chevron');
document.getElementById('toggle-cart-btn').addEventListener('click', () => {
  cartBody.classList.toggle('expanded');
  cartChevron.textContent = cartBody.classList.contains('expanded') ? '▼' : '▲';
});

document.getElementById('btn-clear-cart').addEventListener('click', () => {
  if (cart.length === 0) return;
  cart = [];
  updateCartUI();
  showToast('Keranjang dikosongkan');
});

// ==========================================
// PEMBAYARAN & STRUK BELANJA
// ==========================================
const modalPayment = document.getElementById('modal-payment');
const payCashInput = document.getElementById('pay-cash-input');
const payChangeAmount = document.getElementById('pay-change-amount');
const btnConfirmPayment = document.getElementById('btn-confirm-payment');

document.getElementById('btn-checkout').addEventListener('click', () => {
  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  document.getElementById('pay-total-amount').textContent = formatRupiah(total);
  payCashInput.value = '';
  payChangeAmount.textContent = 'Rp 0';
  btnConfirmPayment.disabled = true;

  // Buat tombol pecahan uang cepat
  const quickAmounts = [total, 10000, 20000, 50000, 100000].filter((v, i, a) => v >= total && a.indexOf(v) === i);
  const quickContainer = document.getElementById('quick-cash-buttons');
  quickContainer.innerHTML = quickAmounts.map(amt => `
    <button type="button" class="btn-quick-cash" onclick="setQuickCash(${amt})">
      ${amt === total ? 'Uang Pas' : formatRupiah(amt)}
    </button>
  `).join('');

  modalPayment.classList.add('open');
  setTimeout(() => payCashInput.focus(), 150);
});

function setQuickCash(amount) {
  payCashInput.value = amount;
  calculateChange();
}

function calculateChange() {
  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const cash = Number(payCashInput.value) || 0;
  const change = cash - total;

  if (cash >= total) {
    payChangeAmount.textContent = formatRupiah(change);
    payChangeAmount.style.color = 'var(--primary)';
    btnConfirmPayment.disabled = false;
  } else {
    payChangeAmount.textContent = 'Uang kurang ' + formatRupiah(Math.abs(change));
    payChangeAmount.style.color = 'var(--danger)';
    btnConfirmPayment.disabled = true;
  }
}

payCashInput.addEventListener('input', calculateChange);

btnConfirmPayment.addEventListener('click', () => {
  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const cash = Number(payCashInput.value);
  const change = cash - total;

  // Kurangi stok barang
  cart.forEach(cartItem => {
    const prod = products.find(p => p.id === cartItem.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - cartItem.qty);
    }
  });

  // Simpan riwayat transaksi
  const now = new Date();
  const tx = {
    id: 'TRX-' + Date.now().toString().slice(-6),
    dateISO: now.toISOString(),
    dateFormatted: now.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }),
    items: [...cart],
    total,
    cash,
    change
  };

  transactions.unshift(tx);
  saveData();

  // Reset keranjang & tutup modal pembayaran
  cart = [];
  updateCartUI();
  cartBody.classList.remove('expanded');
  cartChevron.textContent = '▲';
  modalPayment.classList.remove('open');
  renderKasirProducts();

  // Tampilkan struk
  showReceipt(tx);
});

function showReceipt(tx) {
  const receiptBox = document.getElementById('receipt-content');

  const itemsHtml = tx.items.map(item => `
    <div class="receipt-row">
      <span>${item.name} (${item.qty}x)</span>
      <span>${formatRupiah(item.price * item.qty)}</span>
    </div>
  `).join('');

  receiptBox.innerHTML = `
    <div class="receipt-center">
      <strong>KASIRKU POS</strong><br/>
      <small>${tx.dateFormatted}</small><br/>
      <small>No: ${tx.id}</small>
    </div>
    <div class="receipt-divider"></div>
    ${itemsHtml}
    <div class="receipt-divider"></div>
    <div class="receipt-row"><strong>TOTAL</strong><strong>${formatRupiah(tx.total)}</strong></div>
    <div class="receipt-row"><span>Tunai</span><span>${formatRupiah(tx.cash)}</span></div>
    <div class="receipt-row"><span>Kembalian</span><span>${formatRupiah(tx.change)}</span></div>
    <div class="receipt-divider"></div>
    <div class="receipt-center"><small>Terima kasih telah berbelanja!</small></div>
  `;

  // Siapkan teks bersih untuk WhatsApp
  const itemsWa = tx.items.map(i => `- ${i.name} (${i.qty}x) : ${formatRupiah(i.price * i.qty)}`).join('\n');
  currentReceiptText = `*STRUK BELANJA - KASIRKU POS*\n` +
    `No: ${tx.id}\n` +
    `Waktu: ${tx.dateFormatted}\n` +
    `------------------------\n` +
    `${itemsWa}\n` +
    `------------------------\n` +
    `*Total: ${formatRupiah(tx.total)}*\n` +
    `Tunai: ${formatRupiah(tx.cash)}\n` +
    `Kembalian: ${formatRupiah(tx.change)}\n` +
    `Terima kasih telah berbelanja!`;

  document.getElementById('modal-receipt').classList.add('open');
}

document.getElementById('btn-print-receipt').addEventListener('click', () => {
  window.print();
});

document.getElementById('btn-copy-wa').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentReceiptText);
    showToast('Struk disalin! Siap ditempel ke WhatsApp');
  } catch (err) {
    // Fallback jika clipboard API dibatasi
    const waUrl = `https://wa.me/?text=${encodeURIComponent(currentReceiptText)}`;
    window.open(waUrl, '_blank');
  }
});

// ==========================================
// TAB 2: MANAJEMEN PRODUK (TAMBAH/EDIT/HAPUS)
// ==========================================
const modalProduct = document.getElementById('modal-product');
const formProduct = document.getElementById('form-product');

function renderManageProducts() {
  const list = document.getElementById('manage-product-list');
  const keyword = document.getElementById('search-produk').value.toLowerCase();

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(keyword) || p.category.toLowerCase().includes(keyword)
  );

  if (filtered.length === 0) {
    list.innerHTML = '<p class="empty-text">Belum ada data produk.</p>';
    return;
  }

  list.innerHTML = filtered.map(p => `
    <div class="manage-card">
      <div class="manage-info">
        <h4>${p.name}</h4>
        <div class="manage-meta">${p.category} • <strong>${formatRupiah(p.price)}</strong> • Stok: ${p.stock}</div>
      </div>
      <div class="manage-actions">
        <button class="btn-icon btn-edit" onclick="openEditProduct('${p.id}')">Edit</button>
        <button class="btn-icon btn-delete" onclick="deleteProduct('${p.id}')">Hapus</button>
      </div>
    </div>
  `).join('');
}

document.getElementById('search-produk').addEventListener('input', renderManageProducts);

document.getElementById('btn-open-add-product').addEventListener('click', () => {
  document.getElementById('modal-product-title').textContent = 'Tambah Produk Baru';
  formProduct.reset();
  document.getElementById('prod-id').value = '';
  modalProduct.classList.add('open');
});

function openEditProduct(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;

  document.getElementById('modal-product-title').textContent = 'Edit Produk';
  document.getElementById('prod-id').value = prod.id;
  document.getElementById('prod-name').value = prod.name;
  document.getElementById('prod-price').value = prod.price;
  document.getElementById('prod-category').value = prod.category;
  document.getElementById('prod-stock').value = prod.stock;
  modalProduct.classList.add('open');
}

formProduct.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('prod-id').value;
  const name = document.getElementById('prod-name').value.trim();
  const price = Number(document.getElementById('prod-price').value);
  const category = document.getElementById('prod-category').value.trim();
  const stock = Number(document.getElementById('prod-stock').value);

  if (id) {
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      products[idx] = { id, name, price, category, stock };
      showToast('Produk diperbarui');
    }
  } else {
    const newProd = {
      id: 'p' + Date.now(),
      name,
      price,
      category,
      stock
    };
    products.unshift(newProd);
    showToast('Produk baru ditambahkan');
  }

  saveData();
  modalProduct.classList.remove('open');
  renderManageProducts();
  renderCategories();
  renderKasirProducts();
});

function deleteProduct(id) {
  if (!confirm('Hapus produk ini secara permanen?')) return;
  products = products.filter(p => p.id !== id);
  cart = cart.filter(c => c.id !== id);
  saveData();
  updateCartUI();
  renderManageProducts();
  renderCategories();
  renderKasirProducts();
  showToast('Produk dihapus');
}

// ==========================================
// TAB 3: LAPORAN OMZET & RIWAYAT TRANSAKSI
// ==========================================
function renderReports() {
  const todayStr = new Date().toISOString().slice(0, 10);
  document.getElementById('today-date').textContent = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const todayTxs = transactions.filter(tx => tx.dateISO.slice(0, 10) === todayStr);
  const todayOmzet = todayTxs.reduce((sum, tx) => sum + tx.total, 0);

  document.getElementById('today-revenue').textContent = formatRupiah(todayOmzet);
  document.getElementById('today-tx-count').textContent = `${todayTxs.length} Transaksi Hari Ini`;

  const historyList = document.getElementById('transaction-history-list');
  if (transactions.length === 0) {
    historyList.innerHTML = '<p class="empty-text">Belum ada riwayat transaksi.</p>';
    return;
  }

  historyList.innerHTML = transactions.map((tx, index) => {
    const itemSummary = tx.items.map(i => `${i.name} (${i.qty})`).join(', ');
    return `
      <div class="history-card" onclick="viewHistoryReceipt(${index})">
        <div class="history-top">
          <span>${tx.id}</span>
          <span style="color: var(--primary);">${formatRupiah(tx.total)}</span>
        </div>
        <div class="history-bottom">
          <span>${itemSummary.length > 35 ? itemSummary.slice(0, 35) + '...' : itemSummary}</span>
          <span>${tx.dateFormatted}</span>
        </div>
      </div>
    `;
  }).join('');
}

function viewHistoryReceipt(index) {
  const tx = transactions[index];
  if (tx) showReceipt(tx);
}

document.getElementById('btn-reset-history').addEventListener('click', () => {
  if (transactions.length === 0) return;
  if (!confirm('Hapus semua riwayat transaksi?')) return;
  transactions = [];
  saveData();
  renderReports();
  showToast('Riwayat transaksi dihapus');
});

// ==========================================
// TUTUP MODAL & STATUS KONEKSI + PWA SW
// ==========================================
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    const modalId = btn.getAttribute('data-close');
    document.getElementById(modalId).classList.remove('open');
  });
});

function updateNetworkStatus() {
  const badge = document.getElementById('network-status');
  if (navigator.onLine) {
    badge.textContent = 'Online';
  } else {
    badge.textContent = 'Mode Offline';
  }
}

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);

// Registrasi Service Worker untuk PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service Worker terdaftar'))
      .catch(err => console.error('SW gagal:', err));
  });
}

// Render Awal Saat Aplikasi Dibuka
updateNetworkStatus();
renderCategories();
renderKasirProducts();
updateCartUI();