import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { Faq } from '../../types';
import styles from './FaqManager.module.css';

const FaqManager: React.FC = () => {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [form, setForm] = useState({ question: '', answer: '', keywords: '', category: 'general' });

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    try {
      const data = await api.getFaqs();
      setFaqs(Array.isArray(data) ? data : (data as any)?.data || []);
    } catch { setFaqs([]); }
    finally { setLoading(false); }
  };

  const categories = ['all', ...new Set(faqs.map(f => f.category))];

  const filtered = faqs.filter(f => {
    const matchSearch = f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || f.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const openCreate = () => {
    setEditingFaq(null);
    setForm({ question: '', answer: '', keywords: '', category: 'general' });
    setShowModal(true);
  };

  const openEdit = (faq: Faq) => {
    setEditingFaq(faq);
    setForm({
      question: faq.question,
      answer: faq.answer,
      keywords: faq.keywords.join(', '),
      category: faq.category,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const payload = {
      question: form.question,
      answer: form.answer,
      keywords: form.keywords.split(',').map(k => k.trim()).filter(Boolean),
      category: form.category,
    };
    try {
      if (editingFaq) {
        await api.updateFaq(editingFaq.id, payload);
      } else {
        await api.createFaq(payload);
      }
      setShowModal(false);
      fetchFaqs();
    } catch (err) { console.error('Save failed:', err); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await api.deleteFaq(id);
      fetchFaqs();
    } catch (err) { console.error('Delete failed:', err); }
  };

  if (loading) return <div className={styles.loading}>Loading FAQs...</div>;

  return (
    <div className={styles.manager}>
      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search FAQs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className={styles.addBtn} onClick={openCreate}>+ Add FAQ</button>
      </div>

      <div className={styles.filters}>
        {categories.map(cat => (
          <button
            key={cat}
            className={`${styles.filterPill} ${categoryFilter === cat ? styles.filterActive : ''}`}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Question</span>
          <span>Category</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        {filtered.map(faq => (
          <div key={faq.id} className={styles.tableRow}>
            <span className={styles.question}>{faq.question}</span>
            <span className={styles.category}>{faq.category}</span>
            <span className={`${styles.status} ${faq.active ? styles.active : styles.inactive}`}>
              {faq.active ? 'Active' : 'Inactive'}
            </span>
            <span className={styles.actions}>
              <button className={styles.editBtn} onClick={() => openEdit(faq)}>Edit</button>
              <button className={styles.deleteBtn} onClick={() => handleDelete(faq.id)}>Delete</button>
            </span>
          </div>
        ))}
        {filtered.length === 0 && <div className={styles.empty}>No FAQs found</div>}
      </div>

      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>{editingFaq ? 'Edit FAQ' : 'Create FAQ'}</h3>
            <div className={styles.formGroup}>
              <label>Question</label>
              <input value={form.question} onChange={e => setForm({...form, question: e.target.value})} placeholder="Enter the question..." />
            </div>
            <div className={styles.formGroup}>
              <label>Answer (Markdown)</label>
              <textarea value={form.answer} onChange={e => setForm({...form, answer: e.target.value})} rows={5} placeholder="Enter the answer..." />
            </div>
            <div className={styles.formGroup}>
              <label>Keywords (comma-separated)</label>
              <input value={form.keywords} onChange={e => setForm({...form, keywords: e.target.value})} placeholder="keyword1, keyword2, ..." />
            </div>
            <div className={styles.formGroup}>
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                <option value="general">General</option>
                <option value="billing">Billing</option>
                <option value="technical">Technical</option>
                <option value="account">Account</option>
              </select>
            </div>
            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
              <button className={styles.saveBtn} onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaqManager;
