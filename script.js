const stockTable = document.getElementById('stockTable').querySelector('tbody');
const borrowTable = document.getElementById('borrowTable').querySelector('tbody');
const addForm = document.getElementById('addForm');
const takeForm = document.getElementById('takeForm');
const borrowForm = document.getElementById('borrowForm');
const takeNameSelect = document.getElementById('takeNameSelect');
const borrowNameSelect = document.getElementById('borrowNameSelect');
const takeNameInput = document.getElementById('takeName');
const message = document.getElementById('message');

// Load data dari localStorage
let stock = JSON.parse(localStorage.getItem('stock')) || {};
let borrowings = JSON.parse(localStorage.getItem('borrowings')) || [];
updateTable();
updateBorrowTable();
updateDropdowns();

// Tambah barang
addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('itemName').value.trim();
    const stockValue = parseInt(document.getElementById('itemStock').value);
    if (name && stockValue >= 0) {
        stock[name] = (stock[name] || 0) + stockValue;
        localStorage.setItem('stock', JSON.stringify(stock));
        updateTable();
        updateDropdowns();
        addForm.reset();
    }
});

// Ambil barang
takeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = takeNameInput.value.trim() || takeNameSelect.value;
    const quantity = parseInt(document.getElementById('takeQuantity').value);
    if (name && quantity > 0) {
        if (stock[name] && stock[name] >= quantity) {
            stock[name] -= quantity;
            localStorage.setItem('stock', JSON.stringify(stock));
            updateTable();
            updateDropdowns();
            message.textContent = `Berhasil mengambil ${quantity} ${name}.`;
            message.className = '';
        } else {
            message.textContent = `Stok ${name} tidak cukup atau barang tidak ditemukan.`;
            message.className = 'error';
        }
        takeForm.reset();
        takeNameSelect.value = '';
    }
});

// Pinjam barang
borrowForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = borrowNameSelect.value;
    const quantity = parseInt(document.getElementById('borrowQuantity').value);
    const borrower = document.getElementById('borrowerName').value.trim();
    const date = document.getElementById('borrowDate').value;
    if (name && quantity > 0 && borrower && date) {
        if (stock[name] && stock[name] >= quantity) {
            stock[name] -= quantity;
            borrowings.push({ name, quantity, borrower, date });
            localStorage.setItem('stock', JSON.stringify(stock));
            localStorage.setItem('borrowings', JSON.stringify(borrowings));
            updateTable();
            updateBorrowTable();
            updateDropdowns();
            message.textContent = `Berhasil meminjam ${quantity} ${name} untuk ${borrower}.`;
            message.className = '';
        } else {
            message.textContent = `Stok ${name} tidak cukup.`;
            message.className = 'error';
        }
        borrowForm.reset();
    }
});

// Update dropdowns
function updateDropdowns() {
    takeNameSelect.innerHTML = '<option value="">Pilih Barang</option>';
    borrowNameSelect.innerHTML = '<option value="">Pilih Barang</option>';
    for (const name of Object.keys(stock)) {
        const option1 = document.createElement('option');
        option1.value = name;
        option1.textContent = name;
        takeNameSelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = name;
        option2.textContent = name;
        borrowNameSelect.appendChild(option2);
    }
}

// Sinkronisasi dropdown dengan input teks
takeNameSelect.addEventListener('change', () => {
    takeNameInput.value = takeNameSelect.value;
});

// Update tabel stok
function updateTable() {
    stockTable.innerHTML = '';
    for (const [name, qty] of Object.entries(stock)) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${name}</td>
            <td>${qty}</td>
            <td>
                <button onclick="editItem('${name}')">Edit</button>
                <button onclick="deleteItem('${name}')">Hapus</button>
            </td>
        `;
        stockTable.appendChild(row);
    }
}

// Update tabel peminjaman
function updateBorrowTable() {
    borrowTable.innerHTML = '';
    borrowings.forEach((borrow, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${borrow.name}</td>
            <td>${borrow.quantity}</td>
            <td>${borrow.borrower}</td>
            <td>${borrow.date}</td>
            <td>
                <button onclick="returnItem(${index})">Kembalikan</button>
            </td>
        `;
        borrowTable.appendChild(row);
    });
}

// Fungsi Edit Barang
function editItem(oldName) {
    const newName = prompt('Masukkan nama baru:', oldName);
    if (newName && newName.trim() !== '') {
        const newStock = parseInt(prompt('Masukkan stok baru:', stock[oldName]));
        if (!isNaN(newStock) && newStock >= 0) {
            delete stock[oldName];
            stock[newName.trim()] = (stock[newName.trim()] || 0) + newStock;
            localStorage.setItem('stock', JSON.stringify(stock));
            updateTable();
            updateDropdowns();
            message.textContent = `Barang "${oldName}" berhasil diedit menjadi "${newName.trim()}" dengan stok ${newStock}.`;
            message.className = '';
        } else {
            message.textContent = 'Stok harus berupa angka positif.';
            message.className = 'error';
        }
    }
}

// Fungsi Hapus Barang
function deleteItem(name) {
    if (confirm(`Apakah Anda yakin ingin menghapus "${name}"?`)) {
        delete stock[name];
        localStorage.setItem('stock', JSON.stringify(stock));
        updateTable();
        updateDropdowns();
        message.textContent = `Barang "${name}" berhasil dihapus.`;
        message.className = '';
    }
}

// Fungsi Kembalikan Barang
function returnItem(index) {
    const borrow = borrowings[index];
    stock[borrow.name] = (stock[borrow.name] || 0) + borrow.quantity;
    borrowings.splice(index, 1);
    localStorage.setItem('stock', JSON.stringify(stock));
    localStorage.setItem('borrowings', JSON.stringify(borrowings));
    updateTable();
}
