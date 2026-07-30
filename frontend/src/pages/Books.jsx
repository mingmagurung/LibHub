import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner, TableSkeleton } from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import AddEditBookModal from '../components/AddEditBookModal';
import CategoryManagerModal from '../components/CategoryManagerModal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import {
  BookOpen,
  Search,
  Plus,
  Filter,
  Edit2,
  Trash2,
  BookUp,
  FolderCog,
  Layers,
  Image as ImageIcon
} from 'lucide-react';

const Books = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Modals
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState(null);
  const [isCatManagerOpen, setIsCatManagerOpen] = useState(false);

  // Delete dialog
  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories/');
      setCategories(response.data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        search: search.trim() || undefined,
        category: selectedCategory || undefined,
        status: selectedStatus || undefined,
      };

      const response = await api.get('/books/', { params });
      setBooks(response.data.results || response.data);
      setTotalCount(response.data.count || response.data.length);
    } catch (error) {
      console.error('Error fetching books:', error);
      showToast('Error loading books catalog.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [currentPage, selectedCategory, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBooks();
  };

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/books/${bookToDelete.id}/`);
      showToast(`"${bookToDelete.title}" removed from catalog.`, 'info');
      setBookToDelete(null);
      fetchBooks();
    } catch (error) {
      const msg = error.response?.data?.detail || 'Cannot delete book with active transactions.';
      showToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-indigo-400" />
            <span>Book Catalog Management</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Manage physical book collection, stock count, and metadata.</p>
        </div>

        <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsCatManagerOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2 transition-all"
          >
            <FolderCog className="w-4 h-4 text-indigo-400" />
            <span>Manage Categories</span>
          </button>

          <button
            onClick={() => {
              setBookToEdit(null);
              setIsAddEditOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Book</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author, ISBN, shelf..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-white text-xs focus:border-indigo-500 focus:outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-slate-900">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-slate-900">All Statuses</option>
              <option value="Active" className="bg-slate-900">Active</option>
              <option value="Inactive" className="bg-slate-900">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Books Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : books.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold">No books match your criteria.</p>
            <p className="text-xs text-slate-500">Try adjusting filters or adding a new book to the catalog.</p>
          </div>
        ) : (
          <>
            {/* Mobile card list */}
            <div className="md:hidden divide-y divide-slate-800/60">
              {books.map((book) => (
                <div key={book.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    {book.cover_image ? (
                      <img
                        src={book.cover_image}
                        alt={book.title}
                        className="w-12 h-16 object-cover rounded-lg shadow border border-slate-700/50 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-16 bg-slate-800 rounded-lg flex items-center justify-center text-slate-500 border border-slate-700/50 shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white text-sm line-clamp-2">{book.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">by {book.author}</p>
                      <p className="text-[10px] text-indigo-400 font-mono mt-1">ISBN: {book.isbn}</p>
                    </div>
                    <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      book.status === 'Active'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {book.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700/50">
                      {book.category_name || 'Uncategorized'}
                    </span>
                    <span className="font-mono text-slate-400">Shelf: {book.shelf_number || 'N/A'}</span>
                    <span className="font-mono">
                      <span className={`font-bold ${book.available_copies > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {book.available_copies}
                      </span>
                      <span className="text-slate-500"> / </span>
                      <span>{book.total_copies}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-1">
                    <button
                      onClick={() => navigate(`/issue?bookId=${book.id}`)}
                      disabled={book.available_copies <= 0 || book.status !== 'Active'}
                      className="p-2 rounded-lg text-indigo-400 hover:bg-indigo-500/10 disabled:opacity-30"
                    >
                      <BookUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setBookToEdit(book);
                        setIsAddEditOpen(true);
                      }}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setBookToDelete(book)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Book Details</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Shelf No</th>
                    <th className="py-3.5 px-4">Available / Total</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {books.map((book) => (
                    <tr key={book.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {book.cover_image ? (
                            <img
                              src={book.cover_image}
                              alt={book.title}
                              className="w-10 h-14 object-cover rounded-lg shadow border border-slate-700/50 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-14 bg-slate-800 rounded-lg flex items-center justify-center text-slate-500 border border-slate-700/50 shrink-0">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-white text-sm line-clamp-1">{book.title}</p>
                            <p className="text-xs text-slate-400">by {book.author}</p>
                            <p className="text-[10px] text-indigo-400 font-mono mt-0.5">ISBN: {book.isbn}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 font-medium">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700/50">
                          {book.category_name || 'Uncategorized'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 font-mono">
                        {book.shelf_number || 'N/A'}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 font-mono">
                          <span className={`font-bold ${book.available_copies > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {book.available_copies}
                          </span>
                          <span className="text-slate-500">/</span>
                          <span className="text-slate-300">{book.total_copies}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          book.status === 'Active'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {book.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/issue?bookId=${book.id}`)}
                            disabled={book.available_copies <= 0 || book.status !== 'Active'}
                            title="Issue this book"
                            className="p-1.5 rounded-lg text-indigo-400 hover:bg-indigo-500/10 hover:text-indigo-300 disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <BookUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setBookToEdit(book);
                              setIsAddEditOpen(true);
                            }}
                            title="Edit Book"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setBookToDelete(book)}
                            title="Delete Book"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="p-4 bg-slate-950/40 border-t border-slate-800">
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={10}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      </div>

      {/* Modals */}
      <AddEditBookModal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        bookToEdit={bookToEdit}
        categories={categories}
        onBookSaved={fetchBooks}
      />

      <CategoryManagerModal
        isOpen={isCatManagerOpen}
        onClose={() => setIsCatManagerOpen(false)}
        onCategoriesUpdated={() => {
          fetchCategories();
          fetchBooks();
        }}
      />

      <ConfirmationDialog
        isOpen={!!bookToDelete}
        onClose={() => setBookToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Book from Catalog"
        message={`Are you sure you want to delete "${bookToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete Book"
        loading={deleting}
      />
    </div>
  );
};

export default Books;
