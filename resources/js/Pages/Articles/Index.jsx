import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Clock, Search } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';
import EmptyState from '@/Components/ui/EmptyState';
import { getArticleImage } from '@/Utils/media';

export default function ArticlesIndex({ articles = [] }) {
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [activeCategory, setActiveCategory] = useState('الكل');
    const [search, setSearch] = useState('');

    const handleBack = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            router.visit(route('home'));
        }
    };

    const categories = ['الكل', ...new Set(articles.map((a) => a.category))];
    const filtered = articles.filter((a) => {
        const matchCat = activeCategory === 'الكل' || a.category === activeCategory;
        const matchSearch =
            !search.trim() ||
            a.title.toLowerCase().includes(search.toLowerCase()) ||
            a.summary.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
    });

    return (
        <SakinaLayout>
            <Head title="المقالات التوعوية - منصة سكينة" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex justify-start mb-4">
                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-cream-200 text-xs font-bold text-sakina-800 hover:bg-sakina-50 transition"
                    >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>رجوع للواجهة السابقة</span>
                    </button>
                </div>
                <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-200 text-xs font-bold">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>محتوى إرشادي موثق</span>
                    </span>
                    <h1 className="text-3xl font-extrabold text-sakina-900">
                        مكتبة المقالات التوعوية
                    </h1>
                    <p className="text-gray-600 text-sm sm:text-base">
                        مقالات علمية موثقة لتثقيف نفسك بمهنية وتغطية احتياجاتك في الصحة النفسية والقلق والتوتر
                    </p>
                </div>

                {/* Search Input */}
                <div className="max-w-md mx-auto mb-6 relative">
                    <Search className="w-4 h-4 text-sakina-600 absolute right-4 top-3.5" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ابحث عن مقال..."
                        className="w-full rounded-full border-cream-300 bg-white focus:border-sakina-500 focus:ring-sakina-500 text-sm py-3 pr-11 pl-5 shadow-soft"
                    />
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition ${
                                activeCategory === cat
                                    ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-cream-200 hover:bg-sakina-50 hover:text-sakina-800'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {filtered.length === 0 ? (
                    <EmptyState
                        icon={BookOpen}
                        title="لا توجد مقالات مطابقة لبحثك"
                        description="جرب البحث بكلمة أخرى أو اختر التصنيف الشامل لاستعراض جميع المقالات التوعوية."
                        actionLabel="عرض كل المقالات"
                        onAction={() => {
                            setActiveCategory('الكل');
                            setSearch('');
                        }}
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((article, idx) => {
                            const img = getArticleImage(article.category, idx, article.cover_image);
                            return (
                                <motion.div
                                    key={article.id}
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.04 }}
                                    whileHover={{ y: -4 }}
                                    onClick={() => setSelectedArticle({ ...article, img })}
                                    className="cursor-pointer bg-white rounded-3xl p-5 border border-cream-200 shadow-soft hover:border-sakina-300 transition flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between text-xs mb-3">
                                            <span className="px-3 py-1 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-100 font-bold">
                                                {article.category}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-gray-400">
                                                <Clock className="w-3.5 h-3.5" /> {article.reading_time} دقائق
                                            </span>
                                        </div>
                                        <img
                                            src={img}
                                            alt={article.title}
                                            className="w-full h-44 object-cover rounded-2xl mb-3.5 border border-cream-200"
                                        />
                                        <h2 className="text-lg font-bold text-sakina-900 mb-2">
                                            {article.title}
                                        </h2>
                                        <p className="text-sm text-gray-600 leading-relaxed">
                                            {article.summary}
                                        </p>
                                    </div>
                                    <div className="mt-5 pt-3 border-t border-cream-100 flex items-center justify-between text-xs">
                                        <span className="text-gray-500 font-medium">{article.author?.name}</span>
                                        <span className="font-bold text-sakina-700">قراءة المقال ←</span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            <ResponsiveModal
                open={Boolean(selectedArticle)}
                onClose={() => setSelectedArticle(null)}
                badge={
                    selectedArticle && (
                        <span className="px-3 py-1 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-200 text-xs font-bold">
                            {selectedArticle.category}
                        </span>
                    )
                }
                title={selectedArticle?.title}
                subtitle={
                    selectedArticle &&
                    `بقلم: ${selectedArticle.author?.name} • ${selectedArticle.reading_time} دقائق`
                }
            >
                {selectedArticle && (
                    <div className="space-y-4">
                        {selectedArticle.img && (
                            <img
                                src={selectedArticle.img}
                                alt={selectedArticle.title}
                                className="w-full h-52 object-cover rounded-2xl border border-cream-200"
                            />
                        )}
                        <div className="text-gray-700 leading-loose whitespace-pre-line border-t border-cream-200 pt-4 text-sm sm:text-base">
                            {selectedArticle.content}
                        </div>
                    </div>
                )}
            </ResponsiveModal>
        </SakinaLayout>
    );
}
