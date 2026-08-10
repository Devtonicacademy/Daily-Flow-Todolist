import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Check, 
  Trash2, 
  Edit3, 
  Calendar, 
  Tag, 
  CheckCircle2, 
  Circle, 
  Search, 
  SlidersHorizontal, 
  Sparkles, 
  X, 
  Briefcase, 
  GraduationCap, 
  Home as HomeIcon, 
  Clock, 
  AlertCircle,
  Image as ImageIcon,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Flame,
  Database,
  Loader2
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Task, CategoryType, PriorityType, PresetImage } from "./types";
import { 
  subscribeTasks, 
  createTaskInFirestore, 
  updateTaskInFirestore, 
  deleteTaskFromFirestore, 
  seedInitialTasksIfEmpty 
} from "./firebase";

// Curated stunning high-resolution images categorized for users
const PRESET_IMAGES: PresetImage[] = [
  {
    id: "school-1",
    url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    label: "Study Desk & Books",
    category: "School",
  },
  {
    id: "school-2",
    url: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=600&q=80",
    label: "Notes & Calendar",
    category: "School",
  },
  {
    id: "school-3",
    url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80",
    label: "Creative Writing",
    category: "School",
  },
  {
    id: "school-4",
    url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=80",
    label: "Graduation Cap & Scroll",
    category: "School"
  },
  {
    id: "work-1",
    url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    label: "Minimal Laptop Workspace",
    category: "Work",
  },
  {
    id: "work-2",
    url: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=600&q=80",
    label: "Typing on Laptop",
    category: "Work",
  },
  {
    id: "work-3",
    url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80",
    label: "Modern Planning Board",
    category: "Work",
  },
  {
    id: "work-4",
    url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80",
    label: "Collaboration & Teamwork",
    category: "Work"
  },
  {
    id: "home-1",
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
    label: "Cozy Space & Houseplants",
    category: "Home",
  },
  {
    id: "home-2",
    url: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
    label: "Kitchen Cooking Prep",
    category: "Home",
  },
  {
    id: "home-3",
    url: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80",
    label: "Gardening & Seedlings",
    category: "Home",
  },
  {
    id: "home-4",
    url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80",
    label: "Home Gym Fitness",
    category: "Home",
  },
  {
    id: "general-1",
    url: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
    label: "Groceries & Market",
    category: "Home",
  },
  {
    id: "general-2",
    url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80",
    label: "Yoga & Mindfulness",
    category: "Home",
  }
];

const DEFAULT_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Submit Chemistry Lab Report",
    description: "Review calculations, format the data charts, and write up the final discussion before Monday's class.",
    category: "School",
    completed: false,
    dueDate: "2026-07-24",
    imageUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-07-19T10:00:00Z",
    priority: "High"
  },
  {
    id: "task-2",
    title: "Finalize Q3 Marketing Strategy",
    description: "Draft slide deck for the planning alignment meeting. Highlight key growth vectors and channel budgets.",
    category: "Work",
    completed: false,
    dueDate: "2026-07-28",
    imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-07-18T14:30:00Z",
    priority: "Medium"
  },
  {
    id: "task-3",
    title: "Plant Herb Garden & Repot Succulents",
    description: "Set up the basil, rosemary, and thyme on the kitchen windowsill. Transfer the growing succulents into larger pots.",
    category: "Home",
    completed: true,
    dueDate: "2026-07-21",
    imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-07-17T09:15:00Z",
    priority: "Low"
  }
];

