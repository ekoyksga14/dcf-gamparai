import './style.css';
import { fetchTransactions, createTransaction, updateTransaction, deleteTransaction } from './services/transactions.js';
import { calculateCurrentBalance, calculateTotalExpense, calculateTotalIncome } from './utils/calculations.js';

const app = document.querySelector('#app');

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const createTransactionRows = (transactions) =>
  transactions
    .map(
      (tx) => `
      <tr class="border-t border-slate-700">
        <td class="px-4 py-4 text-sm text-slate-100">${formatDate(tx.date)}</td>
        <td class="py-4 text-sm text-slate-100 capitalize">${tx.type}</td>
        <td class="py-4 text-sm text-slate-100">${tx.category}</td>
        <td class="py-4 text-sm text-slate-100">Rp ${tx.amount.toLocaleString('id-ID')}</td>
        <td class="py-4 text-sm text-slate-300">${tx.note ?? ''}</td>
        <td class="px-4 py-4 text-right">
          <button data-id="${tx.id}" class="edit-transaction inline-flex items-center rounded-full bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400">
            Edit
          </button>
        </td>
      </tr>
    `,
    )
    .join('');

app.innerHTML = `
  <main class="min-h-screen bg-slate-900 px-4 py-10 text-slate-100">
    <div class="mx-auto max-w-7xl">
      <header class="mb-10">
        <p class="text-sm text-slate-300">Daily Cashflow</p>
        <h1 class="mt-2 text-3xl font-semibold text-slate-50 sm:text-4xl">Dashboard</h1>
        <p class="mt-3 max-w-2xl text-slate-300">Pantau arus kas harian Anda dengan cepat melalui dashboard ringkas, form transaksi, dan daftar riwayat.</p>
      </header>

      <section class="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div class="space-y-6">
          <div class="rounded-[2rem] border border-slate-700 bg-slate-900 p-6 shadow-[0_20px_70px_-30px_rgba(15,23,42,0.8)]">
            <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="text-sm text-slate-400">Saldo Saat Ini</p>
                <p id="balance-value" class="mt-3 text-4xl font-semibold text-white">Rp 0</p>
              </div>
              <div class="inline-flex items-center gap-3 rounded-3xl bg-slate-800 px-4 py-3 text-sm text-slate-300">
                <span class="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
                Ringkasan arus kas
              </div>
            </div>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div class="rounded-[1.5rem] border border-slate-700 bg-slate-900 p-6">
              <p class="text-sm text-slate-400">Total Pemasukan</p>
              <p id="income-value" class="mt-3 text-3xl font-semibold text-white">Rp 0</p>
            </div>
            <div class="rounded-[1.5rem] border border-slate-700 bg-slate-900 p-6">
              <p class="text-sm text-slate-400">Total Pengeluaran</p>
              <p id="expense-value" class="mt-3 text-3xl font-semibold text-white">Rp 0</p>
            </div>
          </div>

          <div class="rounded-[2rem] border border-slate-700 bg-slate-900 p-6 shadow-[0_20px_70px_-30px_rgba(15,23,42,0.8)]">
            <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="text-sm text-slate-400">Daftar Transaksi</p>
                <h2 class="mt-2 text-xl font-semibold text-white">Riwayat Terbaru</h2>
              </div>
              <p class="text-sm text-slate-400">Terurut terbaru di atas</p>
            </div>

            <div class="mb-6 grid gap-3 sm:grid-cols-[1fr_auto]">
              <div class="grid gap-3 sm:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-300" for="filter-date">Filter tanggal</label>
                  <input id="filter-date" type="date" class="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" />
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-300" for="filter-month">Filter bulan</label>
                  <input id="filter-month" type="month" class="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" />
                </div>
              </div>
              <button id="clear-filters-button" type="button" class="h-fit rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-slate-800">
                Reset Filter
              </button>
            </div>

            <div id="transaction-state" class="rounded-[1.5rem] border border-slate-600 bg-slate-800 px-6 py-10 text-center text-sm text-slate-300"></div>
            <div class="overflow-hidden rounded-[1.5rem] border border-slate-600">
              <table id="transaction-table" class="min-w-full table-auto border-collapse bg-slate-800 text-left text-sm text-slate-100 hidden">
                <thead class="bg-slate-900 text-slate-200">
                  <tr>
                    <th class="px-4 py-4">Tanggal</th>
                    <th class="px-4 py-4">Tipe</th>
                    <th class="px-4 py-4">Kategori</th>
                    <th class="px-4 py-4">Nominal</th>
                    <th class="px-4 py-4">Catatan</th>
                    <th class="px-4 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody id="transaction-list-body"></tbody>
              </table>
            </div>
          </div>
        </div>

        <aside class="space-y-6">
          <div class="rounded-[2rem] border border-slate-700 bg-slate-900 p-6 shadow-[0_20px_70px_-30px_rgba(15,23,42,0.8)]">
            <div class="mb-6">
              <p class="text-sm text-slate-400">Tambah Transaksi</p>
              <h2 class="mt-2 text-xl font-semibold text-white">Form Transaksi</h2>
            </div>

            <div id="form-message" class="mb-4 hidden rounded-2xl border px-4 py-3 text-sm"></div>
            <p id="editing-mode-label" class="mb-4 text-sm text-cyan-300 hidden">Mode edit aktif. Perbarui data lalu klik tombol.</p>

            <form id="transaction-form" class="space-y-4">
              <div>
                <label class="mb-2 block text-sm font-medium text-slate-300" for="date">Tanggal</label>
                <input class="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" id="date" type="date" value="${new Date().toISOString().slice(0, 10)}" required />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-300">Tipe</label>
                <div class="grid gap-3 sm:grid-cols-2">
                  <button type="button" id="btn-income" class="transaction-type rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-medium text-slate-100" data-type="income">Income</button>
                  <button type="button" id="btn-expense" class="transaction-type rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-medium text-slate-100" data-type="expense">Expense</button>
                </div>
                <input type="hidden" id="type" value="" />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-300" for="category">Kategori</label>
                <select class="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" id="category" required>
                  <option value="" class="bg-slate-900 text-slate-200">Pilih kategori</option>
                  <option value="Gaji">Gaji</option>
                  <option value="Bonus">Bonus</option>
                  <option value="Makan">Makan</option>
                  <option value="Transportasi">Transportasi</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-300" for="amount">Nominal</label>
                <input class="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" id="amount" type="number" step="0.01" placeholder="0" required />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-300" for="note">Catatan</label>
                <textarea class="h-24 w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" id="note" placeholder="Contoh: uang makan ..."></textarea>
              </div>

              <button id="submit-button" type="submit" class="w-full rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-cyan-400">
                Simpan Transaksi
              </button>
              <button id="cancel-edit-button" type="button" class="w-full rounded-2xl border border-slate-700 bg-transparent px-5 py-3 text-sm font-semibold text-slate-200 shadow-sm transition hover:bg-slate-800 hidden">
                Batal Edit
              </button>
            </form>
          </div>

          <div class="rounded-[2rem] border border-slate-600 bg-slate-800 p-6 shadow-[0_20px_70px_-30px_rgba(15,23,42,0.8)]">
            <p class="text-sm font-medium text-slate-300">Catatan</p>
            <p class="mt-3 text-sm leading-6 text-slate-300">Form ini mengirim data langsung ke Supabase. Validasi akan memeriksa type, category, dan amount sesuai database schema.</p>
          </div>
        </aside>
      </section>
    </div>
  </main>
`;

