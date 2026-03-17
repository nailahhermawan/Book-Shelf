// ==========================================
// BOOKSHELF APP — main.js
// ==========================================

const STORAGE_KEY = 'BOOKSHELF_APPS';

// ---- DATA ----
let books = [];
let deleteTargetId = null;
let searchActive = false;

// ---- STORAGE ----
function isStorageExist() {
  return typeof Storage !== 'undefined';
}

function saveBooks() {
  if (!isStorageExist()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  document.dispatchEvent(new Event('booksUpdated'));
}

function loadBooks() {
  if (!isStorageExist()) return;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      books = JSON.parse(raw);
    } catch (e) {
      books = [];
    }
  }
}

// ---- BOOK CRUD ----
function addBook(title, author, year, isComplete) {
  const book = {
    id: Number(new Date()),
    title,
    author,
    year: Number(year),
    isComplete,
  };
  books.push(book);
  saveBooks();
  return book;
}

function deleteBook(id) {
  books = books.filter(b => b.id !== id);
  saveBooks();
}

function toggleComplete(id) {
  const book = books.find(b => b.id === id);
  if (book) {
    book.isComplete = !book.isComplete;
    saveBooks();
  }
}

function editBook(id, title, author, year, isComplete) {
  const book = books.find(b => b.id === id);
  if (book) {
    book.title = title;
    book.author = author;
    book.year = Number(year);
    book.isComplete = isComplete;
    saveBooks();
  }
}

function getFilteredBooks(query) {
  if (!query) return books;
  const q = query.toLowerCase();
  return books.filter(b => b.title.toLowerCase().includes(q));
}

// ---- RENDER ----
function createBookElement(book) {
  const item = document.createElement('div');
  item.setAttribute('data-bookid', book.id);
  item.setAttribute('data-testid', 'bookItem');
  item.className = 'book-item';

  const info = document.createElement('div');
  info.className = 'book-info';

  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'bookItemTitle');
  title.textContent = book.title;

  const author = document.createElement('p');
  author.setAttribute('data-testid', 'bookItemAuthor');
  author.textContent = `Penulis: ${book.author}`;

  const year = document.createElement('p');
  year.setAttribute('data-testid', 'bookItemYear');
  year.textContent = `Tahun: ${book.year}`;

  info.appendChild(title);
  info.appendChild(author);
  info.appendChild(year);

  // Edit form (hidden by default)
  const editForm = document.createElement('div');
  editForm.className = 'edit-form';
  editForm.id = `editForm-${book.id}`;

  const editGrid = document.createElement('div');
  editGrid.className = 'form-grid';

  const eTitle = document.createElement('input');
  eTitle.type = 'text';
  eTitle.value = book.title;
  eTitle.placeholder = 'Judul';

  const eAuthor = document.createElement('input');
  eAuthor.type = 'text';
  eAuthor.value = book.author;
  eAuthor.placeholder = 'Penulis';

  const eYear = document.createElement('input');
  eYear.type = 'number';
  eYear.value = book.year;
  eYear.placeholder = 'Tahun';

  const eCompleteRow = document.createElement('div');
  eCompleteRow.className = 'checkbox-row';
  const eComplete = document.createElement('input');
  eComplete.type = 'checkbox';
  eComplete.id = `editComplete-${book.id}`;
  eComplete.checked = book.isComplete;
  const eCompleteLabel = document.createElement('label');
  eCompleteLabel.htmlFor = `editComplete-${book.id}`;
  eCompleteLabel.textContent = 'Selesai dibaca';
  eCompleteRow.appendChild(eComplete);
  eCompleteRow.appendChild(eCompleteLabel);

  editGrid.appendChild(eTitle);
  editGrid.appendChild(eAuthor);
  editGrid.appendChild(eYear);
  editGrid.appendChild(eCompleteRow);

  const editActions = document.createElement('div');
  editActions.className = 'edit-actions';

  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn btn-success';
  saveBtn.textContent = '✓ Simpan';
  saveBtn.addEventListener('click', () => {
    const newTitle = eTitle.value.trim();
    const newAuthor = eAuthor.value.trim();
    const newYear = eYear.value;
    if (!newTitle || !newAuthor || !newYear) {
      showToast('Harap isi semua field!', 'error');
      return;
    }
    editBook(book.id, newTitle, newAuthor, newYear, eComplete.checked);
    showToast(`"${newTitle}" berhasil diperbarui!`, 'success');
  });

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn btn-secondary';
  cancelBtn.textContent = '✕ Batal';
  cancelBtn.addEventListener('click', () => {
    editForm.classList.remove('active');
  });

  editActions.appendChild(saveBtn);
  editActions.appendChild(cancelBtn);
  editForm.appendChild(editGrid);
  editForm.appendChild(editActions);
  info.appendChild(editForm);

  // Action buttons
  const actions = document.createElement('div');
  actions.className = 'book-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleBtn.className = `btn ${book.isComplete ? 'btn-secondary' : 'btn-success'}`;
  toggleBtn.textContent = book.isComplete ? '↩ Belum dibaca' : '✓ Selesai';
  toggleBtn.addEventListener('click', () => {
    toggleComplete(book.id);
    showToast(
      book.isComplete
        ? `"${book.title}" dipindah ke Belum selesai dibaca.`
        : `"${book.title}" dipindah ke Selesai dibaca!`,
      'success'
    );
  });

  const editBtn = document.createElement('button');
  editBtn.setAttribute('data-testid', 'bookItemEditButton');
  editBtn.className = 'btn btn-warning';
  editBtn.textContent = '✎ Edit';
  editBtn.addEventListener('click', () => {
    const form = document.getElementById(`editForm-${book.id}`);
    form.classList.toggle('active');
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteBtn.className = 'btn btn-danger';
  deleteBtn.textContent = '✕ Hapus';
  deleteBtn.addEventListener('click', () => {
    deleteTargetId = book.id;
    document.getElementById('deleteModalText').textContent =
      `Apakah Anda yakin ingin menghapus "${book.title}"? Tindakan ini tidak dapat dibatalkan.`;
    document.getElementById('deleteModal').classList.add('active');
  });

  actions.appendChild(toggleBtn);
  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  item.appendChild(info);
  item.appendChild(actions);
  return item;
}

function renderBooks(query = '') {
  const incompleteList = document.getElementById('incompleteBookList');
  const completeList   = document.getElementById('completeBookList');
  const incompleteCount = document.getElementById('incompleteCount');
  const completeCount   = document.getElementById('completeCount');

  incompleteList.innerHTML = '';
  completeList.innerHTML = '';

  const filtered = getFilteredBooks(query);
  const incomplete = filtered.filter(b => !b.isComplete);
  const complete   = filtered.filter(b => b.isComplete);

  // Update counts (always from full books, not filtered)
  const totalIncomplete = books.filter(b => !b.isComplete).length;
  const totalComplete   = books.filter(b => b.isComplete).length;
  incompleteCount.textContent = `${totalIncomplete} buku`;
  completeCount.textContent   = `${totalComplete} buku`;

  if (incomplete.length === 0) {
    incompleteList.innerHTML = '<p class="empty-state">Belum ada buku di rak ini.</p>';
  } else {
    incomplete.forEach(book => {
      incompleteList.appendChild(createBookElement(book));
    });
  }

  if (complete.length === 0) {
    completeList.innerHTML = '<p class="empty-state">Belum ada buku di rak ini.</p>';
  } else {
    complete.forEach(book => {
      completeList.appendChild(createBookElement(book));
    });
  }
}

// ---- TOAST ----
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `show ${type}`;
  setTimeout(() => {
    toast.className = '';
  }, 3000);
}

