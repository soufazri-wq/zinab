/* ============================================================
   مدير المحلات - Store Manager Pro
   Application Logic
   ============================================================ */

// ============================================================
// DATA STORE (localStorage)
// ============================================================
const Store = {
  _data: null,

  init() {
    const saved = localStorage.getItem('storeManagerData');
    if (saved) {
      this._data = JSON.parse(saved);
    } else {
      this._data = {
        products: [],
        sales: [],
        suppliers: [],
        nextId: { product: 1, sale: 1000, supplier: 1 }
      };
      this.seed();
    }
    this.save();
  },

  save() {
    localStorage.setItem('storeManagerData', JSON.stringify(this._data));
  },

  seed() {
    this._data.products = [
      { id: 1, name: 'هاتف ذكي سامسونج A54', category: 'إلكترونيات', barcode: '8806090888889', buyPrice: 2500, sellPrice: 3500, sellPrice2: 3200, quantity: 15, minStock: 5, supplierId: 1 },
      { id: 2, name: 'لابتوب HP Pavilion', category: 'إلكترونيات', barcode: '8806090888896', buyPrice: 8000, sellPrice: 11000, sellPrice2: 10500, quantity: 8, minStock: 3, supplierId: 1 },
      { id: 3, name: 'سماعات لاسلكية', category: 'إلكترونيات', barcode: '8806090888902', buyPrice: 150, sellPrice: 299, sellPrice2: 249, quantity: 40, minStock: 10, supplierId: 2 },
      { id: 4, name: 'تيشيرت قطني', category: 'ملابس', barcode: '8806090888919', buyPrice: 45, sellPrice: 99, sellPrice2: 79, quantity: 2, minStock: 10, supplierId: 3 },
      { id: 5, name: 'حذاء رياضي', category: 'ملابس', barcode: '8806090888926', buyPrice: 200, sellPrice: 450, sellPrice2: 399, quantity: 20, minStock: 5, supplierId: 3 },
      { id: 6, name: 'زيت زيتون 1لتر', category: 'مواد غذائية', barcode: '8806090888933', buyPrice: 80, sellPrice: 150, sellPrice2: 130, quantity: 0, minStock: 10, supplierId: 4 },
      { id: 7, name: 'أرز بسمتي 5كغ', category: 'مواد غذائية', barcode: '8806090888940', buyPrice: 65, sellPrice: 120, sellPrice2: 110, quantity: 30, minStock: 8, supplierId: 4 },
      { id: 8, name: 'منظف زجاج', category: 'مستلزمات منزلية', barcode: '', buyPrice: 20, sellPrice: 45, sellPrice2: 35, quantity: 50, minStock: 10, supplierId: null },
    ];

    this._data.suppliers = [
      { id: 1, name: 'شركة الإلكترونيات المتطورة', phone: '0512345678', email: 'info@elec-tech.ma', address: 'الدار البيضاء، المغرب' },
      { id: 2, name: 'مستوردو الأجهزة', phone: '0598765432', email: 'sales@importers.ma', address: 'طنجة، المغرب' },
      { id: 3, name: 'دار الأزياء العصرية', phone: '0555666777', email: 'contact@fashion.ma', address: 'الرباط، المغرب' },
      { id: 4, name: 'المواد الغذائية الممتازة', phone: '0522334455', email: 'info@food-supply.ma', address: 'مراكش، المغرب' },
    ];

    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      this._data.sales.push({
        id: 1000 + i,
        productId: 1 + (i % 5),
        quantity: 1 + (i % 3),
        unitPrice: 3500,
        total: 3500,
        date: d.toISOString().split('T')[0],
        status: i < 8 ? 'completed' : (i < 10 ? 'pending' : 'cancelled')
      });
    }

    this._data.nextId = { product: 9, sale: 1012, supplier: 5 };
  },

  // Products
  getProducts() { return this._data.products; },
  getProduct(id) { return this._data.products.find(p => p.id === id); },

  addProduct(product) {
    product.id = this._data.nextId.product++;
    this._data.products.push(product);
    this.save();
    return product;
  },

  updateProduct(id, updates) {
    const idx = this._data.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    this._data.products[idx] = { ...this._data.products[idx], ...updates };
    this.save();
    return this._data.products[idx];
  },

  deleteProduct(id) {
    this._data.products = this._data.products.filter(p => p.id !== id);
    this.save();
  },

  // Sales
  getSales() { return this._data.sales; },
  addSale(sale) {
    sale.id = this._data.nextId.sale++;
    sale.date = new Date().toISOString().split('T')[0];
    sale.status = 'completed';
    this._data.sales.unshift(sale);
    const product = this.getProduct(sale.productId);
    if (product) {
      product.quantity = Math.max(0, product.quantity - sale.quantity);
    }
    this.save();
    return sale;
  },

  deleteSale(id) {
    this._data.sales = this._data.sales.filter(s => s.id !== id);
    this.save();
  },

  // Suppliers
  getSuppliers() { return this._data.suppliers; },
  getSupplier(id) { return this._data.suppliers.find(s => s.id === id); },

  addSupplier(supplier) {
    supplier.id = this._data.nextId.supplier++;
    this._data.suppliers.push(supplier);
    this.save();
    return supplier;
  },

  updateSupplier(id, updates) {
    const idx = this._data.suppliers.findIndex(s => s.id === id);
    if (idx === -1) return null;
    this._data.suppliers[idx] = { ...this._data.suppliers[idx], ...updates };
    this.save();
    return this._data.suppliers[idx];
  },

  deleteSupplier(id) {
    this._data.suppliers = this._data.suppliers.filter(s => s.id !== id);
    this._data.products.forEach(p => {
      if (p.supplierId === id) p.supplierId = null;
    });
    this.save();
  },

  getStats() {
    const products = this._data.products;
    const sales = this._data.sales;
    const suppliers = this._data.suppliers;

    const completedSales = sales.filter(s => s.status === 'completed');

    const totalRevenue = completedSales
      .reduce((sum, s) => sum + s.total, 0);

    const totalSalesAmount = completedSales
      .reduce((sum, s) => sum + s.total, 0);

    const totalPurchases = completedSales
      .reduce((sum, s) => {
        const product = this.getProduct(s.productId);
        if (product) return sum + (product.buyPrice * s.quantity);
        return sum;
      }, 0);

    const totalProfit = completedSales
      .reduce((sum, s) => {
        const product = this.getProduct(s.productId);
        if (product) return sum + (s.total - product.buyPrice * s.quantity);
        return sum;
      }, 0);

    return {
      totalProducts: products.length,
      totalSales: completedSales.length,
      totalRevenue,
      totalSalesAmount,
      totalPurchases,
      totalProfit,
      totalSuppliers: suppliers.length,
      lowStock: products.filter(p => p.quantity > 0 && p.quantity <= p.minStock).length,
      outStock: products.filter(p => p.quantity === 0).length,
    };
  }
};

