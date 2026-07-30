import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Upload, BookOpen, Plus, Save } from 'lucide-react';

const AddEditBookModal = ({ isOpen, onClose, bookToEdit, categories = [], onBookSaved }) => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    isbn: '',
    title: '',
    author: '',
    category: '',
    publisher: '',
    publication_year: new Date().getFullYear(),
    shelf_number: '',
    total_copies: 1,
    available_copies: 1,
    description: '',
    status: 'Active',
  });
  const [coverImage, setCoverImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (bookToEdit) {
      setFormData({
        isbn: bookToEdit.isbn || '',
        title: bookToEdit.title || '',
        author: bookToEdit.author || '',
        category: bookToEdit.category || (categories[0]?.id || ''),
        publisher: bookToEdit.publisher || '',
        publication_year: bookToEdit.publication_year || new Date().getFullYear(),
        shelf_number: bookToEdit.shelf_number || '',
        total_copies: bookToEdit.total_copies || 1,
        available_copies: bookToEdit.available_copies || 1,
        description: bookToEdit.description || '',
        status: bookToEdit.status || 'Active',
      });
      setImagePreview(bookToEdit.cover_image || null);
    } else {
      setFormData({
        isbn: '',
        title: '',
        author: '',
        category: categories[0]?.id || '',
        publisher: '',
        publication_year: new Date().getFullYear(),
        shelf_number: '',
        total_copies: 1,
        available_copies: 1,
        description: '',
        status: 'Active',
      });
      setCoverImage(null);
      setImagePreview(null);
    }
  }, [bookToEdit, isOpen, categories]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (parseInt(formData.available_copies) > parseInt(formData.total_copies)) {
      showToast('Available copies cannot exceed total copies.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null && formData[key] !== undefined) {
          data.append(key, formData[key]);
        }
      });

      if (coverImage) {
        data.append('cover_image', coverImage);
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' }
      };

      if (bookToEdit) {
        await api.patch(`/books/${bookToEdit.id}/`, data, config);
        showToast('Book updated successfully!', 'success');
      } else {
        await api.post('/books/', data, config);
        showToast('New book added to library!', 'success');
      }

      onBookSaved();
      onClose();
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.isbn?.[0] || error.response?.data?.detail || 'Error saving book.';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={bookToEdit ? 'Edit Book Information' : 'Add New Book to Library'}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Cover Image Upload */}
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700/80 hover:border-indigo-500/80 rounded-2xl p-4 bg-slate-800/30 transition-all text-center group cursor-pointer relative overflow-hidden">
            {imagePreview ? (
              <div className="relative w-full h-56 rounded-xl overflow-hidden group">
                <img src={imagePreview} alt="Cover Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Upload className="w-6 h-6 text-white mb-1" />
                  <span className="text-xs text-white font-medium">Change Cover</span>
                </div>
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors mb-3">
                  <BookOpen className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-300">Upload Cover Image</p>
                <p className="text-[11px] text-slate-500 mt-1">PNG, JPG up to 5MB</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          {/* Right Core Fields */}
          <div className="md:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">ISBN Number *</label>
                <input
                  type="text"
                  required
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  placeholder="e.g. 978-0131103627"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Book Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Clean Code"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Author Name *</label>
                <input
                  type="text"
                  required
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="e.g. Robert C. Martin"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Publisher</label>
                <input
                  type="text"
                  value={formData.publisher}
                  onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                  placeholder="e.g. Prentice Hall"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Details */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-800 pt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Pub. Year</label>
            <input
              type="number"
              value={formData.publication_year}
              onChange={(e) => setFormData({ ...formData, publication_year: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Shelf Number</label>
            <input
              type="text"
              value={formData.shelf_number}
              onChange={(e) => setFormData({ ...formData, shelf_number: e.target.value })}
              placeholder="e.g. A1-04"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Total Copies *</label>
            <input
              type="number"
              min="1"
              required
              value={formData.total_copies}
              onChange={(e) => {
                const total = parseInt(e.target.value) || 1;
                setFormData({
                  ...formData,
                  total_copies: total,
                  available_copies: Math.min(formData.available_copies, total)
                });
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Available Copies *</label>
            <input
              type="number"
              min="0"
              max={formData.total_copies}
              required
              value={formData.available_copies}
              onChange={(e) => setFormData({ ...formData, available_copies: parseInt(e.target.value) || 0 })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Summary</label>
            <textarea
              rows="2"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief summary of the book content..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Catalog Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : bookToEdit ? (
              <Save className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>{bookToEdit ? 'Save Changes' : 'Add Book'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddEditBookModal;