// ---- EVENTS ----
document.addEventListener('DOMContentLoaded', () => {
  loadBooks();
  renderBooks();

  // Update submit button label when checkbox changes
  const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
  const submitLabel = document.getElementById('submitShelfLabel');
  isCompleteCheckbox.addEventListener('change', () => {
    submitLabel.textContent = isCompleteCheckbox.checked
      ? 'Selesai dibaca'
      : 'Belum selesai dibaca';
  });

  // Add book form
  document.getElementById('bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title      = document.getElementById('bookFormTitle').value.trim();
    const author     = document.getElementById('bookFormAuthor').value.trim();
    const year       = document.getElementById('bookFormYear').value;
    const isComplete = document.getElementById('bookFormIsComplete').checked;

    addBook(title, author, year, isComplete);
    showToast(`"${title}" berhasil ditambahkan!`, 'success');

    // Reset form
    e.target.reset();
    submitLabel.textContent = 'Belum selesai dibaca';
  });

  // Search form
  const searchForm = document.getElementById('searchBook');
  const resetBtn   = document.getElementById('resetSearch');
  const searchInput = document.getElementById('searchBookTitle');

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
      searchActive = true;
      resetBtn.style.display = 'inline-flex';
      renderBooks(query);
    }
  });

  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchActive = false;
    resetBtn.style.display = 'none';
    renderBooks();
  });

  // Delete modal
  document.getElementById('cancelDelete').addEventListener('click', () => {
    document.getElementById('deleteModal').classList.remove('active');
    deleteTargetId = null;
  });

  document.getElementById('confirmDelete').addEventListener('click', () => {
    if (deleteTargetId !== null) {
      const book = books.find(b => b.id === deleteTargetId);
      const name = book ? book.title : 'Buku';
      deleteBook(deleteTargetId);
      deleteTargetId = null;
      document.getElementById('deleteModal').classList.remove('active');
      showToast(`"${name}" berhasil dihapus.`, 'error');
    }
  });

  // Close modal on overlay click
  document.getElementById('deleteModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.remove('active');
      deleteTargetId = null;
    }
  });
});

// Re-render on books updated
document.addEventListener('booksUpdated', () => {
  const query = searchActive ? document.getElementById('searchBookTitle').value.trim() : '';
  renderBooks(query);
});