const transactionState = document.querySelector('#transaction-state');
const transactionTable = document.querySelector('#transaction-table');
const transactionListBody = document.querySelector('#transaction-list-body');
const filterDateInput = document.querySelector('#filter-date');
const filterMonthInput = document.querySelector('#filter-month');
const clearFiltersButton = document.querySelector('#clear-filters-button');
const form = document.querySelector('#transaction-form');
const dateInput = document.querySelector('#date');
const typeInput = document.querySelector('#type');
const categoryInput = document.querySelector('#category');
const amountInput = document.querySelector('#amount');
const noteInput = document.querySelector('#note');
const messageBox = document.querySelector('#form-message');
const editingModeLabel = document.querySelector('#editing-mode-label');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit-button');
const typeButtons = document.querySelectorAll('.transaction-type');

const state = {
  isLoading: true,
  error: null,
  transactions: [],
  filters: {
    date: '',
    month: '',
  },
  editingTransactionId: null,
};

const getFilteredTransactions = () => {
  const { date, month } = state.filters;
  return state.transactions.filter((transaction) => {
    let matches = true;
    if (date) {
      matches = matches && transaction.date === date;
    }
    if (month) {
      matches = matches && transaction.date.startsWith(month);
    }
    return matches;
  });
};

const clearFilters = () => {
  state.filters.date = '';
  state.filters.month = '';
  if (filterDateInput) filterDateInput.value = '';
  if (filterMonthInput) filterMonthInput.value = '';
  updateTransactionList();
};

