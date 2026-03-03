
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Link as LinkIcon, 
  Plus, 
  Search, 
  ExternalLink, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
  MessageSquare,
  CheckCircle2,
  Clock,
  Tag,
  Flag,
  CornerUpRight,
  Send,
  User as UserIcon
} from 'lucide-react';
import { Note, NoteComment } from '../types';

const Resources: React.FC = () => {
  const { 
    links, addLink, updateLink, deleteLink,
    notes, addNote, updateNote, deleteNote, addNoteComment,
    user 
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<'links' | 'notes'>('links');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Links State
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<any>(null);
  const [linkFormData, setLinkFormData] = useState({
    url: '',
    category: 'Normal' as 'Urgent' | 'Normal',
    notes: '',
    tags: [] as string[]
  });
  const [linkTagInput, setLinkTagInput] = useState('');
  const [linksCurrentPage, setLinksCurrentPage] = useState(1);
  const [linksItemsPerPage, setLinksItemsPerPage] = useState(20);

  // Notes State
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteFormData, setNoteFormData] = useState({
    title: '',
    content: '',
    priority: 'Medium' as Note['priority'],
    tags: [] as string[],
    deadline: ''
  });
  const [noteTagInput, setNoteTagInput] = useState('');
  const [notesCurrentPage, setNotesCurrentPage] = useState(1);
  const [notesItemsPerPage, setNotesItemsPerPage] = useState(20);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [replyTo, setReplyTo] = useState<NoteComment | null>(null);
  const [deadlineFilter, setDeadlineFilter] = useState<'all' | 'upcoming'>('all');

  const selectedNote = useMemo(() => notes.find(n => n.id === selectedNoteId), [notes, selectedNoteId]);

  // Filtered Links
  const filteredLinks = useMemo(() => {
    return links.filter(l => 
      l.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.tags || []).some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [links, searchTerm]);

  // Filtered Notes
  const filteredNotes = useMemo(() => {
    let result = notes.filter(n => 
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (n.tags || []).some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (deadlineFilter === 'upcoming') {
      const now = new Date();
      result = result.filter(n => n.deadline && new Date(n.deadline) >= now);
    }

    // Sort by priority: High -> Medium -> Low
    const priorityOrder = { 'High': 0, 'Medium': 1, 'Low': 2 };
    return result.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }, [notes, searchTerm, deadlineFilter]);

  // Pagination
  const linksTotalPages = linksItemsPerPage === -1 ? 1 : Math.ceil(filteredLinks.length / linksItemsPerPage);
  const paginatedLinks = linksItemsPerPage === -1 ? filteredLinks : filteredLinks.slice((linksCurrentPage - 1) * linksItemsPerPage, linksCurrentPage * linksItemsPerPage);

  const notesTotalPages = notesItemsPerPage === -1 ? 1 : Math.ceil(filteredNotes.length / notesItemsPerPage);
  const paginatedNotes = notesItemsPerPage === -1 ? filteredNotes : filteredNotes.slice((notesCurrentPage - 1) * notesItemsPerPage, notesCurrentPage * notesItemsPerPage);

  // Link Handlers
  const handleOpenLinkModal = (link?: any) => {
    if (link) {
      setEditingLink(link);
      setLinkFormData({
        url: link.url,
        category: link.category,
        notes: link.notes,
        tags: link.tags || []
      });
    } else {
      setEditingLink(null);
      setLinkFormData({ url: '', category: 'Normal', notes: '', tags: [] });
    }
    setLinkTagInput('');
    setIsLinkModalOpen(true);
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLink) {
      await updateLink({ ...editingLink, ...linkFormData });
    } else {
      await addLink(linkFormData);
    }
    setIsLinkModalOpen(false);
  };

  // Note Handlers
  const handleOpenNoteModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setNoteFormData({
        title: note.title,
        content: note.content,
        priority: note.priority,
        tags: note.tags || [],
        deadline: note.deadline || ''
      });
    } else {
      setEditingNote(null);
      setNoteFormData({ title: '', content: '', priority: 'Medium', tags: [], deadline: '' });
    }
    setNoteTagInput('');
    setIsNoteModalOpen(true);
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNote) {
      await updateNote({ ...editingNote, ...noteFormData });
    } else {
      await addNote(noteFormData);
    }
    setIsNoteModalOpen(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !selectedNote) return;

    await addNoteComment({
      noteId: selectedNote.id,
      content: commentInput,
      replyToId: replyTo?.id
    });

    setCommentInput('');
    setReplyTo(null);
  };

  const getPriorityColor = (p: Note['priority']) => {
    switch (p) {
      case 'High': return 'bg-red-50 text-red-600 border-red-100';
      case 'Medium': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'Low': return 'bg-green-50 text-green-600 border-green-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="p-8 bg-slate-50 min-h-full font-inter">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Resources</h1>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Internal Knowledge & Reference Hub</p>
          </div>
          
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('links')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'links' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Resource Links
            </button>
            <button 
              onClick={() => setActiveTab('notes')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'notes' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Notes
            </button>
          </div>
        </div>

        {/* Search & Global Filters */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-6 flex-1 min-w-[300px]">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input 
                type="text"
                placeholder={`Search ${activeTab === 'links' ? 'links' : 'notes'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium text-sm"
              />
            </div>
            
            {activeTab === 'notes' && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filter:</span>
                <select 
                  value={deadlineFilter}
                  onChange={(e) => setDeadlineFilter(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/10"
                >
                  <option value="all">All Notes</option>
                  <option value="upcoming">Upcoming Deadline</option>
                </select>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Show:</span>
              <select 
                value={activeTab === 'links' ? linksItemsPerPage : notesItemsPerPage}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (activeTab === 'links') {
                    setLinksItemsPerPage(val);
                    setLinksCurrentPage(1);
                  } else {
                    setNotesItemsPerPage(val);
                    setNotesCurrentPage(1);
                  }
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/10"
              >
                <option value={20}>20 Records</option>
                <option value={50}>50 Records</option>
                <option value={-1}>All Show</option>
              </select>
            </div>
            
            <button 
              onClick={() => activeTab === 'links' ? handleOpenLinkModal() : handleOpenNoteModal()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add {activeTab === 'links' ? 'Link' : 'Note'}
            </button>
          </div>
        </div>

        {/* Content Area */}
        {activeTab === 'links' ? (
          <div className="space-y-12">
            {['Urgent', 'Normal'].map(cat => {
              const catLinks = paginatedLinks.filter(l => l.category === cat);
              if (catLinks.length === 0) return null;
              
              return (
                <div key={cat} className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-1 h-6 rounded-full ${cat === 'Urgent' ? 'bg-red-500' : 'bg-blue-500'}`} />
                    <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">{cat} Resources</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {catLinks.map((link) => (
                      <div key={link.id} className="bg-white rounded-[32px] border border-slate-200 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col">
                        <div className="p-6 flex-1">
                          <div className="flex justify-between items-start mb-4">
                            <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                              link.category === 'Urgent' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                            }`}>
                              {link.category}
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleOpenLinkModal(link)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => deleteLink(link.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <LinkIcon className="w-4 h-4 text-slate-400" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Resource Entry</span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4 line-clamp-3">
                            {link.notes || 'No additional information provided.'}
                          </p>
                          {link.tags && link.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {link.tags.map(tag => (
                                <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-bold uppercase tracking-wider">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(link.timestamp).toLocaleDateString()}</span>
                          <a 
                            href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors"
                          >
                            Visit Link
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            
            {/* Link Pagination */}
            {linksTotalPages > 1 && (
              <div className="flex items-center justify-between bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Showing <span className="text-slate-900">{(linksCurrentPage - 1) * linksItemsPerPage + 1}</span> to <span className="text-slate-900">{Math.min(linksCurrentPage * linksItemsPerPage, filteredLinks.length)}</span> of <span className="text-slate-900">{filteredLinks.length}</span> links
                </p>
                <div className="flex items-center gap-2">
                  <button 
                    disabled={linksCurrentPage === 1}
                    onClick={() => setLinksCurrentPage(prev => prev - 1)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-1">
                    {[...Array(linksTotalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setLinksCurrentPage(i + 1)}
                        className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${
                          linksCurrentPage === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button 
                    disabled={linksCurrentPage === linksTotalPages}
                    onClick={() => setLinksCurrentPage(prev => prev + 1)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {(['High', 'Medium', 'Low'] as const).map(priority => {
              const priorityNotes = paginatedNotes.filter(n => n.priority === priority);
              if (priorityNotes.length === 0) return null;
              
              return (
                <div key={priority} className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-1.5 h-8 rounded-full ${
                      priority === 'High' ? 'bg-red-500' : 
                      priority === 'Medium' ? 'bg-orange-500' : 
                      'bg-blue-500'
                    }`} />
                    <div>
                      <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none">{priority} Level Notes</h2>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Priority {priority} Information</p>
                    </div>
                    <div className="flex-1 h-px bg-slate-200 ml-2" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {priorityNotes.map((note) => (
                      <div key={note.id} className="bg-white rounded-[32px] border border-slate-200 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col">
                        <div className="p-6 flex-1">
                          <div className="flex justify-between items-start mb-4">
                            <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${getPriorityColor(note.priority)}`}>
                              {note.priority} Priority
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleOpenNoteModal(note)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => deleteNote(note.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-2 line-clamp-1">{note.title}</h3>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4 line-clamp-3">
                            {note.content}
                          </p>
                          
                          <div className="flex flex-wrap gap-2 mb-4">
                            {note.tags.map(tag => (
                              <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-bold uppercase tracking-wider">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {note.deadline && (
                              <div className="flex items-center gap-1.5 text-[10px] font-bold text-orange-600 uppercase">
                                <Clock className="w-3 h-3" />
                                {new Date(note.deadline).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          
                          <button 
                            onClick={() => setSelectedNoteId(note.id)}
                            className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors"
                          >
                            Preview
                            <MessageSquare className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Note Pagination */}
            {notesTotalPages > 1 && (
              <div className="flex items-center justify-between bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Showing <span className="text-slate-900">{(notesCurrentPage - 1) * notesItemsPerPage + 1}</span> to <span className="text-slate-900">{Math.min(notesCurrentPage * notesItemsPerPage, filteredNotes.length)}</span> of <span className="text-slate-900">{filteredNotes.length}</span> notes
                </p>
                <div className="flex items-center gap-2">
                  <button 
                    disabled={notesCurrentPage === 1}
                    onClick={() => setNotesCurrentPage(prev => prev - 1)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-1">
                    {[...Array(notesTotalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setNotesCurrentPage(i + 1)}
                        className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${
                          notesCurrentPage === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button 
                    disabled={notesCurrentPage === notesTotalPages}
                    onClick={() => setNotesCurrentPage(prev => prev + 1)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Link Modal */}
        {isLinkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100">
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                  {editingLink ? 'Edit Link' : 'Add New Link'}
                </h2>
                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Resource Directory Entry</p>
              </div>
              
              <form onSubmit={handleLinkSubmit} className="p-10 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">URL Address</label>
                  <input 
                    type="text"
                    required
                    value={linkFormData.url}
                    onChange={(e) => setLinkFormData({ ...linkFormData, url: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm"
                    placeholder="e.g. https://example.com"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Category</label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Normal', 'Urgent'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setLinkFormData({ ...linkFormData, category: cat as any })}
                        className={`py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border-2 ${
                          linkFormData.category === cat 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-900/20' 
                            : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Information / Notes</label>
                  <textarea 
                    rows={3}
                    value={linkFormData.notes}
                    onChange={(e) => setLinkFormData({ ...linkFormData, notes: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm resize-none"
                    placeholder="What is this link for?"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tags (Press Enter to add)</label>
                  <div className="space-y-3">
                    <input 
                      type="text"
                      value={linkTagInput}
                      onChange={(e) => setLinkTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && linkTagInput.trim()) {
                          e.preventDefault();
                          if (!linkFormData.tags.includes(linkTagInput.trim())) {
                            setLinkFormData({ ...linkFormData, tags: [...linkFormData.tags, linkTagInput.trim()] });
                          }
                          setLinkTagInput('');
                        }
                      }}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm"
                      placeholder="Type tag and press Enter..."
                    />
                    <div className="flex flex-wrap gap-2">
                      {linkFormData.tags.map(tag => (
                        <span key={tag} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100">
                          {tag}
                          <button type="button" onClick={() => setLinkFormData({ ...linkFormData, tags: linkFormData.tags.filter(t => t !== tag) })} className="hover:text-red-600">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsLinkModalOpen(false)} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95">
                    {editingLink ? 'Update Link' : 'Save Link'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Note Modal */}
        {isNoteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100">
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                  {editingNote ? 'Edit Note' : 'Add New Note'}
                </h2>
                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Internal Knowledge Base Entry</p>
              </div>
              
              <form onSubmit={handleNoteSubmit} className="p-10 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Note Title</label>
                  <input 
                    type="text"
                    required
                    value={noteFormData.title}
                    onChange={(e) => setNoteFormData({ ...noteFormData, title: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm"
                    placeholder="e.g. Server Maintenance Schedule"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Priority Level</label>
                  <div className="grid grid-cols-3 gap-4">
                    {['Low', 'Medium', 'High'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNoteFormData({ ...noteFormData, priority: p as any })}
                        className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${
                          noteFormData.priority === p 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-900/20' 
                            : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Content</label>
                  <textarea 
                    rows={5}
                    required
                    value={noteFormData.content}
                    onChange={(e) => setNoteFormData({ ...noteFormData, content: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm resize-none"
                    placeholder="Write your note here..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Deadline (Optional)</label>
                    <input 
                      type="date"
                      value={noteFormData.deadline}
                      onChange={(e) => setNoteFormData({ ...noteFormData, deadline: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tags (Enter to add)</label>
                    <input 
                      type="text"
                      value={noteTagInput}
                      onChange={(e) => setNoteTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && noteTagInput.trim()) {
                          e.preventDefault();
                          if (!noteFormData.tags.includes(noteTagInput.trim())) {
                            setNoteFormData({ ...noteFormData, tags: [...noteFormData.tags, noteTagInput.trim()] });
                          }
                          setNoteTagInput('');
                        }
                      }}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-sm"
                      placeholder="e.g. tech, urgent"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {noteFormData.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100">
                      {tag}
                      <button type="button" onClick={() => setNoteFormData({ ...noteFormData, tags: noteFormData.tags.filter(t => t !== tag) })} className="hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsNoteModalOpen(false)} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95">
                    {editingNote ? 'Update Note' : 'Save Note'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Note Preview / Comment Modal (WhatsApp Style) */}
        {selectedNote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-[40px] w-full max-w-4xl h-[85vh] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
              {/* Modal Header */}
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl border ${getPriorityColor(selectedNote.priority)}`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight leading-none">{selectedNote.title}</h2>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Created by {selectedNote.createdByName}</span>
                      <span className="w-1 h-1 bg-slate-300 rounded-full" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(selectedNote.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedNoteId(null)} className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-hidden flex">
                {/* Note Content (Left) */}
                <div className="w-1/2 p-10 overflow-y-auto border-r border-slate-100 bg-white">
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <FileText className="w-4 h-4" />
                        Note Content
                      </div>
                      <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap font-medium bg-slate-50 p-6 rounded-3xl border border-slate-100">
                        {selectedNote.content}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</div>
                        <div className={`flex items-center gap-2 px-4 py-3 rounded-2xl border font-black text-[10px] uppercase tracking-widest ${selectedNote.status === 'Completed' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                          {selectedNote.status === 'Completed' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                          {selectedNote.status}
                        </div>
                      </div>
                      {selectedNote.deadline && (
                        <div className="space-y-2">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deadline</div>
                          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 font-black text-[10px] uppercase tracking-widest text-slate-600">
                            <Clock className="w-4 h-4" />
                            {new Date(selectedNote.deadline).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-200">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Note Information</div>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Created By</span>
                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{selectedNote.createdByName}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Timestamp</span>
                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{new Date(selectedNote.timestamp).toLocaleString()}</span>
                          </div>
                          {selectedNote.deadline && (
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Deadline</span>
                              <span className="text-[10px] font-black text-orange-600 uppercase tracking-tight">{new Date(selectedNote.deadline).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comments (Right - WhatsApp Style) */}
                <div className="w-1/2 flex flex-col bg-[#e5ddd5] relative">
                  <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://w0.peakpx.com/wallpaper/818/148/wallpaper-mobile-background-whatsapp-dark-mode-whatsapp-background-dark-mode.jpg")', backgroundSize: 'cover' }} />
                  
                  {/* Comments List */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 relative z-10">
                    {/* Mock/Real comments would go here */}
                    <div className="flex flex-col items-center mb-6">
                      <div className="px-4 py-1.5 bg-white/80 backdrop-blur-sm rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest shadow-sm">
                        Today
                      </div>
                    </div>

                    {/* Example Comment */}
                    <div className="flex flex-col gap-4">
                      {(selectedNote.comments || []).map((comment) => {
                        const isMe = comment.userId === user?.email;
                        const replyToComment = comment.replyToId ? selectedNote.comments.find(c => c.id === comment.replyToId) : null;
                        
                        return (
                          <div key={comment.id} className={`max-w-[85%] ${isMe ? 'self-end' : 'self-start'}`}>
                            <div className={`${isMe ? 'bg-[#dcf8c6]' : 'bg-white'} p-3 rounded-2xl ${isMe ? 'rounded-tr-none' : 'rounded-tl-none'} shadow-sm relative group`}>
                              {!isMe && <div className="text-[10px] font-black text-blue-600 mb-1">{comment.userName}</div>}
                              
                              {replyToComment && (
                                <div className="mb-2 p-2 bg-black/5 border-l-4 border-blue-500 rounded-lg">
                                  <div className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{replyToComment.userName}</div>
                                  <div className="text-[10px] text-slate-500 line-clamp-1">{replyToComment.content}</div>
                                </div>
                              )}
                              
                              <div className="text-sm text-slate-700 font-medium">{comment.content}</div>
                              <div className="text-[9px] text-slate-400 text-right mt-1 font-bold">
                                {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              
                              <button 
                                onClick={() => setReplyTo(comment)}
                                className={`absolute ${isMe ? '-left-8' : '-right-8'} top-0 p-2 text-slate-400 opacity-0 group-hover:opacity-100 transition-all hover:text-blue-600`}
                              >
                                <CornerUpRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      
                      {(selectedNote.comments || []).length === 0 && (
                        <div className="flex flex-col items-center py-10 opacity-40">
                          <MessageSquare className="w-12 h-12 text-slate-400 mb-2" />
                          <p className="text-xs font-black text-slate-500 uppercase tracking-widest">No messages yet</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Comment Input */}
                  <div className="p-4 bg-[#f0f2f5] relative z-10 border-t border-slate-200">
                    {replyTo && (
                      <div className="mb-3 p-3 bg-white/50 border-l-4 border-blue-500 rounded-lg flex justify-between items-start animate-in slide-in-from-bottom-2">
                        <div>
                          <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Replying to {replyTo.userName}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">{replyTo.content}</div>
                        </div>
                        <button onClick={() => setReplyTo(null)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <form onSubmit={handleAddComment} className="flex items-center gap-3">
                      <div className="flex-1 relative">
                        <input 
                          type="text"
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder="Type a message..."
                          className="w-full pl-4 pr-4 py-3 bg-white border-none rounded-2xl focus:outline-none shadow-sm text-sm font-medium"
                        />
                      </div>
                      <button 
                        type="submit"
                        className="p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all active:scale-90"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