// ============================================================
// UI HELPERS
// ============================================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle', warning: 'fa-exclamation-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function formatCurrency(amount) {
  return Number(amount).toLocaleString('ar-DZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' د.ج';
}

function getStatusBadge(status) {
  const map = {
    completed: 'status-completed',
    pending: 'status-pending',
    cancelled: 'status-cancelled',
    instock: 'status-instock',
    lowstock: 'status-lowstock',
    outstock: 'status-outstock'
  };
  const labels = {
    completed: 'مكتمل',
    pending: 'معلق',
    cancelled: 'ملغي',
    instock: 'متوفر',
    lowstock: 'مخزون منخفض',
    outstock: 'نافد'
  };
  return `<span class="status-badge ${map[status] || ''}">${labels[status] || status}</span>`;
}

function getStockStatus(product) {
  if (product.quantity === 0) return 'outstock';
  if (product.quantity <= product.minStock) return 'lowstock';
  return 'instock';
}

// ============================================================
// NAVIGATION
// ============================================================
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navItem) navItem.classList.add('active');

  const titles = {
    dashboard: 'لوحة التحكم',
    products: 'المنتجات',
    sales: 'المبيعات',
    suppliers: 'الموردون',
    inventory: 'المخزون',
    reports: 'التقارير',
    analytics: 'التحليلات'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;
}