const handleFilterChange = () => {
  state.filters.date = filterDateInput?.value || '';
  state.filters.month = filterMonthInput?.value || '';
  updateTransactionList();
};

const updateSummary = () => {
  const balanceElement = document.querySelector('#balance-value');
  const incomeElement = document.querySelector('#income-value');
  const expenseElement = document.querySelector('#expense-value');

  if (!balanceElement || !incomeElement || !expenseElement) return;

  const totalIncome = calculateTotalIncome(state.transactions);
  const totalExpense = calculateTotalExpense(state.transactions);
  const balance = calculateCurrentBalance(state.transactions);

  balanceElement.textContent = `Rp ${balance.toLocaleString('id-ID')}`;
  incomeElement.textContent = `Rp ${totalIncome.toLocaleString('id-ID')}`;
  expenseElement.textContent = `Rp ${totalExpense.toLocaleString('id-ID')}`;
};

const setEditMode = (isEditing) => {
  if (isEditing) {
    editingModeLabel?.classList.remove('hidden');
    cancelEditButton?.classList.remove('hidden');
    submitButton.textContent = 'Perbarui Transaksi';
  } else {
    editingModeLabel?.classList.add('hidden');
    cancelEditButton?.classList.add('hidden');
    submitButton.textContent = 'Simpan Transaksi';
    state.editingTransactionId = null;
  }
};

const resetFormMode = () => {
  state.editingTransactionId = null;
  setEditMode(false);
  form.reset();
  typeInput.value = '';
  setTypeActive('');
  dateInput.value = new Date().toISOString().slice(0, 10);
};

const setMessage = (text, type = 'info') => {
  if (!messageBox) return;
  messageBox.textContent = text;
  messageBox.className = 'mb-4 rounded-2xl border px-4 py-3 text-sm';
  if (type === 'success') {
    messageBox.classList.add('border-emerald-200', 'bg-emerald-50', 'text-emerald-700');
  } else if (type === 'error') {
    messageBox.classList.add('border-rose-200', 'bg-rose-50', 'text-rose-700');
  } else {
    messageBox.classList.add('border-slate-200', 'bg-slate-50', 'text-slate-700');
  }
  messageBox.classList.remove('hidden');
};

const clearMessage = () => {
  if (!messageBox) return;
  messageBox.textContent = '';
  messageBox.classList.add('hidden');
};

const setTypeActive = (selectedType) => {
  typeButtons.forEach((button) => {
    const type = button.dataset.type;
    if (type === selectedType) {
      button.classList.add('bg-indigo-600', 'text-white', 'border-indigo-600');
      button.classList.remove('bg-slate-50', 'text-slate-700');
    } else {
      button.classList.remove('bg-indigo-600', 'text-white', 'border-indigo-600');
      button.classList.add('bg-slate-50', 'text-slate-700');
    }
  });
};

const validateInput = () => {
  const errors = [];
  const typeValue = typeInput.value.trim();
  const categoryValue = categoryInput.value.trim();
  const amountValue = parseFloat(amountInput.value);

  if (!typeValue) {
    errors.push('Tipe transaksi wajib dipilih.');
  }
  if (!categoryValue) {
    errors.push('Kategori wajib dipilih.');
  }
  if (Number.isNaN(amountValue) || amountValue <= 0) {
    errors.push('Amount harus lebih besar dari 0.');
  }
  return errors;
};

