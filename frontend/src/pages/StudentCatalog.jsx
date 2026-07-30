import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Search, Filter, Book, AlertCircle, ShoppingCart, Hand } from 'lucide-react';

const StudentCatalog = () => {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const { showToast } = useToast();

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const params = {};
            if (searchTerm) params.search = searchTerm;
            if (categoryFilter) params.category = categoryFilter;

            const res = await api.get('/books/', { params });
            // Handle pagination payload if present
            setBooks(res.data.results || res.data);
        } catch (error) {
            console.error('Failed to fetch books:', error);
            showToast('Unable to load catalog.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories/');
            setCategories(res.data.results || res.data);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchBooks();
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, categoryFilter]);

    const handleRequestBook = async (bookId) => {
        try {
            await api.post('/borrow-requests/', { book: bookId });
            showToast('Borrow request placed successfully!', 'success');
        } catch(err) {
            showToast(err.response?.data?.detail || 'Failed to place request.', 'error');
        }
    };
    
    const handlePurchaseBook = async (bookId) => {
        try {
            await api.post('/purchases/', { book: bookId, quantity: 1 });
            showToast('Purchase initiated successfully!', 'success');
        } catch(err) {
            showToast(err.response?.data?.detail || 'Failed to purchase.', 'error');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30 flex items-center justify-center">
                         <Book className="w-5 h-5 text-white" />
                    </div>
                    Browse Catalog
                </h1>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search title, author, ISBN..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:ring-2 focus:ring-blue-500/50 outline-none w-full sm:w-64 placeholder-slate-500 transition-shadow transition-colors"
                        />
                    </div>
                    <div className="relative">
                        <Filter className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:ring-2 focus:ring-blue-500/50 outline-none appearance-none w-full sm:w-48 transition-shadow transition-colors"
                        >
                            <option value="" className="bg-slate-900">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id} className="bg-slate-900">{cat.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(n => (
                        <div key={n} className="bg-slate-900 border border-slate-800 rounded-2xl h-[400px] animate-pulse"></div>
                    ))}
                </div>
            ) : books.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {books.map(book => (
                        <div key={book.id} className="bg-slate-900 border border-slate-800 text-center rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-black/50 hover:border-slate-700 transition-all duration-300 flex flex-col group relative">
                            {/* Stock Indicator */}
                            <div className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm z-10 border ${book.available_copies > 0 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                {book.available_copies > 0 ? `${book.available_copies} Available` : 'Out of Stock'}
                            </div>
                            
                            <div className="h-56 bg-slate-950/50 flex items-center justify-center p-6 relative overflow-hidden group-hover:bg-slate-900 transition-colors">
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent z-0 opacity-60"></div>
                                {book.cover_image ? (
                                    <img src={book.cover_image} alt={book.title} className="h-full object-contain rounded-md shadow-lg shadow-black/50 group-hover:scale-[1.05] group-hover:-translate-y-1 transition-all duration-300 z-10" />
                                ) : (
                                    <div className="w-32 h-44 bg-slate-800 rounded-md shadow-lg shadow-black/50 flex flex-col items-center justify-center z-10 border border-slate-700">
                                         <Book className="w-12 h-12 text-slate-600 mb-2" />
                                         <span className="text-xs text-slate-500 uppercase font-semibold">No Cover</span>
                                    </div>
                                )}
                            </div>
                            
                            <div className="p-5 flex-1 flex flex-col justify-between items-start text-left bg-slate-900 border-t border-slate-800 z-20">
                                <div className="w-full">
                                    <span className="text-[10px] font-bold tracking-wider text-blue-400 uppercase mb-1.5 inline-block">
                                        {book.category_name}
                                    </span>
                                    <h3 className="font-bold text-slate-100 leading-tight mb-1 cursor-default" title={book.title}>
                                        {book.title}
                                    </h3>
                                    <p className="text-xs font-semibold text-slate-500 mb-4 truncate">
                                        by <span className="text-slate-400">{book.author}</span>
                                    </p>
                                    
                                    {book.is_for_sale && (
                                        <div className="mb-4 flex items-baseline justify-between border-b border-slate-800/80 pb-3">
                                            <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Sale Price</span>
                                            <span className="text-lg font-black text-emerald-400">NPR {book.sale_price}</span>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="mt-2 w-full space-y-2">
                                    <button
                                        onClick={() => handleRequestBook(book.id)}
                                        disabled={book.available_copies === 0}
                                        className={`w-full py-2.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
                                            book.available_copies > 0 
                                                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20' 
                                                : 'bg-slate-800 text-slate-500 cursor-not-allowed select-none'
                                        }`}
                                    >
                                        <Hand className="w-4 h-4" />
                                        {book.available_copies > 0 ? 'Borrow Request' : 'No Copies'}
                                    </button>

                                    {book.is_for_sale && (
                                        <button
                                            onClick={() => handlePurchaseBook(book.id)}
                                            disabled={book.sale_stock === 0}
                                            className={`w-full py-2.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
                                                book.sale_stock > 0 
                                                    ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' 
                                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed select-none border border-transparent'
                                            }`}
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                            {book.sale_stock > 0 ? 'Buy Own Copy' : 'Out of Stock'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-slate-900 rounded-3xl p-16 text-center border border-slate-800 shadow-2xl shadow-black/20">
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <AlertCircle className="w-10 h-10 text-slate-500" />
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-200">No books found</h3>
                    <p className="text-slate-400 mt-2 max-w-md mx-auto">We couldn't find any books matching your criteria. Try adjusting your filters or search terms.</p>
                </div>
            )}
        </div>
    );
};

export default StudentCatalog;