// ============================================================
// DASHBOARD
// ============================================================
let salesChartInstance = null;
let productsChartInstance = null;
let monthlySalesChartInstance = null;
let categoryChartInstance = null;

function renderDashboard() {
  const stats = Store.getStats();
  document.getElementById('totalSalesAmount').textContent = formatCurrency(stats.totalSalesAmount);
  document.getElementById('totalProducts').textContent = stats.totalProducts;
  document.getElementById('totalPurchases').textContent = formatCurrency(stats.totalPurchases);
  document.getElementById('totalProfit').textContent = formatCurrency(stats.totalProfit);
  document.getElementById('productsCount').textContent = stats.totalProducts;

  renderRecentSales();
  renderSalesChart();
  renderProductsChart();
}

function renderRecentSales() {
  const tbody = document.getElementById('recentSalesBody');
  const sales = Store.getSales().slice(0, 5);
  if (sales.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">لا توجد مبيعات حديثة</td></tr>';
    return;
  }
  tbody.innerHTML = sales.map(s => {
    const product = Store.getProduct(s.productId);
    return `<tr>
      <td><strong>#${s.id}</strong></td>
      <td>${product ? product.name : '—'}</td>
      <td>${s.quantity}</td>
      <td>${formatCurrency(s.total)}</td>
      <td>${s.date}</td>
      <td>${getStatusBadge(s.status)}</td>
    </tr>`;
  }).join('');
}

function renderSalesChart() {
  const ctx = document.getElementById('salesChart').getContext('2d');
  if (salesChartInstance) salesChartInstance.destroy();

  const sales = Store.getSales().filter(s => s.status === 'completed');
  const days = {};
  sales.forEach(s => { days[s.date] = (days[s.date] || 0) + s.total; });
  const labels = Object.keys(days).sort().slice(-14);
  const data = labels.map(d => days[d]);

  salesChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'الإيرادات',
        data,
        borderColor: '#6c5ce7',
        backgroundColor: 'rgba(108,92,231,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6c5ce7',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#8a8aa0', font: { family: 'Cairo' } } },
        y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#8a8aa0', font: { family: 'Cairo' }, callback: v => v.toLocaleString() } }
      }
    }
  });
}

function renderProductsChart() {
  const ctx = document.getElementById('productsChart').getContext('2d');
  if (productsChartInstance) productsChartInstance.destroy();

  const products = Store.getProducts();
  const cats = {};
  products.forEach(p => { cats[p.category] = (cats[p.category] || 0) + 1; });
  const labels = Object.keys(cats);
  const data = Object.values(cats);
  const colors = ['#6c5ce7', '#00cec9', '#fdcb6e', '#ff6b6b', '#74b9ff'];

  productsChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors.slice(0, labels.length), borderWidth: 0 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#8a8aa0', font: { family: 'Cairo', size: 12 }, padding: 16 }
        }
      },
      cutout: '70%'
    }
  });
}

