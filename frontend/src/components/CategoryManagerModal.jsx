import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Plus, Trash2, Edit2, FolderPlus, Tag } from 'lucide-react';

const CategoryManagerModal = ({ isOpen, onClose, onCategoriesUpdated }) => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await api.get('/categories/');
      setCategories(response.data);
    } catch (error) {
      showToast('Failed to load categories.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}/`, formData);
        showToast('Category updated successfully!', 'success');
      } else {
        await api.post('/categories/', formData);
        showToast('New category added!', 'success');
      }
      setFormData({ name: '', description: '' });
      setEditingId(null);
      fetchCategories();
      if (onCategoriesUpdated) onCategoriesUpdated();
    } catch (error) {
      showToast(error.response?.data?.name?.[0] || 'Error saving category.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setFormData({ name: cat.name, description: cat.description || '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? Books attached may be affected.')) return;
    try {
      await api.delete(`/categories/${id}/`);
      showToast('Category deleted.', 'info');
      fetchCategories();
      if (onCategoriesUpdated) onCategoriesUpdated();
    } catch (error) {
      showToast(error.response?.data?.detail || 'Cannot delete category in use.', 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Book Categories" maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 space-y-4">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <FolderPlus className="w-4 h-4" />
            <span>{editingId ? 'Edit Category' : 'Create New Category'}</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Computer Science, Mathematics"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Description (Optional)</label>
              <textarea
                rows="2"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief summary of books in this domain..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ name: '', description: '' });
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Save Changes' : 'Add Category'}</span>
            </button>
          </div>
        </form>

        {/* Existing Categories List */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Existing Categories</span>
            <span className="text-indigo-400">{categories.length} Total</span>
          </h4>

          {loading ? (
            <p className="text-xs text-slate-500 py-4 text-center">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No categories created yet.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{cat.name}</p>
                      <p className="text-xs text-slate-400 line-clamp-1">{cat.description || 'No description'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-semibold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full mr-2">
                      {cat.book_count || 0} books
                    </span>
                    <button
                      onClick={() => handleEdit(cat)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default CategoryManagerModal;
