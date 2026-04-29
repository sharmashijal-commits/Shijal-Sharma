/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  MessageSquare, 
  ArrowBigUp, 
  Users, 
  User, 
  Home, 
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  ChevronRight,
  LogOut,
  X,
  Check,
  PlayCircle,
  Trophy,
  Rocket,
  Gamepad2,
  Award,
  Video,
  Sparkles,
  Zap,
  Timer,
  BarChart3,
  Terminal,
  Code,
  Library,
  BookOpen
} from 'lucide-react';
import { Post, UserProfile, Category, Comment, Reel, Startup, Quiz, Competition, StudySession, StudyReport, StudyGroup, GroupMessage, GroupResource, SortOption, Task, LearningPath, PathModule } from './types';
import { generateSolution, checkContentModeration, getKimiStudyReport } from './services/geminiService';
import { cn, STORAGE_KEY, getStoredData, setStoredData } from './lib/utils';
import ReactMarkdown from 'react-markdown';

// --- Constants & Mock Data ---

const MOCK_REELS: Reel[] = [
  {
    id: 'reel_1',
    authorId: 'u2',
    authorName: 'Sarah J.',
    title: 'How to build a SaaS in 60s',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80',
    category: 'skill',
    likes: 120,
    views: 1200,
    createdAt: Date.now() - 100000
  },
  {
    id: 'reel_2',
    authorId: 'u3',
    authorName: 'Mike Tech',
    title: 'Quantum Computing Explained',
    thumbnailUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&q=80',
    category: 'explanation',
    likes: 85,
    views: 900,
    createdAt: Date.now() - 500000
  }
];

const MOCK_QUIZZES: Quiz[] = [
  {
    id: 'quiz_1',
    title: 'World Capitals Master',
    category: 'gk',
    questions: [
      { question: 'Capital of France?', options: ['Paris', 'Lyon', 'Marseille'], correctIndex: 0 }
    ]
  },
  {
    id: 'quiz_2',
    title: 'Psychology 101',
    category: 'psychology',
    questions: [
      { question: 'Who is the father of psychoanalysis?', options: ['Jung', 'Freud', 'Skinner'], correctIndex: 1 }
    ]
  }
];

const MOCK_STARTUPS: Startup[] = [
  {
    id: 'startup_1',
    name: 'EcoTrack',
    tagline: 'Track your carbon footprint daily.',
    description: 'A mobile app that uses AI to analyze your shopping receipts and estimate CO2 impact.',
    founderId: 'u4',
    founderName: 'Emma Green',
    upvotes: 45,
    stage: 'mvp',
    createdAt: Date.now() - 1000000
  }
];

const MOCK_COMPETITIONS: Competition[] = [
  {
    id: 'comp_1',
    title: 'The Great AI Debate',
    topic: 'Will AI eventually replace all human creativity?',
    prize: '$500 + Certificate',
    participants: ['u1', 'u2'],
    status: 'ongoing'
  }
];

const MOCK_PATHS: LearningPath[] = [
  {
    id: 'path_1',
    title: 'Master React & Vite',
    description: 'A complete guide to modern frontend development with React and Vite.',
    subject: 'Technology',
    modules: [
      { id: 'path_mod_1', title: 'Why Vite?', type: 'reel', contentId: 'reel_1' },
      { id: 'path_mod_2', title: 'State Management Quiz', type: 'quiz', contentId: 'quiz_1' },
      { id: 'path_mod_3', title: 'Project: Build a CRM', type: 'post', contentId: 'p1' }
    ],
    rewardPoints: 500,
    badge: '⚛️ React Wizard',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 'path_2',
    title: 'Personal Finance 101',
    description: 'Learn how to manage your money, invest, and save for the future.',
    subject: 'Finance',
    modules: [
      { id: 'path_mod_4', title: 'The Power of Index Funds', type: 'reel', contentId: 'reel_2' },
      { id: 'path_mod_5', title: 'Budgeting Basics Quiz', type: 'quiz', contentId: 'quiz_2' }
    ],
    rewardPoints: 300,
    badge: '💰 Money Master',
    thumbnail: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 'path_3',
    title: 'Pitching Like a Pro',
    description: 'Master the art of the startup pitch and win over any investor.',
    subject: 'Career',
    modules: [
      { id: 'path_mod_6', title: 'The Perfect Slide Deck', type: 'post', contentId: 'p2' },
      { id: 'path_mod_7', title: 'Mock Pitch Quiz', type: 'quiz', contentId: 'quiz_1' }
    ],
    rewardPoints: 400,
    badge: '🎤 Pitch Perfect',
    thumbnail: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=60'
  }
];

// --- Components ---

const LearningPathCard = ({ path, isCompleted, onOpen, isStudent, completedModuleCount }: { path: LearningPath, isCompleted: boolean, onOpen: () => void, isStudent: boolean, completedModuleCount: number }) => {
  const percentage = Math.round((completedModuleCount / path.modules.length) * 100);
  
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={cn(
        "rounded-[2rem] overflow-hidden shadow-sm border transition-all cursor-pointer group",
        isStudent ? "bg-white border-gray-100 hover:shadow-xl hover:shadow-brand-primary/5" : "bg-neutral-800 border-white/5 hover:bg-neutral-700"
      )}
      onClick={onOpen}
    >
      <div className="h-32 relative">
        <img src={path.thumbnail} alt={path.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/80 to-transparent",
          !isStudent && "from-neutral-900/90"
        )} />
        <div className="absolute bottom-3 left-4">
          <span className={cn(
            "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
            isStudent ? "bg-brand-accent text-brand-primary" : "bg-emerald-500 text-black"
          )}>
            {path.subject}
          </span>
        </div>
        {isCompleted && (
          <div className="absolute top-3 right-3 bg-emerald-500 text-white p-1 rounded-full border-2 border-white shadow-lg">
            <CheckCircle2 size={12} />
          </div>
        )}
      </div>
      <div className="p-5">
        <h3 className={cn("font-bold text-sm mb-1 line-clamp-1", !isStudent && "text-white")}>{path.title}</h3>
        <p className="text-[10px] text-gray-500 line-clamp-2 mb-4 leading-relaxed opacity-70">{path.description}</p>
        
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Progress</span>
            <span className={cn("text-[9px] font-black", isStudent ? "text-brand-primary" : "text-emerald-400")}>{percentage}%</span>
          </div>
          <div className={cn("h-1.5 rounded-full overflow-hidden", isStudent ? "bg-gray-100" : "bg-white/10")}>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              className={cn("h-full", isStudent ? "bg-brand-primary" : "bg-emerald-400")}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400">
            <BookOpen size={12} />
            <span>{path.modules.length} modules</span>
          </div>
          <span className={cn(
            "text-[10px] font-black",
            isStudent ? "text-brand-primary" : "text-emerald-400"
          )}>+{path.rewardPoints} XP</span>
        </div>
      </div>
    </motion.div>
  );
};