// ============================================================
// PRODUCTS
// ============================================================
function renderProducts(filter = 'all', stockFilter = 'all', search = '') {
  const tbody = document.getElementById('productsBody');
  let products = Store.getProducts();

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }
  if (filter !== 'all') products = products.filter(p => p.category === filter);
  if (stockFilter === 'instock') products = products.filter(p => p.quantity > p.minStock);
  else if (stockFilter === 'lowstock') products = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock);
  else if (stockFilter === 'outstock') products = products.filter(p => p.quantity === 0);

  document.getElementById('productsCount').textContent = products.length;

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">لا توجد منتجات</td></tr>';
    return;
  }

  tbody.innerHTML = products.map(p => {
    const stock = getStockStatus(p);
    const supplier = p.supplierId ? Store.getSupplier(p.supplierId) : null;
    return `<tr>
      <td>${p.id}</td>
      <td><strong>${p.name}</strong></td>
      <td dir="ltr" style="font-family: monospace; font-size: 13px;">${p.barcode || '—'}</td>
      <td>${p.category}</td>
      <td>${formatCurrency(p.buyPrice)}</td>
      <td>${formatCurrency(p.sellPrice)}</td>
      <td>${formatCurrency(p.sellPrice2 || 0)}</td>
      <td>${p.quantity}</td>
      <td>${getStatusBadge(stock)}</td>
      <td>
        <div class="table-actions">
          <button class="btn-icon edit" onclick="editProduct(${p.id})" title="تعديل"><i class="fas fa-edit"></i></button>
          <button class="btn-icon delete" onclick="deleteProduct(${p.id})" title="حذف"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function editProduct(id) {
  const product = Store.getProduct(id);
  if (!product) return;
  document.getElementById('editProductId').value = id;
  document.getElementById('productName').value = product.name;
  document.getElementById('productCategory').value = product.category;
  document.getElementById('productBarcode').value = product.barcode || '';
  document.getElementById('productBuyPrice').value = product.buyPrice;
  document.getElementById('productSellPrice').value = product.sellPrice;
  document.getElementById('productSellPrice2').value = product.sellPrice2 || '';
  document.getElementById('productQuantity').value = product.quantity;
  document.getElementById('productMinStock').value = product.minStock;
  document.getElementById('productSupplier').value = product.supplierId || '';
  document.getElementById('productModalTitle').textContent = 'تعديل المنتج';
  document.getElementById('saveProductBtn').textContent = 'تحديث المنتج';
  openModal('productModal');
}

function deleteProduct(id) {
  if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
  Store.deleteProduct(id);
  renderProducts(
    document.getElementById('filterCategory').value,
    document.getElementById('filterStock').value,
    document.getElementById('searchProduct').value
  );
  renderDashboard();
  showToast('تم حذف المنتج بنجاح', 'success');
}

// ============================================================
// SALES
// ============================================================
function renderSales(search = '') {
  const tbody = document.getElementById('salesBody');
  let sales = Store.getSales();
  if (search) {
    const q = search.toLowerCase();
    sales = sales.filter(s => {
      const product = Store.getProduct(s.productId);
      return String(s.id).includes(q) || (product && product.name.toLowerCase().includes(q));
    });
  }

  if (sales.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">لا توجد مبيعات</td></tr>';
    return;
  }

  tbody.innerHTML = sales.map(s => {
    const product = Store.getProduct(s.productId);
    return `<tr>
      <td><strong>#${s.id}</strong></td>
      <td>${product ? product.name : '—'}</td>
      <td>${s.quantity}</td>
      <td>${formatCurrency(s.unitPrice)}</td>
      <td>${formatCurrency(s.total)}</td>
      <td>${s.date}</td>
      <td>${getStatusBadge(s.status)}</td>
      <td>
        <div class="table-actions">
          <button class="btn-icon delete" onclick="deleteSale(${s.id})" title="حذف"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function deleteSale(id) {
  if (!confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) return;
  Store.deleteSale(id);
  renderSales(document.getElementById('searchSale').value);
  renderDashboard();
  showToast('تم حذف الفاتورة', 'success');
}

function populateSaleProducts() {
  const select = document.getElementById('saleProduct');
  const products = Store.getProducts().filter(p => p.quantity > 0);
  select.innerHTML = '<option value="">اختر المنتج</option>' +
    products.map(p => `<option value="${p.id}" data-price="${p.sellPrice}">${p.name} (${p.quantity})</option>`).join('');
}

// ============================================================
// SUPPLIERS
// ============================================================
function renderSuppliers(search = '') {
  const tbody = document.getElementById('suppliersBody');
  let suppliers = Store.getSuppliers();
  if (search) {
    const q = search.toLowerCase();
    suppliers = suppliers.filter(s =>
      s.name.toLowerCase().includes(q) || s.phone.includes(q) || s.email.toLowerCase().includes(q)
    );
  }

  if (suppliers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">لا يوجد موردون</td></tr>';
    return;
  }

  tbody.innerHTML = suppliers.map(s => {
    const prodCount = Store.getProducts().filter(p => p.supplierId === s.id).length;
    return `<tr>
      <td>${s.id}</td>
      <td><strong>${s.name}</strong></td>
      <td dir="ltr">${s.phone}</td>
      <td>${s.email}</td>
      <td>${s.address || '—'}</td>
      <td>${prodCount}</td>
      <td>
        <div class="table-actions">
          <button class="btn-icon edit" onclick="editSupplier(${s.id})" title="تعديل"><i class="fas fa-edit"></i></button>
          <button class="btn-icon delete" onclick="deleteSupplier(${s.id})" title="حذف"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function editSupplier(id) {
  const supplier = Store.getSupplier(id);
  if (!supplier) return;
  document.getElementById('editSupplierId').value = id;
  document.getElementById('supplierName').value = supplier.name;
  document.getElementById('supplierPhone').value = supplier.phone;
  document.getElementById('supplierEmail').value = supplier.email;
  document.getElementById('supplierAddress').value = supplier.address || '';
  document.getElementById('supplierModalTitle').textContent = 'تعديل المورد';
  document.getElementById('saveSupplierBtn').textContent = 'تحديث المورد';
  openModal('supplierModal');
}

function deleteSupplier(id) {
  if (!confirm('هل أنت متأكد من حذف هذا المورد؟')) return;
  Store.deleteSupplier(id);
  renderSuppliers(document.getElementById('searchSupplier').value);
  renderDashboard();
  showToast('تم حذف المورد بنجاح', 'success');
}

function populateSupplierSelect() {
  const select = document.getElementById('productSupplier');
  const suppliers = Store.getSuppliers();
  select.innerHTML = '<option value="">اختر المورد</option>' +
    suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

// ============================================================
// INVENTORY
// ============================================================
function renderInventory() {
  const tbody = document.getElementById('inventoryBody');
  const products = Store.getProducts();

  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock).length;
  const outStock = products.filter(p => p.quantity === 0).length;
  const totalValue = products.reduce((sum, p) => sum + (p.buyPrice * p.quantity), 0);

  document.getElementById('invTotalProducts').textContent = products.length;
  document.getElementById('invTotalValue').textContent = formatCurrency(totalValue);
  document.getElementById('invLowStock').textContent = lowStock;
  document.getElementById('invOutStock').textContent = outStock;

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">لا توجد مخزون</td></tr>';
    return;
  }

  tbody.innerHTML = products.map(p => {
    const status = getStockStatus(p);
    const lastSale = Store.getSales().find(s => s.productId === p.id);
    return `<tr>
      <td><strong>${p.name}</strong></td>
      <td>${p.category}</td>
      <td>${p.quantity}</td>
      <td>${p.minStock}</td>
      <td>${getStatusBadge(status)}</td>
      <td>${lastSale ? lastSale.date : '—'}</td>
      <td>
        <div class="table-actions">
          <button class="btn-icon edit" onclick="openStockModal(${p.id})" title="إضافة مخزون"><i class="fas fa-plus-circle"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function populateStockProducts() {
  const select = document.getElementById('stockProduct');
  const products = Store.getProducts();
  select.innerHTML = '<option value="">اختر المنتج</option>' +
    products.map(p => `<option value="${p.id}">${p.name} (المخزون: ${p.quantity})</option>`).join('');
}

function openStockModal(productId) {
  document.getElementById('stockProduct').value = productId;
  document.getElementById('stockQuantity').value = 1;
  openModal('stockModal');
}

// ============================================================
// ANALYTICS CHARTS
// ============================================================
function renderAnalyticsCharts() {
  renderMonthlySalesChart();
  renderCategoryChart();
}

function renderMonthlySalesChart() {
  const ctx = document.getElementById('monthlySalesChart').getContext('2d');
  if (monthlySalesChartInstance) monthlySalesChartInstance.destroy();

  const sales = Store.getSales().filter(s => s.status === 'completed');
  const months = {};
  sales.forEach(s => {
    const m = s.date.substring(0, 7);
    months[m] = (months[m] || 0) + s.total;
  });
  const labels = Object.keys(months).sort().slice(-12);
  const data = labels.map(m => months[m]);

  monthlySalesChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'المبيعات',
        data,
        backgroundColor: 'rgba(108,92,231,0.7)',
        borderColor: '#6c5ce7',
        borderWidth: 1,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#8a8aa0', font: { family: 'Cairo' } } },
        y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#8a8aa0', font: { family: 'Cairo' }, callback: v => v.toLocaleString() } }
      }
    }
  });
}

function renderCategoryChart() {
  const ctx = document.getElementById('categoryChart').getContext('2d');
  if (categoryChartInstance) categoryChartInstance.destroy();

  const products = Store.getProducts();
  const cats = {};
  products.forEach(p => { cats[p.category] = (cats[p.category] || 0) + p.quantity; });
  const labels = Object.keys(cats);
  const data = Object.values(cats);
  const colors = ['#6c5ce7', '#00cec9', '#fdcb6e', '#ff6b6b', '#74b9ff'];

  categoryChartInstance = new Chart(ctx, {
    type: 'polarArea',
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors.slice(0, labels.length).map(c => c + 'CC'), borderColor: colors.slice(0, labels.length), borderWidth: 1 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#8a8aa0', font: { family: 'Cairo', size: 12 }, padding: 16 } }
      }
    }
  });
}