const updateTransactionList = () => {
  if (!transactionState || !transactionTable || !transactionListBody) return;

  if (state.isLoading) {
    transactionState.textContent = 'Loading transaksi...';
    transactionState.classList.remove('hidden');
    transactionTable.classList.add('hidden');
    return;
  }

  if (state.error) {
    transactionState.textContent = `Gagal memuat transaksi: ${state.error}`;
    transactionState.classList.remove('hidden');
    transactionTable.classList.add('hidden');
    return;
  }

  const filteredTransactions = getFilteredTransactions();

  if (!filteredTransactions.length) {
    if (!state.transactions.length) {
      transactionState.textContent = 'Belum ada transaksi. Tambahkan transaksi baru.';
    } else {
      transactionState.textContent = 'Tidak ada transaksi yang sesuai dengan filter saat ini.';
    }
    transactionState.classList.remove('hidden');
    transactionTable.classList.add('hidden');
    return;
  }

  transactionState.classList.add('hidden');
  transactionTable.classList.remove('hidden');
  transactionListBody.innerHTML = createTransactionRows(filteredTransactions);
};

const loadTransactions = async () => {
  state.isLoading = true;
  state.error = null;
  state.transactions = [];
  updateTransactionList();

  try {
    const transactions = await fetchTransactions();
    state.transactions = transactions;
    updateSummary();
  } catch (error) {
    state.error = error?.message || 'Terjadi kesalahan saat memuat data.';
  } finally {
    state.isLoading = false;
    updateTransactionList();
  }
};

const handleSubmit = async (event) => {
  event.preventDefault();
  clearMessage();

  const errors = validateInput();
  if (errors.length > 0) {
    setMessage(errors.join(' '), 'error');
    return;
  }

  const payload = {
    date: dateInput.value,
    type: typeInput.value,
    category: categoryInput.value,
    amount: parseFloat(amountInput.value),
    note: noteInput.value.trim() || null,
  };

  try {
    if (state.editingTransactionId) {
      await updateTransaction(state.editingTransactionId, payload);
      setMessage('Transaksi berhasil diperbarui.', 'success');
    } else {
      await createTransaction(payload);
      setMessage('Transaksi berhasil disimpan ke Supabase.', 'success');
    }
    resetFormMode();
    await loadTransactions();
  } catch (error) {
    setMessage(error.message || 'Gagal menyimpan transaksi.', 'error');
  }
};

const loadTransactionIntoForm = (transaction) => {
  state.editingTransactionId = transaction.id;
  dateInput.value = transaction.date;
  typeInput.value = transaction.type;
  categoryInput.value = transaction.category;
  amountInput.value = transaction.amount;
  noteInput.value = transaction.note ?? '';
  setTypeActive(transaction.type);
  setEditMode(true);
  setMessage('Form diisi dengan data transaksi. Silakan perbarui lalu simpan.', 'info');
};

const handleDeleteTransaction = async (transactionId) => {
  const confirmed = window.confirm('Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.');
  if (!confirmed) {
    return;
  }

  try {
    await deleteTransaction(transactionId);
    setMessage('Transaksi berhasil dihapus.', 'success');
    if (state.editingTransactionId === transactionId) {
      resetFormMode();
    }
    await loadTransactions();
  } catch (error) {
    setMessage(error.message || 'Gagal menghapus transaksi.', 'error');
  }
};

const handleTableClick = (event) => {
  const editButton = event.target.closest('.edit-transaction');
  if (editButton) {
    const transactionId = editButton.dataset.id;
    const transaction = state.transactions.find((tx) => tx.id === transactionId);
    if (!transaction) return;
    loadTransactionIntoForm(transaction);
    return;
  }

  const deleteButton = event.target.closest('.delete-transaction');
  if (deleteButton) {
    const transactionId = deleteButton.dataset.id;
    handleDeleteTransaction(transactionId);
  }
};

const handleCancelEdit = () => {
  clearMessage();
  resetFormMode();
};

const handleTypeSelect = (event) => {
  const selectedType = event.currentTarget.dataset.type;
  typeInput.value = selectedType;
  setTypeActive(selectedType);
};

typeButtons.forEach((button) => {
  button.addEventListener('click', handleTypeSelect);
});

filterDateInput?.addEventListener('change', handleFilterChange);
filterMonthInput?.addEventListener('change', handleFilterChange);
clearFiltersButton?.addEventListener('click', clearFilters);

transactionListBody.addEventListener('click', handleTableClick);
cancelEditButton?.addEventListener('click', handleCancelEdit);
form.addEventListener('submit', handleSubmit);

loadTransactions();