const LearningPathModal = ({ path, isOpen, onClose, completedModules, onCompleteModule, user }: { path: LearningPath | null, isOpen: boolean, onClose: () => void, completedModules: string[], onCompleteModule: (moduleId: string) => void, user: UserProfile }) => {
  if (!path) return null;
  const isPathCompleted = path.modules.every(m => completedModules.includes(m.id));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className={cn(
              "rounded-[2.5rem] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl",
              user.isStudent ? "bg-white" : "bg-neutral-900 text-white"
            )}
          >
            <div className="h-48 relative shrink-0">
              <img src={path.thumbnail} alt={path.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-black/50" />
              <button 
                onClick={onClose} 
                className="absolute top-6 right-6 p-2 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/40 transition-all border border-white/20"
              >
                <X size={24} />
              </button>
              <div className="absolute bottom-6 left-8 right-8">
                <h2 className="text-3xl font-black text-white italic mb-2 tracking-tight">{path.title}</h2>
                <div className="flex items-center gap-4">
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                    user.isStudent ? "bg-brand-accent text-brand-primary" : "bg-emerald-500 text-black"
                  )}>{path.subject}</span>
                  <div className="h-1.5 flex-1 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full transition-all duration-700 ease-out", user.isStudent ? "bg-brand-accent" : "bg-emerald-400")}
                      style={{ width: `${(completedModules.length / path.modules.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-white text-[10px] font-bold opacity-80 whitespace-nowrap">{completedModules.length}/{path.modules.length} modules</span>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-4 no-scrollbar">
              {path.modules.map((mod, idx) => {
                const isDone = completedModules.includes(mod.id);
                return (
                  <div 
                    key={mod.id}
                    className={cn(
                      "flex items-center justify-between p-5 rounded-3xl border transition-all",
                      isDone 
                        ? (user.isStudent ? "bg-emerald-50 border-emerald-100" : "bg-emerald-500/10 border-emerald-500/20") 
                        : (user.isStudent ? "bg-gray-50 border-gray-100" : "bg-white/5 border-white/5")
                    )}
                  >
                    <div className="flex items-center gap-5">
                      <div className={cn(
                        "w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm transition-transform group-hover:scale-110",
                        isDone 
                          ? "bg-emerald-500 text-white" 
                          : (user.isStudent ? "bg-gray-200 text-gray-400" : "bg-white/10 text-white/30")
                      )}>
                        {idx + 1}
                      </div>
                      <div>
                        <p className={cn("text-base font-bold", isDone && "line-through opacity-50")}>{mod.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {mod.type === 'reel' && <Video size={10} className="text-brand-primary" />}
                          {mod.type === 'quiz' && <Trophy size={10} className="text-orange-400" />}
                          {mod.type === 'post' && <BookOpen size={10} className="text-blue-400" />}
                          <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">{mod.type}</p>
                        </div>
                      </div>
                    </div>
                    {!isDone ? (
                      <button 
                        onClick={() => onCompleteModule(mod.id)}
                        className={cn(
                          "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-md",
                          user.isStudent ? "bg-brand-primary text-white" : "bg-white text-black"
                        )}
                      >
                        Start
                      </button>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                        <Check size={16} />
                      </div>
                    )}
                  </div>
                );
              })}

              {isPathCompleted && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={cn(
                    "p-8 rounded-[2rem] text-center mt-8 relative overflow-hidden shadow-2xl",
                    user.isStudent ? "bg-brand-primary text-white" : "bg-emerald-500 text-black"
                  )}
                >
                  <Trophy className="mx-auto mb-4 animate-bounce" size={48} />
                  <h3 className="font-display text-2xl font-black italic mb-2">Path Complete!</h3>
                  <p className="text-sm opacity-80 mb-6 leading-relaxed max-w-xs mx-auto">You've mastered these skills. Badge <strong>{path.badge}</strong> unlocked.</p>
                  <div className={cn(
                    "inline-block px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl",
                    user.isStudent ? "bg-white text-brand-primary" : "bg-black text-white"
                  )}>
                    + {path.rewardPoints} XP Awarded
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const CategoryBadge = ({ category, className }: { category: Category, className?: string }) => {
  const colors: Record<Category, string> = {
    study: 'bg-blue-100 text-blue-700',
    career: 'bg-purple-100 text-purple-700',
    money: 'bg-green-100 text-green-700',
    ideas: 'bg-orange-100 text-orange-700',
    other: 'bg-gray-100 text-gray-700'
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider", colors[category], className)}>
      {category}
    </span>
  );
};

const Navbar = ({ activeTab, setActiveTab, user }: { activeTab: string, setActiveTab: (t: string) => void, user: UserProfile }) => (
  <nav className={cn(
    "fixed bottom-0 left-0 right-0 px-4 py-3 z-40 md:top-0 md:bottom-auto md:border-b",
    user.isStudent ? "glass border-gray-100" : "glass-dark border-white/10"
  )}>
    <div className="max-w-screen-xl mx-auto flex items-center justify-between">
      <div className="hidden md:flex items-center gap-2">
        <h1 className={cn(
          "font-display text-2xl font-black italic",
          user.isStudent ? "text-brand-primary" : "text-white"
        )}>SPM.</h1>
      </div>
      
      <div className="flex items-center justify-around flex-1 md:flex-initial md:gap-4 lg:gap-8">
        {[
          { id: 'feed', icon: Home, label: 'Feed' },
          { id: 'reels', icon: PlayCircle, label: 'Reels' },
          { id: 'groups', icon: Users, label: 'Groups' },
          { id: 'paths', icon: Library, label: 'Explore' },
          { id: 'playground', icon: Gamepad2, label: 'Play' },
          { id: 'startups', icon: Rocket, label: 'Startups' },
          { id: 'profile', icon: User, label: 'Profile' }
        ].map(item => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 relative group",
              activeTab === item.id 
                ? (user.isStudent ? "text-brand-primary bg-brand-accent/30 scale-105" : "text-emerald-400 bg-white/5 scale-105") 
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            <item.icon size={22} className={cn("transition-transform group-hover:-translate-y-0.5")} />
            <span className="text-[10px] font-bold uppercase md:hidden">{item.label}</span>
            {activeTab === item.id && (
              <motion.div 
                layoutId="nav-active"
                className={cn("absolute -bottom-1 w-1 h-1 rounded-full", user.isStudent ? "bg-brand-primary" : "bg-emerald-400")}
              />
            )}
          </button>
        ))}
      </div>

      <div className="hidden md:flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className={cn("text-[10px] font-black uppercase tracking-widest", user.isStudent ? "text-brand-primary" : "text-emerald-400")}>
            {user.level > 10 ? 'Elite' : 'Student'}
          </span>
          <span className="text-[10px] opacity-50">{user.points} XP</span>
        </div>
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center text-brand-primary font-black border-2 shadow-sm transition-transform hover:scale-110",
          user.isStudent ? "bg-brand-accent border-white" : "bg-white border-neutral-700"
        )}>
          {user.name.charAt(0)}
        </div>
      </div>
    </div>
  </nav>
);

const PostCard = ({ post, onVote, onOpen, isStudent }: { post: Post, onVote: () => void, onOpen: () => void, isStudent: boolean }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4 }}
    className={cn(
      "rounded-3xl p-6 shadow-sm border border-transparent transition-all cursor-pointer group",
      isStudent 
        ? "bg-white hover:border-brand-accent/50 hover:shadow-xl hover:shadow-brand-primary/5" 
        : "bg-neutral-800/50 hover:bg-neutral-800 border-white/5 hover:border-white/10"
    )}
    onClick={onOpen}
  >
    <div className="flex items-start justify-between mb-4">
      <CategoryBadge category={post.category} className={!isStudent ? "bg-white/5 text-gray-300" : ""} />
      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
    </div>
    
    <h3 className={cn(
      "font-display text-xl font-black mb-3 leading-tight group-hover:text-brand-primary transition-colors",
      !isStudent && "group-hover:text-emerald-400 font-sans tracking-tight"
    )}>{post.title}</h3>
    
    <p className={cn(
      "text-sm line-clamp-2 mb-6 leading-relaxed",
      isStudent ? "text-gray-600" : "text-gray-400 font-mono text-xs"
    )}>{post.description}</p>
    
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4 text-gray-400">
        <button 
          onClick={(e) => { e.stopPropagation(); onVote(); }}
          className={cn(
            "flex items-center gap-1.5 transition-all active:scale-95 px-3 py-1.5 rounded-full hover:bg-gray-100",
            !isStudent && "hover:bg-white/5"
          )}
        >
          <ArrowBigUp size={20} className={cn("transition-transform group-hover:scale-110", post.upvotes > 0 ? "fill-brand-primary text-brand-primary" : "")} />
          <span className="text-xs font-black">{post.upvotes}</span>
        </button>
        <div className="flex items-center gap-1.5 opacity-60">
          <MessageSquare size={18} />
          <span className="text-xs font-bold">{post.comments.length}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-brand-accent flex items-center justify-center text-[10px] font-black uppercase text-brand-primary">
          {post.authorName.charAt(0)}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">@{post.authorName.split(' ')[0]}</span>
      </div>
    </div>
  </motion.div>
);

const CreatePostModal = ({ isOpen, onClose, onSubmit, user }: { isOpen: boolean, onClose: () => void, onSubmit: (p: Partial<Post>) => void, user: UserProfile }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('study');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    
    setIsSubmitting(true);
    setError('');
    
    try {
      const isSafe = await checkContentModeration(`${title} ${description}`);
      if (!isSafe) {
        setError('Your post contains inappropriate content and cannot be published.');
        setIsSubmitting(false);
        return;
      }
      
      onSubmit({ title, description, category });
      setTitle('');
      setDescription('');
      onClose();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-3xl w-full max-w-lg p-6 overflow-hidden md:p-8"
            id="create-modal"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold">New Post</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Category</label>
                <div className="flex flex-wrap gap-2">
                  {(['study', 'career', 'money', 'ideas', 'other'] as Category[]).map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                        category === c ? "bg-brand-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Title</label>
                <input 
                  autoFocus
                  required
                  placeholder="What's your challenge or idea?"
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-primary outline-none"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Description</label>
                <textarea 
                  required
                  rows={4}
                  placeholder="Tell us more about it..."
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-primary outline-none resize-none"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-100 text-red-700 rounded-xl text-sm">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <button 
                disabled={isSubmitting}
                className="w-full bg-brand-primary text-white font-bold py-3 rounded-xl hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Plus size={20} />}
                {isSubmitting ? 'Checking...' : 'Post Marketplace'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const PostDetailModal = ({ post, isOpen, onClose, onComment, onJoin, onToggleTask, userId }: { 
  post: Post | null, 
  isOpen: boolean, 
  onClose: () => void, 
  onComment: (text: string) => void, 
  onJoin: () => void, 
  onToggleTask: (postId: string, taskId: string) => void,
  userId: string 
}) => {
  const [commentText, setCommentText] = useState('');
  
  if (!post) return null;

  const isCollaborator = post.collaborators.includes(userId);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            id="detail-modal"
          >
            <div className="sticky top-0 bg-white/80 backdrop-blur-md px-6 py-4 border-b flex items-center justify-between z-10">
              <CategoryBadge category={post.category} />
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
            </div>

            <div className="p-6 md:p-8">
              <h2 className="font-display text-3xl font-black mb-4 leading-tight">{post.title}</h2>
              <p className="text-gray-700 mb-8 whitespace-pre-wrap">{post.description}</p>

              {/* AI Section */}
              <div className="bg-brand-accent/20 rounded-3xl p-6 mb-8 border border-brand-accent/50">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 bg-brand-primary rounded-full flex items-center justify-center">
                    <Loader2 size={12} className={cn("text-white", post.isProcessing && "animate-spin")} />
                  </div>
                  <h3 className="font-bold text-brand-primary">AI Mentor Roadmap</h3>
                </div>

                {post.isProcessing ? (
                  <div className="flex flex-col items-center py-8 gap-4">
                    <Loader2 className="animate-spin text-brand-primary" size={32} />
                    <p className="text-sm text-brand-primary font-medium">Coming up with a solution...</p>
                  </div>
                ) : post.aiSolution ? (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-bold uppercase text-brand-primary/60 mb-2">The Breakdown</h4>
                      <p className="text-sm leading-relaxed">{post.aiSolution.explanation}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-xs font-bold uppercase text-brand-primary/60 mb-2">Next Steps</h4>
                      <ul className="space-y-2">
                        {post.aiSolution.steps.map((step, i) => (
                          <li key={`ai-step-${i}`} className="flex gap-3 text-sm">
                            <CheckCircle2 size={18} className="text-brand-primary shrink-0" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase text-brand-primary/60 mb-2">7-Day Plan</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {post.aiSolution.plan.map((item, i) => (
                          <div key={`ai-plan-${i}`} className="bg-white/50 rounded-xl p-3 border border-brand-accent/30 flex items-start gap-3">
                            <span className="font-display text-xl font-bold text-brand-primary opacity-50">{item.day}</span>
                            <p className="text-xs">{item.task}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm italic text-gray-500">Wait a moment for AI to generate a roadmap...</p>
                )}
              </div>

              {/* Collaboration */}
              <div className="flex items-center justify-between mb-8 pb-8 border-b">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={`collab-dummy-${i}`} className="w-8 h-8 rounded-full bg-brand-accent border-2 border-white flex items-center justify-center text-[10px] font-bold">U{i}</div>
                    ))}
                    {post.collaborators.length > 3 && <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] text-gray-500">+{post.collaborators.length - 3}</div>}
                  </div>
                  <span className="text-sm text-gray-500">{post.collaborators.length} student{post.collaborators.length !== 1 ? 's' : ''} collaborating</span>
                </div>
                <button 
                  onClick={onJoin}
                  className={cn(
                    "px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2",
                    isCollaborator ? "bg-gray-100 text-gray-500 cursor-default" : "bg-brand-primary text-white hover:scale-105"
                  )}
                >
                  {isCollaborator ? <CheckCircle2 size={18} /> : <Users size={18} />}
                  {isCollaborator ? 'Joined' : 'Join This'}
                </button>
              </div>

              {/* Enhanced Collaboration - Task List */}
              {isCollaborator && post.tasks && (
                <div className="bg-gray-50 rounded-3xl p-6 mb-8 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-emerald-500" />
                      Collaborative Tasks
                    </h3>
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      {post.tasks.filter(t => t.completed).length} / {post.tasks.length} Done
                    </span>
                  </div>
                  <div className="space-y-3">
                    {post.tasks.map(task => (
                      <button 
                        key={task.id}
                        onClick={() => onToggleTask(post.id, task.id)}
                        className={cn(
                          "w-full flex items-center gap-3 p-4 rounded-xl border transition-all text-left",
                          task.completed 
                            ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
                            : "bg-white border-gray-100 text-gray-600 hover:border-brand-primary"
                        )}
                      >
                        <div className={cn(
                          "w-5 h-5 rounded-md border flex items-center justify-center transition-all",
                          task.completed ? "bg-emerald-500 border-emerald-500" : "border-gray-300"
                        )}>
                          {task.completed && <Check size={14} className="text-white" />}
                        </div>
                        <span className={cn("text-sm font-medium", task.completed && "line-through opacity-70")}>
                          {task.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments */}
              <div className="space-y-6">
                <h3 className="font-bold flex items-center gap-2">
                  <MessageSquare size={18} />
                  Community Advice ({post.comments.length})
                </h3>
                
                <div className="flex gap-3">
                  <input 
                    placeholder="Offer your help or advice..."
                    className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-1 focus:ring-brand-primary text-sm"
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && commentText) {
                        onComment(commentText);
                        setCommentText('');
                      }
                    }}
                  />
                  <button 
                    disabled={!commentText}
                    onClick={() => {
                      onComment(commentText);
                      setCommentText('');
                    }}
                    className="bg-brand-primary text-white px-4 py-2 rounded-xl font-bold text-sm disabled:opacity-50"
                  >
                    Send
                  </button>
                </div>

                <div className="space-y-4">
                  {post.comments.map(comment => (
                    <div key={comment.id} className="flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-full bg-brand-accent flex items-center justify-center shrink-0 font-bold text-xs uppercase">
                        {comment.authorName.charAt(0)}
                      </div>
                      <div className="bg-gray-50 rounded-2xl p-3 flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold">{comment.authorName}</span>
                          <span className="text-[10px] text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const ProfilePage = ({ user, posts, onSignOut }: { user: UserProfile, posts: Post[], onSignOut: () => void }) => {
  const userPosts = posts.filter(p => p.authorId === user.id);
  const collaborativePosts = posts.filter(p => p.collaborators.includes(user.id) && p.authorId !== user.id);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 pt-10 md:pt-28 max-w-4xl mx-auto space-y-8"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <div className="w-28 h-28 rounded-full bg-brand-accent flex items-center justify-center text-brand-primary font-display font-black text-5xl mb-4 border-4 border-white shadow-xl">
            {user.name.charAt(0)}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-brand-primary text-white text-xs font-black px-3 py-1 rounded-full border-2 border-white">
            LVL {user.level}
          </div>
        </div>
        <h2 className="text-3xl font-black mt-4">{user.name}</h2>
        <div className="flex items-center gap-2 mt-2">
          {user.isStudent && <span className="bg-blue-100 text-blue-700 text-[10px] uppercase font-black px-2 py-0.5 rounded">Verified Student</span>}
          {user.isProfessional && <span className="bg-brand-primary/10 text-brand-primary text-[10px] uppercase font-black px-2 py-0.5 rounded">Expert: {user.degree || 'Verifying'}</span>}
        </div>
        <p className="text-gray-500 max-w-sm mt-4 text-sm leading-relaxed">{user.bio}</p>
        
        <div className="mt-8 flex items-center gap-8 bg-gray-50 px-8 py-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <div className="text-center group">
            <div className="text-2xl font-black text-brand-primary group-hover:scale-110 transition-transform">{user.points}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">XP Points</div>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center group">
            <div className="text-2xl font-black text-brand-primary group-hover:scale-110 transition-transform">{user.level}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Level</div>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center group">
            <div className="text-2xl font-black text-brand-primary group-hover:scale-110 transition-transform">{userPosts.length + collaborativePosts.length}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Activities</div>
          </div>
        </div>
      </div>

      {user.badges.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-bold uppercase tracking-widest text-xs text-gray-400 flex items-center gap-2">
            <Award size={16} />
            Unlocked Badges
          </h3>
          <div className="flex flex-wrap gap-4">
            {user.badges.map((badge, idx) => (
              <motion.div 
                key={`profile-badge-${idx}-${badge}`}
                whileHover={{ scale: 1.05 }}
                className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xl flex items-center gap-3 relative overflow-hidden"
              >
                <div className="text-2xl">{badge.split(' ')[0]}</div>
                <div className="text-xs font-black uppercase tracking-tight">{badge.split(' ').slice(1).join(' ')}</div>
                <div className="absolute top-0 right-0 w-8 h-8 bg-brand-accent/20 rounded-bl-full" />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="font-bold uppercase tracking-widest text-xs text-gray-400 flex items-center gap-2">
            <CheckCircle2 size={16} />
            Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {user.skills.map((s, idx) => <span key={`profile-skill-${idx}-${s}`} className="bg-white px-3 py-1 rounded-full text-xs border border-gray-100 shadow-sm">{s}</span>)}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="font-bold uppercase tracking-widest text-xs text-gray-400 flex items-center gap-2">
            <Users size={16} />
            Interests
          </h3>
          <div className="flex flex-wrap gap-2">
            {user.interests.map((i, idx) => <span key={`profile-interest-${idx}-${i}`} className="bg-white px-3 py-1 rounded-full text-xs border border-gray-100 shadow-sm">{i}</span>)}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="font-display text-2xl font-bold">Your Marketplace Journey</h3>
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase">My Posts ({userPosts.length})</h4>
          {userPosts.map(p => (
            <div key={`profile-my-post-${p.id}`} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
              <span className="font-medium">{p.title}</span>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
          ))}
          {userPosts.length === 0 && <p className="text-sm italic text-gray-400">You haven't posted any challenges yet.</p>}
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase">Helping Others ({collaborativePosts.length})</h4>
          {collaborativePosts.map(p => (
            <div key={`profile-collab-post-${p.id}`} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
              <span className="font-medium">{p.title}</span>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
          ))}
           {collaborativePosts.length === 0 && <p className="text-sm italic text-gray-400">Join some posts to start collaborating!</p>}
        </div>
      </div>

      <button 
        onClick={onSignOut}
        className="w-full py-4 text-red-500 font-bold border-2 border-red-100 rounded-2xl hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
      >
        <LogOut size={20} />
        Reset Demo
      </button>

      <div className="py-20"></div>
    </motion.div>
  );
};

const WaitlistBanner = () => (
  <div className="bg-brand-primary text-white p-10 rounded-[2.5rem] relative overflow-hidden group shadow-2xl shadow-brand-primary/20">
    <div className="relative z-10">
      <div className="flex items-center gap-2 mb-4">
        <div className="px-2 py-0.5 bg-brand-accent text-brand-primary text-[10px] font-black uppercase tracking-widest rounded-full">Coming Soon</div>
      </div>
      <h2 className="font-display text-5xl italic font-black mb-4 tracking-tight">Future of SPM.</h2>
      <p className="text-brand-accent max-w-sm mb-8 text-sm leading-relaxed opacity-80">Get early access to our mobile app, exclusive networking events, and AI-driven career pathing.</p>
      <div className="flex items-center gap-4">
        <button 
          onClick={() => alert("You're on the list! We'll notify you soon.")}
          className="bg-white text-brand-primary px-10 py-4 rounded-2xl font-black hover:scale-105 active:scale-95 transition-all shadow-lg"
        >
          Join Waitlist
        </button>
        <div className="hidden sm:flex -space-x-3">
          {[1, 2, 3, 4].map(i => (
            <div key={`waitlist-user-${i}`} className="w-10 h-10 rounded-full border-4 border-brand-primary bg-brand-accent flex items-center justify-center text-brand-primary font-black text-xs ring-2 ring-white/10 group-hover:translate-x-1 transition-transform">
              {String.fromCharCode(64 + i)}
            </div>
          ))}
          <div className="w-10 h-10 rounded-full border-4 border-brand-primary bg-white text-brand-primary flex items-center justify-center text-[10px] font-bold">
            +2k
          </div>
        </div>
      </div>
    </div>
    {/* Geometric accents */}
    <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-white/20 transition-all duration-700" />
    <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-brand-accent/10 rounded-full translate-y-1/2 blur-xl" />
  </div>
);

const ReelCard = ({ reel }: { reel: Reel }) => (
  <div className="relative aspect-[9/16] rounded-3xl overflow-hidden group bg-black shadow-xl">
    <img src={reel.thumbnailUrl} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" alt={reel.title} />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
    <div className="absolute bottom-4 left-4 right-4">
      <h3 className="text-white font-bold text-sm mb-1 line-clamp-2">{reel.title}</h3>
      <div className="flex items-center justify-between text-[10px] text-gray-300">
        <span>{reel.authorName}</span>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-0.5"><ArrowBigUp size={12} className="fill-white" />{reel.likes}</span>
          <span className="flex items-center gap-0.5"><Video size={12} />{reel.views}</span>
        </div>
      </div>
    </div>
    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg text-[8px] font-bold text-white uppercase tracking-widest">{reel.category}</span>
    </div>
  </div>
);

const QuizCard = ({ quiz, onStart }: { quiz: Quiz, onStart: () => void }) => (
  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:border-brand-accent transition-all cursor-pointer" onClick={onStart}>
    <div className="w-12 h-12 rounded-2xl bg-brand-accent/30 flex items-center justify-center text-brand-primary mb-4">
      <Gamepad2 size={24} />
    </div>
    <h3 className="font-display text-xl font-bold mb-1">{quiz.title}</h3>
    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{quiz.category}</p>
  </div>
);

const StartupCard = ({ startup, onVote }: { startup: Startup, onVote: () => void }) => (
  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:translate-y-[-4px] transition-all">
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="font-display text-2xl font-black">{startup.name}</h3>
        <p className="text-sm font-medium text-brand-primary mb-2">{startup.tagline}</p>
      </div>
      <span className="px-3 py-1 bg-brand-accent/30 text-brand-primary text-[10px] font-bold rounded-full uppercase tracking-widest">{startup.stage}</span>
    </div>
    <p className="text-sm text-gray-600 mb-6 line-clamp-3">{startup.description}</p>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-brand-accent flex items-center justify-center text-[10px] font-bold">{startup.founderName.charAt(0)}</div>
        <span className="text-xs italic text-gray-400">by {startup.founderName}</span>
      </div>
      <button 
        onClick={onVote}
        className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl hover:bg-brand-accent/20 transition-all text-xs font-bold"
      >
        <ArrowBigUp size={16} />
        {startup.upvotes}
      </button>
    </div>
  </div>
);

const StudyTracker = ({ onAddSession, isStudent }: { onAddSession: (s: Partial<StudySession>) => void, isStudent: boolean }) => {
  const [subject, setSubject] = useState('');
  const [duration, setDuration] = useState(30);

  return (
    <div className={cn(
      "p-8 rounded-[2.5rem] shadow-xl transition-all border",
      isStudent 
        ? "bg-white border-brand-accent/30 shadow-brand-primary/5" 
        : "bg-neutral-900 border-white/10 text-white"
    )}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-2xl font-black italic flex items-center gap-3">
          <Timer size={24} className={isStudent ? "text-brand-primary" : "text-emerald-400"} />
          Live Focus.
        </h3>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map(i => <div key={`tracker-pulse-${i}`} className={cn("w-1 h-1 rounded-full animate-pulse", isStudent ? "bg-brand-primary" : "bg-emerald-400")} style={{ animationDelay: `${i * 0.2}s` }} />)}
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="relative">
          <input 
            placeholder="Focusing on..."
            className={cn(
              "w-full rounded-2xl px-6 py-4 text-base outline-none border-2 transition-all",
              isStudent 
                ? "bg-gray-50 border-transparent focus:border-brand-primary focus:bg-white" 
                : "bg-white/5 border-white/10 focus:border-emerald-400 text-white"
            )}
            value={subject}
            onChange={e => setSubject(e.target.value)}
          />
          <Code size={16} className="absolute right-5 top-1/2 -translate-y-1/2 opacity-20" />
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex-1 flex items-center bg-gray-50 rounded-2xl px-6 py-4 border-2 border-transparent focus-within:border-brand-primary transition-all overflow-hidden relative">
            <span className="text-xs font-black uppercase tracking-widest opacity-30 mr-4">Mins</span>
            <input 
              type="number"
              className="w-full bg-transparent outline-none font-black text-xl"
              value={duration}
              onChange={e => setDuration(parseInt(e.target.value) || 0)}
            />
          </div>
          <button 
            onClick={() => {
              if (subject) {
                onAddSession({ subject, duration });
                setSubject('');
              }
            }}
            className={cn(
              "px-8 py-4 rounded-2xl font-black text-sm shadow-xl transition-all hover:scale-105 active:scale-95",
              isStudent 
                ? "bg-brand-primary text-white shadow-brand-primary/20" 
                : "bg-emerald-500 text-black shadow-emerald-500/20"
            )}
          >
            Start Tracking
          </button>
        </div>
      </div>
    </div>
  );
};

const KimiAIPanel = ({ report, isGenerating, onGenerate }: { report: StudyReport | null, isGenerating: boolean, onGenerate: () => void }) => (
  <div className="bg-brand-primary text-white p-6 rounded-3xl shadow-xl relative overflow-hidden group">
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="text-brand-accent animate-pulse" size={20} />
          <h3 className="font-display text-xl font-black italic">kimi AI.</h3>
        </div>
        <button 
          onClick={onGenerate}
          disabled={isGenerating}
          className="bg-white/20 backdrop-blur-md p-2 rounded-full hover:bg-white/30 transition-all disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
        </button>
      </div>

      {report ? (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-brand-accent mb-1">Performance Summary</p>
            <p className="text-xs leading-relaxed opacity-90">{report.summary}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-brand-accent mb-1">Strengths</p>
              <ul className="text-[10px] space-y-1 opacity-80 list-disc pl-3">
                {report.strengths.slice(0, 3).map((s, i) => <li key={`strength-${i}`}>{s}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-brand-accent mb-1">Weaknesses</p>
              <ul className="text-[10px] space-y-1 opacity-80 list-disc pl-3">
                {report.weaknesses.slice(0, 3).map((w, i) => <li key={`weakness-${i}`}>{w}</li>)}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-4">
          <p className="text-sm opacity-80 mb-4">Track 3+ sessions to unlock AI-powered progress reports & lack analysis.</p>
          <button 
            onClick={onGenerate}
            className="w-full bg-white text-brand-primary font-black py-2 rounded-xl text-xs hover:scale-[1.02] transition-all"
          >
            Generate My Weekly Analytics
          </button>
        </div>
      )}
    </div>
    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
  </div>
);

const SearchOverlay = ({ isOpen, onClose, onSearch }: { isOpen: boolean, onClose: () => void, onSearch: (q: string) => void }) => {
  const [query, setQuery] = useState('');
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-start justify-center pt-20 px-4">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="bg-white rounded-[2rem] w-full max-w-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center gap-4 border-b-2 border-gray-100 pb-4">
              <Search className="text-gray-400" />
              <input 
                autoFocus
                placeholder="Search for problems, startups, or groups..."
                className="flex-1 bg-transparent border-none outline-none text-xl font-medium"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  onSearch(e.target.value);
                }}
              />
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={24} /></button>
            </div>
            <div className="py-6">
              <p className="text-xs font-black uppercase text-gray-400 tracking-widest mb-4">Trending Searches</p>
              <div className="flex flex-wrap gap-2">
                {['AI Mentor', 'Chess Club', 'Side Hustles', 'Product Design'].map(t => (
                  <button key={`search-trending-${t}`} onClick={() => { setQuery(t); onSearch(t); }} className="px-4 py-2 bg-gray-50 rounded-xl text-sm font-bold hover:bg-brand-accent/20">
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const GroupCard = ({ group, onJoin, onOpen }: { group: StudyGroup, onJoin: () => void, onOpen: () => void }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group"
    onClick={onOpen}
  >
    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 rounded-2xl bg-brand-accent/30 flex items-center justify-center text-brand-primary">
        <Users size={24} />
      </div>
      <button 
        onClick={(e) => { e.stopPropagation(); onJoin(); }}
        className="px-4 py-2 bg-brand-primary text-white text-xs font-black rounded-xl hover:scale-105 active:scale-95 transition-all"
      >
        Join
      </button>
    </div>
    <h3 className="font-display text-xl font-bold mb-1 group-hover:text-brand-primary transition-colors">{group.name}</h3>
    <p className="text-xs text-gray-500 uppercase font-black tracking-widest mb-4">{group.subject}</p>
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {group.members.slice(0, 3).map((m, i) => (
          <div key={`group-member-${i}`} className="w-6 h-6 rounded-full bg-brand-accent border-2 border-white flex items-center justify-center text-[8px] font-black">{m.charAt(0)}</div>
        ))}
      </div>
      <span className="text-[10px] font-bold text-gray-400">{group.members.length} members</span>
    </div>
  </motion.div>
);

const GroupDetailModal = ({ group, isOpen, onClose, user, onSendMessage }: { group: StudyGroup | null, isOpen: boolean, onClose: () => void, user: UserProfile, onSendMessage: (text: string) => void }) => {
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'resources'>('chat');

  if (!group) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-[2.5rem] w-full max-w-3xl h-[80vh] flex flex-col overflow-hidden"
          >
            <div className="px-8 py-6 border-b flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-black italic">{group.name}</h2>
                <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">{group.subject} • {group.members.length} Members</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={24} /></button>
            </div>

            <div className="flex border-b">
              {['chat', 'resources'].map((t: any) => (
                <button 
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={cn(
                    "flex-1 py-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative",
                    activeTab === t ? "text-brand-primary" : "text-gray-400"
                  )}
                >
                  {t}
                  {activeTab === t && <motion.div layoutId="group-tab" className="absolute bottom-0 left-0 right-0 h-1 bg-brand-primary rounded-full" />}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              {activeTab === 'chat' ? (
                <div className="space-y-6">
                  {group.messages.map(msg => (
                    <div key={msg.id} className={cn("flex flex-col", msg.authorId === user.id ? "items-end" : "items-start")}>
                      <div className={cn(
                        "max-w-[80%] rounded-[1.5rem] px-6 py-3 text-sm",
                        msg.authorId === user.id ? "bg-brand-primary text-white rounded-br-none" : "bg-gray-100 text-gray-800 rounded-bl-none"
                      )}>
                        {msg.content}
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{msg.authorName}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {group.resources.map(res => (
                    <div key={res.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between hover:border-brand-primary transition-all">
                      <div className="flex items-center gap-3">
                        <Code size={18} className="text-brand-primary" />
                        <div>
                          <p className="text-sm font-bold">{res.title}</p>
                          <p className="text-[10px] text-gray-500 uppercase font-black">{res.type}</p>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-gray-300" />
                    </div>
                  ))}
                  <button className="p-4 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-gray-50 transition-all">
                    <Plus size={18} className="text-gray-400" />
                    <span className="text-xs font-bold text-gray-400">Add Resource</span>
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'chat' && (
              <div className="p-6 border-t bg-gray-50 flex gap-3">
                <input 
                  placeholder="Type a message..."
                  className="flex-1 bg-white border-2 border-transparent focus:border-brand-primary rounded-xl px-6 py-3 text-sm outline-none transition-all"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && message) {
                      onSendMessage(message);
                      setMessage('');
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    if (message) {
                      onSendMessage(message);
                      setMessage('');
                    }
                  }}
                  className="bg-brand-primary text-white px-8 py-3 rounded-xl font-bold transition-all hover:scale-105"
                >
                  Send
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const INITIAL_USER: UserProfile = {
  id: 'user_1',
  name: 'Alex Student',
  bio: 'Computer Science sophomore. I build apps and play chess.',
  skills: ['React', 'Python', 'Guitar'],
  interests: ['Indie Games', 'Chess'],
  isProfessional: false,
  isStudent: true,
  points: 450,
  level: 4,
  isPremium: false,
  badges: [],
  completedPathIds: []
};

export default function App() {
  const [activeTab, setActiveTab] = useState('feed');
  const [posts, setPosts] = useState<Post[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // New States
  const [reels, setReels] = useState<Reel[]>(MOCK_REELS);
  const [startups, setStartups] = useState<Startup[]>(MOCK_STARTUPS);
  const [quizzes] = useState<Quiz[]>(MOCK_QUIZZES);
  const [competitions] = useState<Competition[]>(MOCK_COMPETITIONS);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [groups, setGroups] = useState<StudyGroup[]>([
    {
      id: 'g1',
      name: 'Modern Web Dev',
      description: 'Building the future of the web together.',
      subject: 'Technology',
      members: [INITIAL_USER.id, 'u2', 'u3'],
      messages: [
        { id: 'msg_1', authorId: 'u2', authorName: 'Jamie', content: 'What are we working on today?', timestamp: Date.now() - 1000000 },
        { id: 'msg_2', authorId: 'u3', authorName: 'Sarah', content: 'Vite middleware integration!', timestamp: Date.now() - 500000 }
      ],
      resources: [
        { id: 'res_1', title: 'React Performance Guide', url: 'https://react.dev', type: 'link', addedBy: 'u2' }
      ],
      createdAt: Date.now()
    }
  ]);
  const [selectedGroup, setSelectedGroup] = useState<StudyGroup | null>(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  
  // New "Kimi" & Study States
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [kimiReport, setKimiReport] = useState<StudyReport | null>(null);
  const [isGeneratingKimi, setIsGeneratingKimi] = useState(false);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [paths] = useState<LearningPath[]>(MOCK_PATHS);
  const [selectedPath, setSelectedPath] = useState<LearningPath | null>(null);
  const [isPathModalOpen, setIsPathModalOpen] = useState(false);
  const [completedModules, setCompletedModules] = useState<string[]>([]);

  // Load initial data
  useEffect(() => {
    const saved = getStoredData<Post[]>(STORAGE_KEY, []);
    setPosts(saved);
    const savedSessions = getStoredData<StudySession[]>('spm_study_sessions', []);
    setStudySessions(savedSessions);
  }, []);

  // Save data
  useEffect(() => {
    setStoredData(STORAGE_KEY, posts);
    setStoredData('spm_study_sessions', studySessions);
  }, [posts, studySessions]);

  const handleAddStudySession = (data: Partial<StudySession>) => {
    const newSession: StudySession = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      subject: data.subject || 'Study',
      duration: data.duration || 30,
      timestamp: Date.now()
    };
    setStudySessions([newSession, ...studySessions]);
    setUser(prev => ({ ...prev, points: prev.points + 20, level: Math.floor((prev.points + 22) / 100) }));
  };

  const handleGenerateKimiReport = async () => {
    if (studySessions.length < 1) {
      alert("Please track at least one session to get Kimi's help!");
      return;
    }
    setIsGeneratingKimi(true);
    try {
      const report = await getKimiStudyReport(studySessions);
      setKimiReport(report);
    } catch (err) {
      alert("Failed to reach Kimi AI. Try again.");
    } finally {
      setIsGeneratingKimi(false);
    }
  };

  const handleCreatePost = useCallback(async (postData: Partial<Post>) => {
    const newPost: Post = {
      id: Math.random().toString(36).substr(2, 9),
      title: postData.title!,
      description: postData.description!,
      category: postData.category!,
      authorId: INITIAL_USER.id,
      authorName: INITIAL_USER.name,
      upvotes: 0,
      comments: [],
      collaborators: [],
      createdAt: Date.now(),
      isProcessing: true
    };

    setPosts([newPost, ...posts]);
    
    // Trigger AI Solution generation
    try {
      const solution = await generateSolution(newPost.title, newPost.description, newPost.category);
      setPosts(prev => prev.map(p => p.id === newPost.id ? { ...p, aiSolution: solution, isProcessing: false } : p));
    } catch (err) {
      setPosts(prev => prev.map(p => p.id === newPost.id ? { ...p, isProcessing: false } : p));
    }
  }, [posts]);

  const handleVote = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p));
  };

  const handleJoinPost = (id: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === id && !p.collaborators.includes(user.id)) {
        const initialTasks: Task[] = [
          { id: 't1', title: 'Brainstorm initial ideas', completed: false },
          { id: 't2', title: 'Structure the solution', completed: false }
        ];
        return { ...p, collaborators: [...p.collaborators, user.id], tasks: p.tasks || initialTasks };
      }
      return p;
    }));
    if (selectedPost?.id === id && !selectedPost.collaborators.includes(user.id)) {
      setSelectedPost(prev => prev ? { ...prev, collaborators: [...prev.collaborators, user.id], tasks: prev.tasks || [
        { id: 't1', title: 'Brainstorm initial ideas', completed: false },
        { id: 't2', title: 'Structure the solution', completed: false }
      ] } : null);
    }
    alert("You've joined the collaboration! Check out the tasks below.");
  };

  const handleToggleTask = (postId: string, taskId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, tasks: p.tasks?.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) };
      }
      return p;
    }));
    if (selectedPost?.id === postId) {
      setSelectedPost(prev => prev ? { ...prev, tasks: prev.tasks?.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) } : null);
    }
  };

  const handleAddComment = (postId: string, text: string) => {
    const comment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      authorId: INITIAL_USER.id,
      authorName: INITIAL_USER.name,
      content: text,
      createdAt: Date.now()
    };
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: [...p.comments, comment] } : p));
    if (selectedPost?.id === postId) {
      setSelectedPost(prev => prev ? { ...prev, comments: [...prev.comments, comment] } : null);
    }
  };

  const handleCompleteModule = (moduleId: string) => {
    if (completedModules.includes(moduleId)) return;
    
    setCompletedModules(prev => {
      const next = [...prev, moduleId];
      
      // Check if current path is completed
      if (selectedPath) {
        const allModulesCompleted = selectedPath.modules.every(m => next.includes(m.id));
        if (allModulesCompleted && !user.completedPathIds.includes(selectedPath.id)) {
          setUser(u => ({
            ...u,
            points: u.points + selectedPath.rewardPoints,
            completedPathIds: [...u.completedPathIds, selectedPath.id],
            badges: selectedPath.badge ? [...u.badges, selectedPath.badge] : u.badges
          }));
        }
      }
      return next;
    });
  };

  const handleJoinGroup = (id: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === id && !g.members.includes(user.id)) {
        return { ...g, members: [...g.members, user.id] };
      }
      return g;
    }));
    alert("Joined study group! Head over to the Groups tab.");
  };

  const handleSendMessage = (groupId: string, text: string) => {
    const newMessage: GroupMessage = {
      id: Math.random().toString(36).substr(2, 9),
      authorId: user.id,
      authorName: user.name,
      content: text,
      timestamp: Date.now()
    };
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, messages: [...g.messages, newMessage] } : g));
    if (selectedGroup?.id === groupId) {
      setSelectedGroup(prev => prev ? { ...prev, messages: [...prev.messages, newMessage] } : null);
    }
  };

  const sortedPosts = [...posts]
    .filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt - a.createdAt;
      if (sortBy === 'oldest') return a.createdAt - b.createdAt;
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      if (sortBy === 'comments') return b.comments.length - a.comments.length;
      return 0;
    });

  return (
    <div className={cn(
      "min-h-screen pb-24 md:pb-0 md:pt-16 max-w-screen-2xl mx-auto font-sans transition-colors duration-500",
      user.isStudent ? "bg-brand-bg text-gray-900" : "bg-neutral-900 text-white"
    )}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />

      <main className="max-w-screen-sm mx-auto px-4 md:px-0">
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div 
              key="feed"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="py-8 space-y-6 flex flex-col md:flex-row md:gap-8 md:items-start"
            >
              <div className="flex-1 space-y-6">
                <div className="flex items-end justify-between px-2">
                  {!user.isStudent ? (
                    <h2 className="font-mono text-3xl font-black uppercase tracking-tighter flex items-center gap-2">
                       <Terminal size={24} />
                       vibe.core
                    </h2>
                  ) : (
                    <h2 className="font-display text-4xl font-black text-brand-primary lowercase italic">market.</h2>
                  )}
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setIsSearchOpen(true)}
                      className={cn(
                        "p-3 rounded-full shadow-lg transition-all",
                        user.isStudent 
                          ? "bg-white text-brand-primary hover:scale-110" 
                          : "bg-neutral-800 text-white hover:bg-neutral-700"
                      )}
                    >
                      <Search size={24} />
                    </button>
                    <button 
                      onClick={() => setIsCreateModalOpen(true)}
                      className={cn(
                        "p-3 rounded-full shadow-lg transition-all",
                        user.isStudent 
                          ? "bg-brand-primary text-white shadow-brand-primary/20 hover:scale-110" 
                          : "bg-white text-black hover:bg-neutral-200"
                      )}
                    >
                      <Plus size={24} />
                    </button>
                  </div>
                </div>

                {user.isStudent ? (
                  <>
                    <WaitlistBanner />
                    <KimiAIPanel 
                      report={kimiReport} 
                      isGenerating={isGeneratingKimi} 
                      onGenerate={handleGenerateKimiReport} 
                    />
                    <StudyTracker onAddSession={handleAddStudySession} isStudent={user.isStudent} />
                  </>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-neutral-900 p-8 rounded-[2.5rem] border border-white/10 relative overflow-hidden group shadow-2xl">
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4 text-emerald-400">
                          <Terminal size={18} />
                          <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase">Security Level: root</span>
                        </div>
                        <h3 className="font-sans text-3xl font-black mb-4 tracking-tighter">Vibe Mode Active.</h3>
                        <p className="text-neutral-400 font-mono text-xs leading-relaxed max-w-sm">Professional environment unlocked. AI copilot initialized. All systems nominal for high-stakes problem solving.</p>
                      </div>
                      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
                    </div>
                    <StudyTracker onAddSession={handleAddStudySession} isStudent={user.isStudent} />
                  </div>
                )}

                <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2 px-2 no-scrollbar">
                  {(['newest', 'oldest', 'upvotes', 'comments'] as SortOption[]).map(opt => (
                    <button
                      key={opt}
                      onClick={() => setSortBy(opt)}
                      className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                        sortBy === opt 
                          ? (user.isStudent ? "bg-brand-primary text-white border-brand-primary" : "bg-emerald-500 text-black border-emerald-500") 
                          : (user.isStudent ? "bg-white text-gray-400 border-gray-100" : "bg-neutral-800 text-gray-400 border-neutral-700")
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  {sortedPosts.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-200">
                      <p className="text-gray-400 font-medium">The marketplace is quiet today.<br/>Why not post something?</p>
                    </div>
                  ) : (
                    sortedPosts.map(post => (
                      <PostCard 
                        key={`feed-post-${post.id}`} 
                        post={post} 
                        isStudent={user.isStudent}
                        onVote={() => handleVote(post.id)} 
                        onOpen={() => { setSelectedPost(post); setIsDetailModalOpen(true); }}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Desktop Sidebar */}
              <div className="hidden lg:block w-70 space-y-6 sticky top-24">
                <div className={cn(
                  "p-6 rounded-3xl border shadow-sm",
                  user.isStudent ? "bg-white border-gray-100" : "bg-neutral-800 border-neutral-700 text-white"
                )}>
                  <h3 className="font-display text-xl font-black mb-4">Trending Pains</h3>
                  <div className="space-y-4">
                    <div className="group cursor-pointer">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Trending in Money</p>
                      <p className={cn("font-bold text-sm transition-colors", user.isStudent ? "group-hover:text-brand-primary" : "group-hover:text-emerald-400")}>How to pay for college without loans?</p>
                      <p className="text-[10px] text-gray-500">1.2k posts</p>
                    </div>
                    <div className="group cursor-pointer">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Trending in Career</p>
                      <p className={cn("font-bold text-sm transition-colors", user.isStudent ? "group-hover:text-brand-primary" : "group-hover:text-emerald-400")}>Is AI taking over junior dev roles?</p>
                      <p className="text-[10px] text-gray-500">850 posts</p>
                    </div>
                  </div>
                </div>

                {user.isPremium ? (
                  <div className="bg-gradient-to-br from-amber-400 to-orange-600 p-6 rounded-3xl text-white shadow-xl">
                    <h3 className="font-display text-xl font-black italic flex items-center gap-2">
                       <Award size={20} />
                       Premium Access
                    </h3>
                    <p className="text-xs opacity-90 mt-2 font-medium">Enjoy unlimited Kimi AI insights and advanced roadmap generation.</p>
                  </div>
                ) : (
                   <button 
                    onClick={() => setUser(prev => ({ ...prev, isPremium: true }))}
                    className="w-full bg-white text-brand-primary p-6 rounded-3xl border border-gray-100 shadow-sm text-left hover:scale-[1.02] transition-all group"
                  >
                    <h3 className="font-bold flex items-center gap-2 mb-1">
                      Go Premium
                      <Zap size={14} className="fill-brand-primary" />
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">Unlock advanced AI mentorship & custom reports.</p>
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary group-hover:underline">Upgrade Now &rarr;</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'search' && (
            <motion.div 
              key="search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-8 space-y-6"
            >
               <h2 className="font-display text-4xl font-black text-brand-primary lowercase italic px-2">lookup.</h2>
               <div className="px-2">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input 
                    autoFocus
                    placeholder="Search problems, ideas, or skills..."
                    className="w-full bg-white border-2 border-gray-100 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-brand-primary outline-none transition-all shadow-sm"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
               </div>

               <div className="space-y-4">
                 {sortedPosts.map(post => (
                    <PostCard 
                       key={`search-post-${post.id}`} 
                       post={post} 
                       isStudent={user.isStudent}
                       onVote={() => handleVote(post.id)} 
                       onOpen={() => { setSelectedPost(post); setIsDetailModalOpen(true); }}
                    />
                  ))}
                  {sortedPosts.length === 0 && searchQuery && (
                    <p className="text-center text-gray-400 py-10">No matches found for "{searchQuery}"</p>
                  )}
               </div>
            </motion.div>
          )}

          {activeTab === 'reels' && (
            <motion.div 
              key="reels"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-8 space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <h2 className="font-display text-4xl font-black text-brand-primary lowercase italic">reels.</h2>
                <button 
                  onClick={() => {
                    if (user.isStudent || (user.isProfessional && user.degree)) {
                      alert("Opening video recorder (1-minute limit). Keep it educational!");
                    } else {
                      alert("Professionals need a verified degree to post reels on sensitive topics. Students can post anytime about skills and earnings.");
                    }
                  }}
                  className="bg-brand-primary text-white p-3 rounded-full hover:scale-110 transition-all shadow-lg"
                >
                  <Video size={20} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {reels.map(reel => <ReelCard key={`reel-list-${reel.id}`} reel={reel} />)}
              </div>
            </motion.div>
          )}

          {activeTab === 'paths' && (
            <motion.div 
              key="paths"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 space-y-12"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
                <div>
                  <h2 className="font-display text-5xl font-black italic tracking-tighter mb-4">Learning Paths.</h2>
                  <p className="text-gray-500 max-w-md text-lg leading-relaxed">Structured journeys curated by experts to help you master new skills and earn exclusive badges.</p>
                </div>
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-3xl border border-gray-100">
                  <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                    <Trophy size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Your Badges</p>
                    <div className="flex gap-1 mt-1">
                      {user.badges.length > 0 ? (
                        user.badges.map((b, i) => <span key={`badge-nav-${i}-${b}`} title={b} className="text-xl">{b.split(' ')[0]}</span>)
                      ) : (
                        <span className="text-xs font-bold text-gray-300 italic">None yet</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {paths.map(path => (
                  <LearningPathCard 
                    key={`path-list-${path.id}`}
                    path={path}
                    isStudent={user.isStudent}
                    isCompleted={user.completedPathIds.includes(path.id)}
                    completedModuleCount={path.modules.filter(m => completedModules.includes(m.id)).length}
                    onOpen={() => { setSelectedPath(path); setIsPathModalOpen(true); }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'playground' && (
            <motion.div 
              key="playground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-8 space-y-10"
            >
              <section className="space-y-4 px-2">
                <h2 className="font-display text-4xl font-black text-brand-primary lowercase italic">test yourself.</h2>
                <p className="text-sm text-gray-500 mb-4">Earn 50 points per correct answer!</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {quizzes.map(q => <QuizCard key={`quiz-list-${q.id}`} quiz={q} onStart={() => setActiveQuiz(q)} />)}
                </div>
              </section>

              <section className="space-y-4 px-2">
                <h2 className="font-display text-4xl font-black text-brand-primary lowercase italic">arena.</h2>
                {competitions.map(c => (
                  <div key={`competition-${c.id}`} className="bg-brand-primary text-white p-8 rounded-[2rem] border border-white/20 shadow-xl relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] uppercase font-bold tracking-widest bg-white/20 px-2 py-1 rounded-lg">Upcoming Debate</span>
                        <Award size={24} />
                      </div>
                      <h3 className="text-2xl font-black mb-2 leading-tight">{c.title}</h3>
                      <p className="text-brand-accent text-sm mb-8 max-w-xs">{c.topic}</p>
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-sm">Prize Pool: {c.prize}</span>
                        <button className="bg-white text-brand-primary px-8 py-3 rounded-2xl text-sm hover:scale-105 active:scale-95 transition-all">Join Competition</button>
                      </div>
                    </div>
                    <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all"></div>
                  </div>
                ))}
              </section>
            </motion.div>
          )}

          {activeTab === 'startups' && (
            <motion.div 
              key="startups"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-8 space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <h2 className="font-display text-4xl font-black text-brand-primary lowercase italic">launches.</h2>
                <button 
                  onClick={() => alert("Launching your startup... Our community will give response soon!")}
                  className="bg-brand-primary text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
                >
                  <Rocket size={18} />
                  Launch Project
                </button>
              </div>
              <div className="space-y-6">
                {startups.map(s => (
                  <StartupCard 
                    key={`startup-list-${s.id}`} 
                    startup={s} 
                    onVote={() => setStartups(prev => prev.map(item => item.id === s.id ? {...item, upvotes: item.upvotes + 1} : item))} 
                  />
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <ProfilePage 
                user={user} 
                posts={posts} 
                onSignOut={() => { setPosts([]); setStudySessions([]); localStorage.clear(); window.location.reload(); }} 
              />
              <div className="max-w-4xl mx-auto px-4 pb-20">
                <button 
                  onClick={() => setUser(prev => ({ ...prev, isStudent: !prev.isStudent, isProfessional: prev.isStudent }))}
                  className={cn(
                    "w-full py-4 rounded-2xl font-black transition-all flex items-center justify-center gap-2 shadow-xl",
                    user.isStudent 
                      ? "bg-neutral-800 text-white hover:bg-neutral-700" 
                      : "bg-brand-primary text-white hover:bg-brand-primary/90"
                  )}
                >
                  <BarChart3 size={18} />
                  Switch to {user.isStudent ? 'Professional Mode (Vibe Coding)' : 'Student Mode (Gamified)'}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'groups' && (
            <motion.div 
              key="groups"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 space-y-8"
            >
              <div className="flex items-end justify-between px-2">
                <h2 className="font-display text-4xl font-black italic">Peer Groups.</h2>
                <button className="bg-brand-primary text-white p-3 rounded-full shadow-lg"><Plus size={24} /></button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {groups.map(group => (
                  <GroupCard 
                    key={`group-list-${group.id}`} 
                    group={group} 
                    onJoin={() => handleJoinGroup(group.id)} 
                    onOpen={() => { setSelectedGroup(group); setIsGroupModalOpen(true); }} 
                  />
                ))}
              </div>
            </motion.div>
          )}

          <SearchOverlay 
            isOpen={isSearchOpen} 
            onClose={() => setIsSearchOpen(false)} 
            onSearch={setSearchQuery} 
          />

          <GroupDetailModal 
            group={selectedGroup} 
            isOpen={isGroupModalOpen} 
            onClose={() => setIsGroupModalOpen(false)}
            user={user}
            onSendMessage={(text) => handleSendMessage(selectedGroup?.id!, text)}
          />

          <LearningPathModal 
            path={selectedPath}
            isOpen={isPathModalOpen}
            onClose={() => setIsPathModalOpen(false)}
            completedModules={completedModules}
            onCompleteModule={handleCompleteModule}
            user={user}
          />
        </AnimatePresence>
      </main>

      <CreatePostModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onSubmit={handleCreatePost}
        user={INITIAL_USER}
      />

      <PostDetailModal 
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        post={selectedPost}
        onComment={(text) => handleAddComment(selectedPost!.id, text)}
        onJoin={() => handleJoinPost(selectedPost!.id)}
        onToggleTask={(postId, taskId) => handleToggleTask(postId, taskId)}
        userId={INITIAL_USER.id}
      />

      <AnimatePresence>
        {activeQuiz && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => { setActiveQuiz(null); setQuizScore(null); }}
                className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>

              <h2 className="font-display text-3xl font-black mb-8 leading-tight">{activeQuiz.title}</h2>
              
              {quizScore === null ? (
                <div className="space-y-10">
                  {activeQuiz.questions.map((q, qIndex) => (
                    <div key={`quiz-q-${qIndex}`} className="space-y-6">
                      <p className="text-lg font-bold text-gray-800 leading-relaxed">{q.question}</p>
                      <div className="grid grid-cols-1 gap-3">
                        {q.options.map((opt, oIndex) => (
                          <button
                            key={`quiz-opt-${qIndex}-${oIndex}`}
                            onClick={() => {
                              if (oIndex === q.correctIndex) {
                                setQuizScore(100);
                                INITIAL_USER.points += 50; // Mock update
                                alert("Correct! +50 Points");
                              } else {
                                setQuizScore(0);
                                alert("Oops! Wrong answer.");
                              }
                            }}
                            className="w-full text-left p-4 rounded-2xl bg-gray-50 hover:bg-brand-accent/20 border-2 border-transparent hover:border-brand-accent transition-all font-medium text-sm"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-10 text-center animate-in fade-in zoom-in">
                  <div className="w-20 h-20 rounded-full bg-brand-accent/30 flex items-center justify-center text-brand-primary mb-6">
                    <Trophy size={40} />
                  </div>
                  <h3 className="text-2xl font-black mb-2">Quiz Finished!</h3>
                  <p className="text-gray-500 mb-8">You scored {quizScore}%</p>
                  <button 
                    onClick={() => { setActiveQuiz(null); setQuizScore(null); }}
                    className="bg-brand-primary text-white font-black px-10 py-4 rounded-2xl hover:scale-105 active:scale-95 transition-all"
                  >
                    Back to Play
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