// ============================================================
// EVENT BINDING
// ============================================================
function init() {
  Store.init();

  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(item.dataset.page);
      if (item.dataset.page === 'analytics') renderAnalyticsCharts();
    });
  });

  // Sidebar toggle
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
  });

  // Mobile menu
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('mobile-hidden');
  });

  // Global search
  document.getElementById('globalSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value;
      if (q) {
        navigateTo('products');
        document.getElementById('searchProduct').value = q;
        renderProducts(
          document.getElementById('filterCategory').value,
          document.getElementById('filterStock').value,
          q
        );
      }
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      document.getElementById('globalSearch').focus();
    }
  });

  // Dashboard refresh
  document.getElementById('refreshDashboard').addEventListener('click', renderDashboard);

  // Dashboard period
  document.getElementById('dashboardPeriod').addEventListener('change', renderDashboard);

  // Add product
  document.getElementById('addProductBtn').addEventListener('click', () => {
    document.getElementById('editProductId').value = '';
    document.getElementById('productModalTitle').textContent = 'إضافة منتج';
    document.getElementById('saveProductBtn').textContent = 'حفظ المنتج';
    ['productName', 'productBarcode', 'productBuyPrice', 'productSellPrice', 'productSellPrice2', 'productQuantity', 'productMinStock'].forEach(id => {
      document.getElementById(id).value = id.includes('Price') ? '' : (id === 'productMinStock' ? 5 : '');
    });
    document.getElementById('productCategory').value = 'إلكترونيات';
    document.getElementById('productSupplier').value = '';
    openModal('productModal');
  });

  // Save product
  document.getElementById('saveProductBtn').addEventListener('click', () => {
    const id = document.getElementById('editProductId').value;
    const name = document.getElementById('productName').value.trim();
    if (!name) { showToast('يرجى إدخال اسم المنتج', 'warning'); return; }
    const category = document.getElementById('productCategory').value;
    const barcode = document.getElementById('productBarcode').value.trim();
    const buyPrice = parseFloat(document.getElementById('productBuyPrice').value) || 0;
    const sellPrice = parseFloat(document.getElementById('productSellPrice').value) || 0;
    const sellPrice2 = parseFloat(document.getElementById('productSellPrice2').value) || 0;
    const quantity = parseInt(document.getElementById('productQuantity').value) || 0;
    const minStock = parseInt(document.getElementById('productMinStock').value) || 5;
    const supplierId = document.getElementById('productSupplier').value ? parseInt(document.getElementById('productSupplier').value) : null;
    const data = { name, category, barcode, buyPrice, sellPrice, sellPrice2, quantity, minStock, supplierId };

    if (id) {
      Store.updateProduct(parseInt(id), data);
      showToast('تم تحديث المنتج بنجاح', 'success');
    } else {
      Store.addProduct(data);
      showToast('تم إضافة المنتج بنجاح', 'success');
    }
    closeModal('productModal');
    renderProducts(
      document.getElementById('filterCategory').value,
      document.getElementById('filterStock').value,
      document.getElementById('searchProduct').value
    );
    renderDashboard();
  });

  // Filter products
  document.getElementById('filterCategory').addEventListener('change', () => {
    renderProducts(
      document.getElementById('filterCategory').value,
      document.getElementById('filterStock').value,
      document.getElementById('searchProduct').value
    );
  });
  document.getElementById('filterStock').addEventListener('change', () => {
    renderProducts(
      document.getElementById('filterCategory').value,
      document.getElementById('filterStock').value,
      document.getElementById('searchProduct').value
    );
  });
  document.getElementById('searchProduct').addEventListener('input', (e) => {
    renderProducts(
      document.getElementById('filterCategory').value,
      document.getElementById('filterStock').value,
      e.target.value
    );
  });

  // New sale
  document.getElementById('newSaleBtn').addEventListener('click', () => {
    populateSaleProducts();
    document.getElementById('saleQuantity').value = 1;
    document.getElementById('saleUnitPrice').textContent = formatCurrency(0);
    document.getElementById('saleTotalPrice').textContent = formatCurrency(0);
    openModal('saleModal');
  });

  // Sale product change
  document.getElementById('saleProduct').addEventListener('change', updateSalePreview);
  document.getElementById('saleQuantity').addEventListener('input', updateSalePreview);

  function updateSalePreview() {
    const select = document.getElementById('saleProduct');
    const qty = parseInt(document.getElementById('saleQuantity').value) || 0;
    if (select.value) {
      const option = select.options[select.selectedIndex];
      const price = parseFloat(option.dataset.price) || 0;
      document.getElementById('saleUnitPrice').textContent = formatCurrency(price);
      document.getElementById('saleTotalPrice').textContent = formatCurrency(price * qty);
    } else {
      document.getElementById('saleUnitPrice').textContent = formatCurrency(0);
      document.getElementById('saleTotalPrice').textContent = formatCurrency(0);
    }
  }

  // Save sale
  document.getElementById('saveSaleBtn').addEventListener('click', () => {
    const productId = parseInt(document.getElementById('saleProduct').value);
    if (!productId) { showToast('يرجى اختيار منتج', 'warning'); return; }
    const quantity = parseInt(document.getElementById('saleQuantity').value) || 1;
    const product = Store.getProduct(productId);
    if (!product) return;
    if (quantity > product.quantity) { showToast('الكمية المطلوبة غير متوفرة في المخزون', 'error'); return; }
    const unitPrice = product.sellPrice;
    const total = unitPrice * quantity;
    Store.addSale({ productId, quantity, unitPrice, total });
    closeModal('saleModal');
    renderSales(document.getElementById('searchSale').value);
    renderDashboard();
    showToast('تم تسجيل البيع بنجاح', 'success');
  });

  // Search sales
  document.getElementById('searchSale').addEventListener('input', (e) => {
    renderSales(e.target.value);
  });

  // Add supplier
  document.getElementById('addSupplierBtn').addEventListener('click', () => {
    document.getElementById('editSupplierId').value = '';
    document.getElementById('supplierModalTitle').textContent = 'إضافة مورد';
    document.getElementById('saveSupplierBtn').textContent = 'حفظ المورد';
    ['supplierName', 'supplierPhone', 'supplierEmail', 'supplierAddress'].forEach(id => {
      document.getElementById(id).value = '';
    });
    openModal('supplierModal');
  });

  // Save supplier
  document.getElementById('saveSupplierBtn').addEventListener('click', () => {
    const id = document.getElementById('editSupplierId').value;
    const name = document.getElementById('supplierName').value.trim();
    if (!name) { showToast('يرجى إدخال اسم المورد', 'warning'); return; }
    const phone = document.getElementById('supplierPhone').value.trim();
    const email = document.getElementById('supplierEmail').value.trim();
    const address = document.getElementById('supplierAddress').value.trim();
    const data = { name, phone, email, address };

    if (id) {
      Store.updateSupplier(parseInt(id), data);
      showToast('تم تحديث المورد بنجاح', 'success');
    } else {
      Store.addSupplier(data);
      showToast('تم إضافة المورد بنجاح', 'success');
    }
    closeModal('supplierModal');
    renderSuppliers(document.getElementById('searchSupplier').value);
    populateSupplierSelect();
    renderDashboard();
  });

  // Search supplier
  document.getElementById('searchSupplier').addEventListener('input', (e) => {
    renderSuppliers(e.target.value);
  });

  // Add stock
  document.getElementById('addStockBtn').addEventListener('click', () => {
    populateStockProducts();
    document.getElementById('stockQuantity').value = 1;
    openModal('stockModal');
  });

  // Save stock
  document.getElementById('saveStockBtn').addEventListener('click', () => {
    const productId = parseInt(document.getElementById('stockProduct').value);
    if (!productId) { showToast('يرجى اختيار منتج', 'warning'); return; }
    const qty = parseInt(document.getElementById('stockQuantity').value) || 0;
    if (qty <= 0) { showToast('الكمية يجب أن تكون أكبر من صفر', 'warning'); return; }
    const product = Store.getProduct(productId);
    if (!product) return;
    Store.updateProduct(productId, { quantity: product.quantity + qty });
    closeModal('stockModal');
    renderInventory();
    renderDashboard();
    showToast(`تم إضافة ${qty} وحدة إلى ${product.name}`, 'success');
  });

  // Notification button
  document.getElementById('notifBtn').addEventListener('click', () => {
    showToast('📋 لا توجد إشعارات جديدة', 'info');
  });

  // Theme toggle (Dark/Light)
  document.getElementById('themeBtn').addEventListener('click', () => {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    if (currentTheme === 'light') {
      html.removeAttribute('data-theme');
      document.querySelector('#themeBtn i').className = 'fas fa-moon';
      showToast('تم تفعيل الوضع الليلي', 'success');
    } else {
      html.setAttribute('data-theme', 'light');
      document.querySelector('#themeBtn i').className = 'fas fa-sun';
      showToast('تم تفعيل الوضع النهاري', 'success');
    }
  });

  // Logout button
  document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
      clearCredentials();
      document.getElementById('app').style.display = 'none';
      document.getElementById('loginScreen').classList.remove('hidden');
      document.getElementById('loginUser').value = 'admin';
      document.getElementById('loginPass').value = 'admin123';
      document.getElementById('loginError').classList.remove('show');
      showToast('تم تسجيل الخروج بنجاح', 'info');
    }
  });

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el) el.classList.remove('open');
    });
  });

  // Export products
  document.getElementById('exportProductsBtn').addEventListener('click', () => {
    const products = Store.getProducts();
    let csv = 'الاسم,الفئة,سعر الشراء,سعر البيع,الكمية,الحد الأدنى\n';
    products.forEach(p => {
      csv += `${p.name},${p.category},${p.buyPrice},${p.sellPrice},${p.quantity},${p.minStock}\n`;
    });
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `المنتجات_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير المنتجات بنجاح', 'success');
  });

  // Initial render
  populateSupplierSelect();
  renderDashboard();
  renderProducts();
  renderSales();
  renderSuppliers();
  renderInventory();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // If login already auto-authenticated via auth.js
  if (document.getElementById('app').style.display !== 'none') {
    init();
  } else {
    // Wait for login
    document.addEventListener('app-ready', init);
  }
});
