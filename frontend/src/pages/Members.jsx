import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { TableSkeleton } from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import AddEditMemberModal from '../components/AddEditMemberModal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import {
  Users,
  Search,
  UserPlus,
  Filter,
  Edit2,
  Trash2,
  Mail,
  Phone,
  GraduationCap,
  BookOpenCheck
} from 'lucide-react';

const Members = () => {
  const { showToast } = useToast();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Modals
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState(null);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        search: search.trim() || undefined,
        status: selectedStatus || undefined,
      };

      const response = await api.get('/members/', { params });
      setMembers(response.data.results || response.data);
      setTotalCount(response.data.count || response.data.length);
    } catch (error) {
      console.error('Error fetching members:', error);
      showToast('Error loading members directory.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [currentPage, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchMembers();
  };

  const handleConfirmDelete = async () => {
    if (!memberToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/members/${memberToDelete.id}/`);
      showToast(`Member "${memberToDelete.name}" deleted.`, 'info');
      setMemberToDelete(null);
      fetchMembers();
    } catch (error) {
      const msg = error.response?.data?.detail || 'Cannot delete member with transaction records.';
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
            <Users className="w-7 h-7 text-indigo-400" />
            <span>Student Members Directory</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Manage registered library student members and borrowing rights.</p>
        </div>

        <button
          onClick={() => {
            setMemberToEdit(null);
            setIsAddEditOpen(true);
          }}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Member</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Student ID, name, email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-white text-xs focus:border-indigo-500 focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-slate-900">All Member Statuses</option>
              <option value="Active" className="bg-slate-900">Active</option>
              <option value="Inactive" className="bg-slate-900">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={5} />
          </div>
        ) : members.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <Users className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold">No student members found.</p>
            <p className="text-xs text-slate-500">Register new students to grant book borrowing privileges.</p>
          </div>
        ) : (
          <>
            {/* Mobile card list */}
            <div className="md:hidden divide-y divide-slate-800/60">
              {members.map((m) => (
                <div key={m.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow shrink-0">
                      {m.name ? m.name[0].toUpperCase() : 'S'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white text-sm">{m.name}</p>
                      <p className="text-[11px] text-indigo-400 font-mono">ID: {m.student_id}</p>
                      <div className="flex items-center gap-1.5 text-slate-400 mt-1.5 text-xs">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{m.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400 mt-0.5 text-xs">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-mono">{m.phone}</span>
                      </div>
                    </div>
                    <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      m.status === 'Active'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {m.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <GraduationCap className="w-4 h-4 text-indigo-400" />
                      {m.department}
                    </span>
                    <span className="text-slate-500">{m.semester || 'N/A'}</span>
                    <span className="flex items-center gap-1.5 font-mono">
                      <BookOpenCheck className="w-4 h-4 text-indigo-400" />
                      <span className="font-bold text-white">{m.active_issues_count || 0}</span>
                      <span className="text-slate-500 text-[10px]">borrowed</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => {
                        setMemberToEdit(m);
                        setIsAddEditOpen(true);
                      }}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setMemberToDelete(m)}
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
                    <th className="py-3.5 px-4">Student Info</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4">Department & Term</th>
                    <th className="py-3.5 px-4">Active Borrowings</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {members.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow shrink-0">
                            {m.name ? m.name[0].toUpperCase() : 'S'}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">{m.name}</p>
                            <p className="text-[11px] text-indigo-400 font-mono">ID: {m.student_id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>{m.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="font-mono text-[11px]">{m.phone}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                          <GraduationCap className="w-4 h-4 text-indigo-400" />
                          <span>{m.department}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{m.semester || 'N/A'}</p>
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex items-center gap-1.5">
                          <BookOpenCheck className="w-4 h-4 text-indigo-400" />
                          <span className="font-bold text-white">{m.active_issues_count || 0}</span>
                          <span className="text-slate-500 text-[10px]">borrowed</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          m.status === 'Active'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {m.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setMemberToEdit(m);
                              setIsAddEditOpen(true);
                            }}
                            title="Edit Member"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setMemberToDelete(m)}
                            title="Delete Member"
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
      <AddEditMemberModal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        memberToEdit={memberToEdit}
        onMemberSaved={fetchMembers}
      />

      <ConfirmationDialog
        isOpen={!!memberToDelete}
        onClose={() => setMemberToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Member Record"
        message={`Are you sure you want to delete member profile for "${memberToDelete?.name}"?`}
        confirmText="Delete Member"
        loading={deleting}
      />
    </div>
  );
};

export default Members;