export default function App() {
  // Real-time Firestore state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Connect & subscribe to Firestore
  useEffect(() => {
    const unsubscribe = subscribeTasks(
      (firestoreTasks) => {
        setTasks(firestoreTasks);
        setLoading(false);
        setFirebaseError(null);
      },
      (error) => {
        console.error("Firestore error:", error);
        setFirebaseError(error.message || "Failed to load tasks from Firestore");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filter & Search states
  const [categoryFilter, setCategoryFilter] = useState<"All" | CategoryType>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Completed">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"dueDateAsc" | "dueDateDesc" | "priority" | "createdAt">("dueDateAsc");

  // Add/Edit Task Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form Field States
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategory, setFormCategory] = useState<CategoryType>("School");
  const [formPriority, setFormPriority] = useState<PriorityType>("Medium");
  const [formDueDate, setFormDueDate] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [customImageInput, setCustomImageInput] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Automatically pick a beautiful default image when category changes
  useEffect(() => {
    if (!editingTask && !customImageInput) {
      const matchingPresets = PRESET_IMAGES.filter(p => p.category === formCategory);
      if (matchingPresets.length > 0) {
        setFormImageUrl(matchingPresets[0].url);
      }
    }
  }, [formCategory, editingTask, customImageInput]);

  // Open modal for creating a new task
  const handleOpenAddModal = () => {
    setEditingTask(null);
    setFormTitle("");
    setFormDescription("");
    setFormCategory("School");
    setFormPriority("Medium");
    
    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setFormDueDate(tomorrow.toISOString().split("T")[0]);
    
    const schoolPresets = PRESET_IMAGES.filter(p => p.category === "School");
    setFormImageUrl(schoolPresets[0]?.url || PRESET_IMAGES[0].url);
    setCustomImageInput(false);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing task
  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description);
    setFormCategory(task.category);
    setFormPriority(task.priority);
    setFormDueDate(task.dueDate);
    setFormImageUrl(task.imageUrl);
    
    // Check if the current URL matches one of the presets
    const isPreset = PRESET_IMAGES.some(p => p.url === task.imageUrl);
    setCustomImageInput(!isPreset);
    
    setIsModalOpen(true);
  };

  // Handle task deletion in Firestore
  const handleDeleteTask = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this task from Firestore?")) {
      try {
        await deleteTaskFromFirestore(id);
      } catch (e: any) {
        alert("Failed to delete task from Firestore: " + (e.message || e));
      }
    }
  };

  // Toggle task completion status in Firestore
  const handleToggleComplete = async (id: string) => {
    const target = tasks.find(t => t.id === id);
    if (!target) return;
    try {
      await updateTaskInFirestore(id, { completed: !target.completed });
    } catch (e: any) {
      alert("Failed to update status in Firestore: " + (e.message || e));
    }
  };

  // Save Task (Create or Update in Firestore)
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      alert("Please enter a task title.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingTask) {
        // Edit mode
        await updateTaskInFirestore(editingTask.id, {
          title: formTitle.trim(),
          description: formDescription.trim(),
          category: formCategory,
          priority: formPriority,
          dueDate: formDueDate,
          imageUrl: formImageUrl || PRESET_IMAGES[0].url,
        });
      } else {
        // Create mode
        await createTaskInFirestore({
          title: formTitle.trim(),
          description: formDescription.trim(),
          category: formCategory,
          priority: formPriority,
          dueDate: formDueDate,
          imageUrl: formImageUrl || PRESET_IMAGES[0].url,
          completed: false,
          createdAt: new Date().toISOString()
        });
      }
      setIsModalOpen(false);
    } catch (e: any) {
      alert("Failed to save task to Firestore: " + (e.message || e));
    } finally {
      setIsSaving(false);
    }
  };

  // Seed sample tasks into empty Firestore collection
  const handleSeedSampleTasks = async () => {
    setIsSeeding(true);
    try {
      const seeded = await seedInitialTasksIfEmpty(DEFAULT_TASKS);
      if (seeded) {
        alert("Sample tasks successfully added to your Firestore collection!");
      } else {
        alert("Firestore already contains tasks.");
      }
    } catch (e: any) {
      alert("Failed to seed sample tasks: " + (e.message || e));
    } finally {
      setIsSeeding(false);
    }
  };

  // Stats calculations
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const activeTasksCount = totalTasksCount - completedTasksCount;
  const completionPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const schoolCount = tasks.filter(t => t.category === "School").length;
  const workCount = tasks.filter(t => t.category === "Work").length;
  const homeCount = tasks.filter(t => t.category === "Home").length;

  // Filter & Sort implementation
  const filteredTasks = tasks.filter(task => {
    // Category match
    const matchesCategory = categoryFilter === "All" || task.category === categoryFilter;
    
    // Status match
    const matchesStatus = statusFilter === "All" || 
      (statusFilter === "Active" && !task.completed) || 
      (statusFilter === "Completed" && task.completed);
      
    // Search match
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
      
    return matchesCategory && matchesStatus && matchesSearch;
  }).sort((a, b) => {
    // Sort implementation
    if (sortBy === "dueDateAsc") {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (sortBy === "dueDateDesc") {
      return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
    }
    if (sortBy === "createdAt") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "priority") {
      const priorityWeight = { "High": 3, "Medium": 2, "Low": 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    return 0;
  });

  // Determine if task is overdue
  const isOverdue = (task: Task) => {
    if (task.completed) return false;
    const todayStr = new Date().toISOString().split("T")[0];
    return task.dueDate < todayStr;
  };

  // Determine if task is due today
  const isDueToday = (task: Task) => {
    if (task.completed) return false;
    const todayStr = new Date().toISOString().split("T")[0];
    return task.dueDate === todayStr;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased p-4 sm:p-6 lg:p-8 relative" id="app-root">
      {/* Premium ambient decorative colored glow orbs in background */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-indigo-100/50 rounded-full blur-[120px] opacity-40 pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] bg-emerald-100/40 rounded-full blur-[120px] opacity-35 pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-[350px] h-[350px] bg-amber-100/50 rounded-full blur-[120px] opacity-45 pointer-events-none" />

      {/* Outer Layout Container */}
      <div className="relative max-w-7xl mx-auto z-10 flex flex-col gap-6">
        
        {/* Header Block matching the Bento Grid style */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2" id="main-header">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight italic font-display">Daily Flow</h1>
            <p className="text-slate-500 font-semibold uppercase text-xs tracking-widest mt-1">
              {new Date().toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              id="btn-add-task-header"
              onClick={handleOpenAddModal}
              className="bg-slate-900 hover:bg-slate-850 text-white px-6 py-3.5 rounded-2xl font-bold text-sm shadow-xl shadow-slate-300/40 hover:shadow-slate-400/40 active:scale-95 transition-all duration-150 cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Add New Task
            </button>
          </div>
        </header>

        {/* Main Bento Layout Grid */}
        <div className="grid grid-cols-12 gap-6 items-start">
          
          {/* Sidebar Block - Stats & Interactive Filter Widgets */}
          <aside className="col-span-12 lg:col-span-3 bg-white rounded-[32px] p-6 shadow-sm border border-slate-200/50 flex flex-col justify-between gap-6" id="bento-sidebar">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Dashboard</h3>
              
              {/* Daily completion progress block */}
              <div className="p-4 bg-slate-50 rounded-2xl mb-6 border border-slate-100/80">
                <div className="text-3xl font-black text-slate-900 font-display">{completionPercentage}%</div>
                <div className="text-xs font-semibold text-slate-500 mt-1">Daily Completion</div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${completionPercentage}%` }} 
                  />
                </div>
              </div>

              {/* Category selector navigation */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Categories</h4>
                
                <nav className="space-y-1" id="category-navigation">
                  <button
                    onClick={() => setCategoryFilter("All")}
                    className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all cursor-pointer text-left ${
                      categoryFilter === "All" 
                        ? "bg-slate-900 text-white shadow-sm" 
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs">All Tasks</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === "All" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}>
                      {totalTasksCount}
                    </span>
                  </button>
                  
                  <button
                    onClick={() => setCategoryFilter("School")}
                    className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all cursor-pointer text-left ${
                      categoryFilter === "School" 
                        ? "bg-indigo-600 text-white shadow-sm" 
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs">School</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === "School" ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-600"
                    }`}>
                      {schoolCount}
                    </span>
                  </button>

                  <button
                    onClick={() => setCategoryFilter("Work")}
                    className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all cursor-pointer text-left ${
                      categoryFilter === "Work" 
                        ? "bg-amber-500 text-white shadow-sm" 
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs">Work</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === "Work" ? "bg-white/20 text-white" : "bg-amber-50 text-amber-700"
                    }`}>
                      {workCount}
                    </span>
                  </button>

                  <button
                    onClick={() => setCategoryFilter("Home")}
                    className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all cursor-pointer text-left ${
                      categoryFilter === "Home" 
                        ? "bg-emerald-600 text-white shadow-sm" 
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs">Home</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === "Home" ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-700"
                    }`}>
                      {homeCount}
                    </span>
                  </button>
                </nav>
              </div>

              {/* Status selection widget */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Filter by Status</h4>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl text-[11px] font-semibold">
                  {(["All", "Active", "Completed"] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        statusFilter === status 
                          ? "bg-white text-slate-900 shadow-xs font-bold" 
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 mt-6 flex flex-col gap-2.5">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200/80 px-3 py-2 rounded-xl">
                <div className="flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[11px] font-bold text-emerald-800">Firestore Connected</span>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <button
                onClick={handleSeedSampleTasks}
                disabled={isSeeding}
                className="w-full text-[11px] font-bold text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/70 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSeeding ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                    Seeding Firestore...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Seed Sample Tasks to Database
                  </>
                )}
              </button>
            </div>
          </aside>

          {/* Right Column containing Controls and Tasks Bento Grid */}
          <div className="col-span-12 lg:col-span-9 flex flex-col gap-6">
            
            {/* Filter and search integrated bento element */}
            <div className="bg-white rounded-[24px] p-4 shadow-sm border border-slate-200/50 flex flex-col sm:flex-row gap-3 justify-between items-center" id="controls-section">
              {/* Search input with search icon */}
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                  id="input-task-search"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sorting option select drop list */}
              <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Sort by:</span>
                <div className="relative">
                  <select
                    id="select-sort-by"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="pl-3.5 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-bold hover:bg-slate-100/50 focus:outline-none cursor-pointer appearance-none"
                  >
                    <option value="dueDateAsc">Due Date: Soonest</option>
                    <option value="dueDateDesc">Due Date: Latest</option>
                    <option value="priority">Priority: Highest</option>
                    <option value="createdAt">Date Created</option>
                  </select>
                  <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Main grid containing tasks organized into diverse sizes */}
            <main className="grid grid-cols-12 gap-6" id="tasks-grid-section">
              {loading ? (
                <div className="col-span-12 bg-white border border-slate-200/50 rounded-[32px] p-16 text-center shadow-sm flex flex-col items-center justify-center my-6">
                  <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
                  <p className="text-slate-600 font-bold text-sm">Connecting to Firestore Database...</p>
                  <p className="text-slate-400 text-xs mt-1">Syncing your personal task items live</p>
                </div>
              ) : firebaseError ? (
                <div className="col-span-12 bg-rose-50 border border-rose-200 text-rose-800 rounded-[32px] p-8 text-center shadow-sm flex flex-col items-center justify-center my-6">
                  <AlertCircle className="w-10 h-10 text-rose-500 mb-2" />
                  <h3 className="text-base font-bold">Firestore Database Connection Issue</h3>
                  <p className="text-xs text-rose-600 max-w-md mt-1 mb-4">{firebaseError}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-xs cursor-pointer"
                  >
                    Retry Connection
                  </button>
                </div>
              ) : filteredTasks.length === 0 ? (
                /* Empty state container taking full width of grid */
                <motion.div 
                  id="empty-tasks-container"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="col-span-12 bg-white border border-slate-200/50 rounded-[32px] p-12 text-center shadow-sm flex flex-col items-center justify-center max-w-md mx-auto mt-6"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 mb-4 border border-dashed border-slate-200">
                    <Sparkles className="w-8 h-8 text-slate-350" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 font-display mb-1">No tasks in Firestore</h3>
                  <p className="text-slate-400 text-xs max-w-xs mb-6">
                    {tasks.length === 0 
                      ? "Your Firestore database is currently empty. Add a new task or seed sample data to populate it." 
                      : "No tasks match your current filter or search criteria."}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button 
                      id="btn-add-task-empty"
                      onClick={handleOpenAddModal}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      Create Fresh Task
                    </button>
                    {tasks.length === 0 && (
                      <button 
                        onClick={handleSeedSampleTasks}
                        disabled={isSeeding}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {isSeeding ? "Seeding..." : "Seed Sample Data"}
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filteredTasks.map((task, index) => {
                    const overdue = isOverdue(task);
                    const dueToday = isDueToday(task);

                    // A. First Item: Display as the HERO Featured Task Card
                    if (index === 0) {
                      return (
                        <motion.article
                          key={task.id}
                          layout
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.25 }}
                          className={`col-span-12 lg:col-span-8 min-h-[380px] relative group rounded-[32px] overflow-hidden shadow-xl border border-slate-200/40 bg-slate-950 text-white flex flex-col justify-end ${
                            task.completed ? "ring-2 ring-emerald-500/20" : overdue ? "ring-2 ring-rose-500/20" : ""
                          }`}
                          id={`task-card-hero-${task.id}`}
                        >
                          {/* Image background with modern styling overlays */}
                          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-950 to-indigo-950 overflow-hidden">
                            <img 
                              src={task.imageUrl} 
                              alt={task.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover opacity-60 group-hover:scale-[1.03] transition-transform duration-700"
                              id={`task-card-img-${task.id}`}
                            />
                            {/* Rich dark gradient for ultimate typography legibility */}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
                            {/* Visual grid texture overlay from Bento design */}
                            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
                          </div>

                          {/* Hero top row layout */}
                          <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-20">
                            <div className="flex gap-2">
                              <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                                task.category === "School" 
                                  ? "bg-indigo-600/30 border-indigo-400/40 text-indigo-100" 
                                  : task.category === "Work" 
                                    ? "bg-amber-500/30 border-amber-400/40 text-amber-100" 
                                    : "bg-emerald-600/30 border-emerald-400/40 text-emerald-100"
                              }`}>
                                {task.category}
                              </span>
                              
                              <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                                task.priority === "High"
                                  ? "bg-rose-500 text-white font-bold"
                                  : task.priority === "Medium"
                                    ? "bg-amber-400 text-slate-950 font-bold"
                                    : "bg-white/20 text-white font-semibold"
                              }`}>
                                {task.priority} Priority
                              </span>
                            </div>

                            {/* Actions overlay */}
                            <div className="flex gap-1">
                              <button
                                id={`btn-edit-task-hero-${task.id}`}
                                onClick={() => handleOpenEditModal(task)}
                                className="p-2 bg-white/10 hover:bg-white/25 backdrop-blur-xs rounded-xl text-white transition-colors cursor-pointer"
                                title="Edit Task"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-delete-task-hero-${task.id}`}
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-2 bg-rose-500/20 hover:bg-rose-500/40 backdrop-blur-xs rounded-xl text-rose-200 transition-colors cursor-pointer"
                                title="Delete Task"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Hero bottom information */}
                          <div className="relative p-6 sm:p-8 z-10 flex flex-col justify-between h-full pt-24">
                            <div></div>
                            <div>
                              {/* Due status banner */}
                              <div className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5 font-display">
                                <Calendar className="w-4 h-4" />
                                <span>
                                  {dueToday ? "Due Today" : overdue ? `Overdue • Due ${task.dueDate}` : `Due: ${task.dueDate}`}
                                </span>
                              </div>

                              {/* Title */}
                              <h2 
                                id={`task-title-hero-${task.id}`}
                                className={`text-white text-2xl sm:text-4xl font-extrabold leading-tight mb-3 font-display ${
                                  task.completed ? "line-through text-slate-350 font-medium" : ""
                                }`}
                              >
                                {task.title}
                              </h2>

                              {/* Description */}
                              <p className="text-indigo-100/70 text-sm line-clamp-2 max-w-xl mb-6 leading-relaxed">
                                {task.description || "No description provided."}
                              </p>

                              {/* Complete toggler block */}
                              <button
                                id={`btn-toggle-hero-status-${task.id}`}
                                onClick={() => handleToggleComplete(task.id)}
                                className={`w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md active:scale-98 ${
                                  task.completed 
                                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-950/10" 
                                    : "bg-white hover:bg-slate-50 text-slate-900 shadow-black/10"
                                }`}
                              >
                                {task.completed ? "✓ Completed! Reopen Task" : "Mark as Completed"}
                              </button>
                            </div>
                          </div>
                        </motion.article>
                      );
                    }

                    // B. Second and Third Items: Display as Smaller Bento Cards (Index 1 and 2)
                    if (index === 1 || index === 2) {
                      return (
                        <motion.article
                          key={task.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className={`col-span-12 md:col-span-6 lg:col-span-4 bg-white rounded-[32px] p-5 shadow-sm border border-slate-200/50 flex flex-col justify-between h-[360px] relative ${
                            task.completed ? "bg-slate-50/60 border-slate-200/30" : ""
                          }`}
                          id={`task-card-bento-${task.id}`}
                        >
                          {/* Bento miniature cover box */}
                          <div className="w-full h-24 bg-slate-100 rounded-2xl mb-4 relative overflow-hidden group">
                            <img 
                              src={task.imageUrl} 
                              alt={task.title}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${task.completed ? "grayscale-[30%] opacity-80" : ""}`}
                              id={`task-card-img-${task.id}`}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60" />
                            
                            {/* Priority label top right */}
                            <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-widest ${
                              task.priority === "High"
                                ? "bg-rose-500 text-white"
                                : task.priority === "Medium"
                                  ? "bg-amber-500 text-white"
                                  : "bg-slate-500 text-white"
                            }`}>
                              {task.priority}
                            </span>
                          </div>

                          <div className="flex-grow flex flex-col justify-between">
                            <div>
                              {/* Category header info */}
                              <div className="flex justify-between items-start mb-1.5 font-display">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                                  task.category === "School" 
                                    ? "text-indigo-600" 
                                    : task.category === "Work" 
                                      ? "text-amber-500" 
                                      : "text-emerald-600"
                                }`}>
                                  {task.category}
                                </span>
                                <span className="text-[10px] font-bold text-slate-400">
                                  {task.dueDate}
                                </span>
                              </div>

                              {/* Title */}
                              <h4 className={`text-sm font-extrabold text-slate-800 leading-snug line-clamp-2 font-display ${
                                task.completed ? "line-through text-slate-400 font-medium" : ""
                              }`}>
                                {task.title}
                              </h4>

                              {/* Description details */}
                              <p className={`text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed ${
                                task.completed ? "text-slate-400" : ""
                              }`}>
                                {task.description || "No description provided."}
                              </p>
                            </div>

                            {/* Bottom completion block & editing triggers */}
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                              <button
                                onClick={() => handleToggleComplete(task.id)}
                                className="flex items-center gap-1.5 cursor-pointer text-left focus:outline-none group/btn"
                              >
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                                  task.completed 
                                    ? "border-emerald-500 bg-emerald-500 text-white" 
                                    : "border-slate-300 group-hover/btn:border-slate-450"
                                }`}>
                                  {task.completed && (
                                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                                    </svg>
                                  )}
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${task.completed ? "text-emerald-600" : "text-slate-400"}`}>
                                  {task.completed ? "Completed" : "Pending"}
                                </span>
                              </button>

                              {/* Miniature buttons row */}
                              <div className="flex gap-0.5">
                                <button
                                  onClick={() => handleOpenEditModal(task)}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                          </div>
                        </motion.article>
                      );
                    }

                    // C. Subsequent Items: Display as Wide Horizontal Bento list rows (Index 3+)
                    return (
                      <motion.article
                        key={task.id}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.2 }}
                        className="col-span-12 bg-white rounded-[32px] p-4 shadow-sm border border-slate-200/50 flex flex-col sm:flex-row items-center justify-between gap-4"
                        id={`task-row-wide-${task.id}`}
                      >
                        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                          {/* Micro horizontal thumbnail */}
                          <div className="w-24 h-16 rounded-2xl bg-slate-100 overflow-hidden relative flex-shrink-0">
                            <img 
                              src={task.imageUrl} 
                              alt={task.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              id={`task-card-img-${task.id}`}
                            />
                            <div className="absolute inset-0 bg-slate-950/15" />
                          </div>

                          <div className="text-center sm:text-left">
                            <h4 className={`font-bold text-slate-800 text-base leading-snug line-clamp-1 font-display ${
                              task.completed ? "line-through text-slate-400 font-medium" : ""
                            }`}>
                              {task.title}
                            </h4>
                            <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 max-w-lg">
                              {task.description || "No description provided."}
                            </p>
                            
                            <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start items-center">
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                                task.category === "School" 
                                  ? "bg-indigo-50 text-indigo-600" 
                                  : task.category === "Work" 
                                    ? "bg-amber-50 text-amber-700" 
                                    : "bg-rose-50 text-rose-600"
                              }`}>
                                {task.category}
                              </span>
                              
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                                task.priority === "High" 
                                  ? "bg-rose-50 text-rose-600" 
                                  : task.priority === "Medium" 
                                    ? "bg-amber-50 text-amber-700" 
                                    : "bg-slate-50 text-slate-600"
                              }`}>
                                {task.priority} Priority
                              </span>

                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                                Due: {task.dueDate}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions block row right */}
                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2.5 sm:pt-0">
                          <div className="text-left sm:text-right font-display">
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Status</div>
                            <div className={`text-xs font-bold ${task.completed ? "text-emerald-600" : overdue ? "text-rose-600" : "text-slate-600"}`}>
                              {task.completed ? "✓ Completed" : overdue ? "Overdue" : "Pending"}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleToggleComplete(task.id)}
                              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                                task.completed 
                                  ? "border-emerald-500 bg-emerald-500 text-white shadow-sm" 
                                  : "border-slate-200 hover:bg-slate-50 text-slate-450 hover:text-slate-600"
                              }`}
                              title="Toggle Completion"
                            >
                              <Check className="w-4 h-4 stroke-[2.5]" />
                            </button>

                            <button
                              onClick={() => handleOpenEditModal(task)}
                              className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
                              title="Edit Task"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all cursor-pointer"
                              title="Delete Task"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              )}
            </main>

          </div>

        </div>

      </div>

      {/* Add / Edit Task Modal Form overlay styled with rounded-[32px] corners */}
      <AnimatePresence>
        {isModalOpen && (
          <div 
            id="modal-overlay"
            className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4"
          >
            {/* Dark glass backdrop layout */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            {/* Modal Body container matching bento roundness */}
            <motion.div
              id="modal-container"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              {/* Modal header */}
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between" id="modal-header">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-slate-100 text-slate-800 rounded-lg">
                    {editingTask ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">
                    {editingTask ? "Edit Your Task" : "Add Beautiful New Task"}
                  </h3>
                </div>
                <button
                  id="btn-close-modal"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form wrapper */}
              <form onSubmit={handleSaveTask} className="flex-1 overflow-y-auto" id="modal-form">
                <div className="p-6 space-y-6">
                  
                  {/* Task Title field */}
                  <div className="space-y-1.5" id="form-field-title">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">
                      Task Title *
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Finish chemistry project homework"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                      id="input-form-title"
                    />
                  </div>

                  {/* Category & Priority Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Category */}
                    <div className="space-y-1.5" id="form-field-category">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">
                        Category
                      </label>
                      <select
                        id="select-form-category"
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as CategoryType)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                      >
                        <option value="School">School Tasks</option>
                        <option value="Work">Work Tasks</option>
                        <option value="Home">Home Tasks</option>
                      </select>
                    </div>

                    {/* Priority */}
                    <div className="space-y-1.5" id="form-field-priority">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">
                        Priority Level
                      </label>
                      <select
                        id="select-form-priority"
                        value={formPriority}
                        onChange={(e) => setFormPriority(e.target.value as PriorityType)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                      >
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">High Priority</option>
                      </select>
                    </div>
                  </div>

                  {/* Due Date field */}
                  <div className="space-y-1.5" id="form-field-duedate">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">
                      Due Date *
                    </label>
                    <input 
                      type="date"
                      required
                      value={formDueDate}
                      onChange={(e) => setFormDueDate(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                      id="input-form-duedate"
                    />
                  </div>

                  {/* Description field */}
                  <div className="space-y-1.5" id="form-field-description">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">
                      Description & Details
                    </label>
                    <textarea 
                      placeholder="Add helpful notes, subtasks, links or details about this specific task..."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                      id="textarea-form-description"
                    />
                  </div>

                  {/* Picture / Thumbnail selection */}
                  <div className="space-y-3" id="form-field-picture-picker">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">
                        Task Cover Image *
                      </label>
                      <div className="flex bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => setCustomImageInput(false)}
                          className={`px-2 py-1 rounded-md cursor-pointer ${!customImageInput ? "bg-white text-slate-800 shadow-xs" : "text-slate-500"}`}
                        >
                          Choose Preset
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomImageInput(true)}
                          className={`px-2 py-1 rounded-md cursor-pointer ${customImageInput ? "bg-white text-slate-800 shadow-xs" : "text-slate-500"}`}
                        >
                          Custom URL
                        </button>
                      </div>
                    </div>

                    {!customImageInput ? (
                      /* Preset thumbnail grids */
                      <div className="space-y-3" id="preset-image-picker-panel">
                        <p className="text-[11px] text-slate-400 font-medium">
                          Select one of these professional, themed covers for your task:
                        </p>
                        
                        {/* Preset thumbnails grouping */}
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-32 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                          {PRESET_IMAGES.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setFormImageUrl(preset.url)}
                              className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all cursor-pointer group ${
                                formImageUrl === preset.url 
                                  ? "border-indigo-600 scale-95 shadow-md" 
                                  : "border-transparent hover:border-slate-300"
                              }`}
                              title={preset.label}
                            >
                              <img 
                                src={preset.url} 
                                alt={preset.label} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              {formImageUrl === preset.url && (
                                <div className="absolute inset-0 bg-indigo-600/20 flex items-center justify-center">
                                  <span className="p-0.5 bg-indigo-600 text-white rounded-full">
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  </span>
                                </div>
                              )}
                              {/* category indicator badge dot */}
                              <span className={`absolute bottom-1 right-1 w-2 h-2 rounded-full border border-white ${
                                preset.category === "School" 
                                  ? "bg-indigo-600" 
                                  : preset.category === "Work" 
                                    ? "bg-amber-500" 
                                    : "bg-emerald-600"
                              }`} />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      /* Custom photo URL box */
                      <div className="space-y-1.5" id="custom-image-url-box">
                        <input 
                          type="url"
                          placeholder="Paste custom image URL (e.g. https://images.unsplash.com/...)"
                          value={formImageUrl}
                          onChange={(e) => setFormImageUrl(e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                          id="input-form-image-url"
                        />
                        <p className="text-[10px] text-slate-400">
                          Tip: Use a high-quality direct link from Unsplash, Imgur, or Picsum.
                        </p>
                      </div>
                    )}

                    {/* Live Preview of cover image */}
                    {formImageUrl && (
                      <div className="mt-3" id="live-cover-preview">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                          Cover Image Preview:
                        </span>
                        <div className="relative h-28 rounded-xl overflow-hidden border border-slate-200/60 shadow-inner bg-slate-50">
                          <img 
                            src={formImageUrl} 
                            alt="Live Preview" 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            id="img-live-preview"
                            onError={(e) => {
                              // Fallback on broken image link
                              (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=600&q=80";
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
                            <span className="text-[10px] text-white bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded font-medium flex items-center gap-1">
                              <ImageIcon className="w-3 h-3" />
                              Ready cover thumbnail
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* Sticky action footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3" id="modal-footer">
                  <button
                    id="btn-cancel-task"
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-700 text-xs font-bold uppercase tracking-widest hover:bg-slate-100/60 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-submit-task"
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-sm transition-all cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving to Firestore...
                      </>
                    ) : editingTask ? (
                      "Save Changes"
                    ) : (
                      "Create Task"
                    )}
                  </button>
                </div>
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
