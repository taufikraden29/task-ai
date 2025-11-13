import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Check, ChevronDown, ChevronUp, Play, Pause, RotateCcw, Settings, Moon, Sun, Sparkles, Zap } from 'lucide-react';

// ==================== STORAGE HOOK ====================
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('Storage error:', error);
    }
  };

  return [storedValue, setValue];
};

// ==================== CONFETTI ANIMATION ====================
function Confetti() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const emojis = ['🎉', '✨', '🚀', '⭐', '💫', '🎊'];

    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -10,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * 3 + 2,
        life: 1,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        size: Math.random() * 20 + 15,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, i) => {
        p.y += p.vy;
        p.x += p.vx;
        p.life -= 0.015;
        p.vy += 0.1;

        ctx.globalAlpha = p.life;
        ctx.font = `${p.size}px Arial`;
        ctx.fillText(p.emoji, p.x, p.y);
      });

      if (particles.some(p => p.life > 0)) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 9999 }}
    />
  );
}

// ==================== MAIN APP ====================
export default function TaskManager() {
  const [tasks, setTasks] = useLocalStorage('tasks', []);
  const [stats, setStats] = useLocalStorage('stats', { totalCompleted: 0, totalPomodoros: 0 });
  const [newTaskText, setNewTaskText] = useState('');
  const [expandedItems, setExpandedItems] = useState({});
  const [pomodoroTask, setPomodoroTask] = useState(null);
  const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  // Add main task
  const addTask = () => {
    if (newTaskText.trim()) {
      const newTask = {
        id: Date.now(),
        title: newTaskText,
        completed: false,
        children: [],
        priority,
        dueDate,
        createdAt: new Date().toISOString(),
        level: 0,
      };
      setTasks([...tasks, newTask]);
      setNewTaskText('');
      setPriority('medium');
      setDueDate('');
    }
  };

  // Add child task
  const addChildTask = (parentId, childText, parentLevel = 0) => {
    if (childText.trim()) {
      const addToParent = (taskList) => {
        return taskList.map(task => {
          if (task.id === parentId) {
            return {
              ...task,
              children: [
                ...task.children,
                {
                  id: Date.now(),
                  title: childText,
                  completed: false,
                  children: [],
                  priority: 'medium',
                  dueDate: '',
                  createdAt: new Date().toISOString(),
                  level: parentLevel + 1,
                }
              ]
            };
          }
          if (task.children && task.children.length > 0) {
            return { ...task, children: addToParent(task.children) };
          }
          return task;
        });
      };
      setTasks(addToParent(tasks));
    }
  };

  // Delete task
  const deleteTask = (id) => {
    const deleteFromList = (taskList) => {
      return taskList
        .filter(task => task.id !== id)
        .map(task => ({
          ...task,
          children: deleteFromList(task.children)
        }));
    };
    setTasks(deleteFromList(tasks));
  };

  // Toggle task completion
  const toggleTask = (id) => {
    const toggleInList = (taskList) => {
      return taskList.map(task => {
        if (task.id === id) {
          const completed = !task.completed;
          if (completed) {
            setStats(prev => ({
              ...prev,
              totalCompleted: prev.totalCompleted + 1,
            }));
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 2000);
          }
          return { ...task, completed };
        }
        if (task.children && task.children.length > 0) {
          return { ...task, children: toggleInList(task.children) };
        }
        return task;
      });
    };
    setTasks(toggleInList(tasks));
  };

  // Rename task
  const renameTask = (id, newTitle) => {
    const renameInList = (taskList) => {
      return taskList.map(task => {
        if (task.id === id) {
          return { ...task, title: newTitle };
        }
        if (task.children && task.children.length > 0) {
          return { ...task, children: renameInList(task.children) };
        }
        return task;
      });
    };
    setTasks(renameInList(tasks));
  };

  // Toggle expand
  const toggleExpand = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const countCompleted = (taskList) => {
    let count = 0;
    if (!taskList || !Array.isArray(taskList)) return count;
    taskList.forEach(task => {
      if (task.completed) count++;
      if (task.children && Array.isArray(task.children) && task.children.length > 0) {
        count += countCompleted(task.children);
      }
    });
    return count;
  };

  const countTotal = (taskList) => {
    let count = 0;
    if (!taskList || !Array.isArray(taskList)) return count;
    taskList.forEach(task => {
      count++;
      if (task.children && Array.isArray(task.children) && task.children.length > 0) {
        count += countTotal(task.children);
      }
    });
    return count;
  };

  const completedCount = countCompleted(tasks);
  const totalCount = countTotal(tasks);

  const bgClass = darkMode
    ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900'
    : 'bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100';

  const cardClass = darkMode ? 'bg-gray-800' : 'bg-white';

  return (
    <div className={`min-h-screen ${bgClass} p-6 transition-all duration-300`}>
      {showConfetti && <Confetti />}

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-5xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                ✨ Task Master Pro
              </h1>
              <span className="text-3xl animate-bounce">🚀</span>
            </div>
            <p className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              🎯 {completedCount}/{totalCount} tugas selesai • Total ✓: {stats.totalCompleted}
            </p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${darkMode
                ? 'bg-yellow-400/20 text-yellow-300 hover:bg-yellow-400/30'
                : 'bg-purple-200 text-purple-700 hover:bg-purple-300'
              }`}
          >
            {darkMode ? <Sun size={28} /> : <Moon size={28} />}
          </button>
        </div>

        {/* Animated Progress Bar */}
        <div className={`${cardClass} rounded-2xl p-6 shadow-lg mb-6 border-2 ${darkMode ? 'border-purple-500/30' : 'border-purple-200'} transform transition-all hover:scale-105`}>
          <div className="flex justify-between items-center mb-3">
            <span className="text-lg font-bold">📊 Progress</span>
            <span className="text-2xl font-mono font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
            </span>
          </div>
          <div className={`w-full rounded-full h-4 overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-purple-200'} shadow-inner`}>
            <div
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 h-4 rounded-full transition-all duration-500 shadow-lg"
              style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className={`${cardClass} rounded-2xl p-4 shadow-lg border-2 ${darkMode ? 'border-green-500/30' : 'border-green-200'} transform transition-all hover:scale-105`}>
            <div className="text-3xl mb-2">✅</div>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Selesai Hari Ini</p>
            <p className="text-3xl font-bold text-green-500">{stats.totalCompleted}</p>
          </div>

          <div className={`${cardClass} rounded-2xl p-4 shadow-lg border-2 ${darkMode ? 'border-orange-500/30' : 'border-orange-200'} transform transition-all hover:scale-105`}>
            <div className="text-3xl mb-2">🍅</div>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Pomodoro</p>
            <p className="text-3xl font-bold text-orange-500">{stats.totalPomodoros}</p>
          </div>
        </div>

        {/* Pomodoro Section */}
        <PomodoroSection
          task={pomodoroTask}
          onTaskSelect={setPomodoroTask}
          tasks={tasks}
          onCompletePomodo={() => setStats(prev => ({ ...prev, totalPomodoros: prev.totalPomodoros + 1 }))}
          darkMode={darkMode}
          cardClass={cardClass}
        />

        {/* Add Task Input */}
        <div className={`${cardClass} rounded-2xl p-6 shadow-lg mb-6 border-2 ${darkMode ? 'border-blue-500/30' : 'border-blue-200'} transform transition-all`}>
          <div className="space-y-3">
            <label className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="text-purple-500" size={20} />
              Tambah Task Baru
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
                placeholder="✨ Ketik task impian Anda..."
                className={`flex-1 px-4 py-3 rounded-xl border-2 focus:outline-none transition-all transform focus:scale-105 ${darkMode
                    ? 'bg-gray-700 border-blue-500/50 text-white placeholder-gray-400 focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/50'
                    : 'bg-white border-blue-200 text-gray-900 focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/50'
                  }`}
              />
              <button
                onClick={addTask}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all hover:scale-110 transform flex items-center gap-2 font-bold text-lg active:scale-95"
              >
                <Plus size={24} /> Buat!
              </button>
            </div>

            <div className="flex gap-2 flex-wrap">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={`px-4 py-2 rounded-lg border-2 text-sm font-bold transition-all ${darkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300'
                  }`}
              >
                <option value="low">🟢 Priority: Low</option>
                <option value="medium">🟡 Priority: Medium</option>
                <option value="high">🔴 Priority: High</option>
              </select>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`px-4 py-2 rounded-lg border-2 text-sm font-bold transition-all ${darkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300'
                  }`}
              />
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className={`text-center py-16 rounded-2xl ${darkMode ? 'bg-gray-800/50' : 'bg-white/50'} border-2 border-dashed ${darkMode ? 'border-gray-700' : 'border-purple-300'}`}>
              <p className="text-5xl mb-4">🎨</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Mari mulai petualangan!
              </p>
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-2`}>
                Buat task pertama Anda sekarang ✨
              </p>
            </div>
          ) : (
            tasks.map((task, index) => (
              <div key={task.id} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <TaskCard
                  task={task}
                  isExpanded={expandedItems[task.id]}
                  onToggleExpand={() => toggleExpand(task.id)}
                  onToggle={() => toggleTask(task.id)}
                  onDelete={() => deleteTask(task.id)}
                  onAddChild={addChildTask}
                  onRename={renameTask}
                  onSelectPomodoro={() => setPomodoroTask(task)}
                  darkMode={darkMode}
                  cardClass={cardClass}
                  expandedItems={expandedItems}
                  toggleExpand={toggleExpand}
                />
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-soft {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }

        .animate-bounce {
          animation: bounce-soft 2s infinite;
        }
      `}</style>
    </div>
  );
}

// ==================== RECURSIVE TASK CARD ====================
function TaskCard({
  task,
  isExpanded,
  onToggleExpand,
  onToggle,
  onDelete,
  onAddChild,
  onRename,
  onSelectPomodoro,
  darkMode,
  cardClass,
  expandedItems,
  toggleExpand,
}) {
  const [newChildText, setNewChildText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.title);

  const handleAddChild = () => {
    if (newChildText.trim()) {
      onAddChild(task.id, newChildText, task.level);
      setNewChildText('');
    }
  };

  const handleRename = () => {
    if (editText.trim()) {
      onRename(task.id, editText);
      setIsEditing(false);
    }
  };

  const countCompleted = (taskList) => {
    let count = 0;
    if (!taskList || !Array.isArray(taskList)) return count;
    taskList.forEach(t => {
      if (t.completed) count++;
      if (t.children && Array.isArray(t.children) && t.children.length > 0) {
        count += countCompleted(t.children);
      }
    });
    return count;
  };

  const countTotal = (taskList) => {
    let count = 0;
    if (!taskList || !Array.isArray(taskList)) return count;
    taskList.forEach(t => {
      count++;
      if (t.children && Array.isArray(t.children) && t.children.length > 0) {
        count += countTotal(t.children);
      }
    });
    return count;
  };

  const childCompleted = task.children ? countCompleted(task.children) : 0;
  const childTotal = task.children ? countTotal(task.children) : 0;

  const getPriorityEmoji = (p) => {
    switch (p) {
      case 'high': return '🔥';
      case 'medium': return '⚡';
      case 'low': return '🌱';
      default: return '✨';
    }
  };

  const getPriorityColor = (p) => {
    switch (p) {
      case 'high': return darkMode ? 'border-red-500/50 bg-red-500/10' : 'border-red-300 bg-red-50';
      case 'medium': return darkMode ? 'border-yellow-500/50 bg-yellow-500/10' : 'border-yellow-300 bg-yellow-50';
      case 'low': return darkMode ? 'border-green-500/50 bg-green-500/10' : 'border-green-300 bg-green-50';
      default: return darkMode ? 'border-blue-500/30 bg-blue-500/5' : 'border-blue-200 bg-blue-50';
    }
  };

  return (
    <div className={`${cardClass} rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all transform hover:scale-102 border-l-4 border-b-4 ${getPriorityColor(task.priority)}`}>
      {/* Task Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggle}
          className={`flex-shrink-0 w-8 h-8 rounded-full border-3 flex items-center justify-center transition-all transform hover:scale-110 active:scale-95 ${task.completed
              ? 'bg-gradient-to-r from-green-400 to-green-500 border-green-600 shadow-lg'
              : darkMode
                ? 'border-gray-600 hover:border-blue-400 hover:bg-blue-500/20'
                : 'border-purple-400 hover:border-purple-600 hover:bg-purple-100'
            }`}
        >
          {task.completed && <Check size={18} className="text-white font-bold" />}
        </button>

        <div className="flex-1">
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleRename}
              onKeyPress={(e) => e.key === 'Enter' && handleRename()}
              autoFocus
              className={`w-full px-3 py-2 rounded-lg border-2 focus:outline-none text-lg font-bold ${darkMode
                  ? 'bg-gray-700 border-blue-500 text-white'
                  : 'bg-white border-blue-500'
                }`}
            />
          ) : (
            <span
              onClick={() => setIsEditing(true)}
              className={`text-xl font-bold transition-all block cursor-pointer hover:opacity-70 select-none ${task.completed
                  ? darkMode ? 'text-gray-500 line-through' : 'text-gray-400 line-through'
                  : ''
                }`}
            >
              {task.title}
            </span>
          )}

          <div className="flex gap-2 mt-2 text-xs flex-wrap">
            {task.priority && (
              <span className="px-2 py-1 rounded-full font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                {getPriorityEmoji(task.priority)} {task.priority.toUpperCase()}
              </span>
            )}
            {task.dueDate && (
              <span className={`px-2 py-1 rounded-full font-bold ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-blue-100 text-blue-700'
                }`}>
                📅 {new Date(task.dueDate).toLocaleDateString('id-ID')}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {task.children && task.children.length > 0 && (
            <>
              <button
                onClick={() => toggleExpand(task.id)}
                className={`p-2 rounded-lg transition-all transform hover:scale-110 active:scale-95 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-purple-200'}`}
              >
                {expandedItems[task.id] ? (
                  <ChevronUp size={24} className="text-purple-500" />
                ) : (
                  <ChevronDown size={24} className="text-purple-500" />
                )}
              </button>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${darkMode ? 'bg-purple-700/50 text-purple-300' : 'bg-purple-200 text-purple-700'}`}>
                {childCompleted}/{childTotal}
              </span>
            </>
          )}

          {!task.children || task.children.length === 0 && (
            <button
              onClick={() => {
                toggleExpand(task.id);
                setNewChildText('');
              }}
              className={`px-3 py-2 rounded-lg transition-all transform hover:scale-110 active:scale-95 font-bold flex items-center gap-1 ${darkMode
                  ? 'bg-blue-600/30 text-blue-300 hover:bg-blue-600/50'
                  : 'bg-blue-200 text-blue-700 hover:bg-blue-300'
                }`}
              title="Tambah subtask"
            >
              <Plus size={18} />
            </button>
          )}

          <button
            onClick={() => onSelectPomodoro()}
            className={`p-2 rounded-lg transition-all transform hover:scale-110 active:scale-95 ${darkMode ? 'hover:bg-yellow-500/20 text-yellow-400' : 'hover:bg-yellow-200 text-yellow-600'}`}
            title="Start Pomodoro"
          >
            <Play size={20} />
          </button>

          <button
            onClick={onDelete}
            className={`p-2 rounded-lg transition-all transform hover:scale-110 active:scale-95 ${darkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-200 text-red-600'}`}
            title="Hapus"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {/* Animated Children */}
      {isExpanded && (
        <div className={`mt-5 pt-4 border-t-2 ${darkMode ? 'border-gray-700' : 'border-purple-200'} space-y-3 animate-fade-in`}>
          {task.children && task.children.length > 0 && task.children.map(child => (
            <div key={child.id} className="ml-4 pl-4 border-l-2 border-purple-400/50">
              <TaskCard
                task={child}
                isExpanded={expandedItems[child.id]}
                onToggleExpand={() => toggleExpand(child.id)}
                onToggle={() => onToggle(child.id)}
                onDelete={() => onDelete(child.id)}
                onAddChild={onAddChild}
                onRename={onRename}
                onSelectPomodoro={() => onSelectPomodoro(child)}
                darkMode={darkMode}
                cardClass={cardClass}
                expandedItems={expandedItems}
                toggleExpand={toggleExpand}
              />
            </div>
          ))}

          {/* Add Subtask Input */}
          <div className="flex gap-2 mt-4">
            <input
              type="text"
              value={newChildText}
              onChange={(e) => setNewChildText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddChild()}
              placeholder="✨ Ketik subtask baru..."
              autoFocus
              className={`flex-1 px-4 py-2 text-sm border-2 rounded-lg focus:outline-none transition-all transform focus:scale-105 ${darkMode
                  ? 'bg-gray-700 border-blue-500/50 text-white placeholder-gray-400 focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/50'
                  : 'bg-white border-blue-300 focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/50'
                }`}
            />
            <button
              onClick={handleAddChild}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all transform hover:scale-110 active:scale-95 font-bold"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== POMODORO COMPONENT ====================
function PomodoroSection({ task, onTaskSelect, tasks, onCompletePomodo, darkMode, cardClass }) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [isWorkSession, setIsWorkSession] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);

            if (isWorkSession) {
              setSessionsCompleted(prev => prev + 1);
              onCompletePomodo();
              setIsWorkSession(false);
              return breakDuration * 60;
            } else {
              setIsWorkSession(true);
              return workDuration * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isWorkSession, workDuration, breakDuration, onCompletePomodo]);

  const handleToggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(workDuration * 60);
    setIsWorkSession(true);
    setSessionsCompleted(0);
  };

  const handleWorkDurationChange = (value) => {
    setWorkDuration(value);
    if (!isRunning) {
      setTimeLeft(value * 60);
      setIsWorkSession(true);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getAllTasks = (taskList) => {
    let result = [];
    if (!taskList || !Array.isArray(taskList)) return result;
    taskList.forEach(task => {
      result.push(task);
      if (task.children && Array.isArray(task.children) && task.children.length > 0) {
        result = result.concat(getAllTasks(task.children));
      }
    });
    return result;
  };

  const allTasks = getAllTasks(tasks);

  return (
    <div className={`${cardClass} rounded-2xl p-6 shadow-lg mb-6 border-2 ${darkMode ? 'border-orange-700/50' : 'border-orange-200'} transform transition-all hover:scale-105`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-3xl font-black">🍅 Pomodoro Timer</h2>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`p-3 rounded-lg transition-all transform hover:scale-110 active:scale-95 ${darkMode ? 'hover:bg-gray-700 text-orange-400' : 'hover:bg-orange-200 text-orange-600'}`}
        >
          <Settings size={24} />
        </button>
      </div>

      {showSettings && (
        <div className={`mb-4 p-4 rounded-lg space-y-4 ${darkMode ? 'bg-gray-700' : 'bg-orange-100'} animate-fade-in`}>
          <div>
            <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : ''}`}>
              ⏱️ Waktu kerja: {workDuration} menit
            </label>
            <input
              type="range"
              min="1"
              max="60"
              value={workDuration}
              onChange={(e) => handleWorkDurationChange(Number(e.target.value))}
              disabled={isRunning}
              className="w-full"
            />
          </div>
          <div>
            <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : ''}`}>
              ☕ Waktu istirahat: {breakDuration} menit
            </label>
            <input
              type="range"
              min="1"
              max="30"
              value={breakDuration}
              onChange={(e) => setBreakDuration(Number(e.target.value))}
              disabled={isRunning}
              className="w-full"
            />
          </div>
          <div className={`p-3 rounded-lg text-sm font-bold ${darkMode ? 'bg-gray-600 text-gray-300' : 'bg-white text-orange-700'}`}>
            ✨ Session selesai hari ini: <span className="text-lg">{sessionsCompleted}</span>
          </div>
        </div>
      )}

      <div className="mb-4">
        <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : ''}`}>
          📌 Pilih task untuk dikerjakan:
        </label>
        <select
          value={task?.id || ''}
          onChange={(e) => {
            const selectedTask = allTasks.find(t => t.id === Number(e.target.value));
            onTaskSelect(selectedTask || null);
          }}
          className={`w-full px-4 py-2 border-2 rounded-lg focus:outline-none font-bold transition-all ${darkMode
              ? 'bg-gray-700 border-gray-600 text-white focus:border-orange-500'
              : 'bg-white border-orange-300 focus:border-orange-500'
            }`}
        >
          <option value="">Tidak ada task dipilih</option>
          {allTasks.map(t => (
            <option key={t.id} value={t.id}>
              {'  '.repeat(t.level)} {t.title}
            </option>
          ))}
        </select>
        {task && (
          <p className={`text-sm mt-2 font-bold ${darkMode ? 'text-green-400' : 'text-green-700'}`}>
            ✅ Task: <span>{task.title}</span>
          </p>
        )}
      </div>

      <div className="text-center mb-6 p-6 rounded-xl bg-gradient-to-r from-orange-400/20 to-red-400/20">
        <div className="text-7xl font-black font-mono mb-3">
          {formatTime(timeLeft)}
        </div>
        <div className={`text-2xl font-bold ${isWorkSession ? 'text-orange-600' : 'text-green-600'}`}>
          {isWorkSession ? '⏰ WAKTU KERJA!' : '☕ WAKTU ISTIRAHAT!'}
        </div>
      </div>

      <div className="flex gap-3 justify-center">
        <button
          onClick={handleToggleTimer}
          className={`px-8 py-4 rounded-xl font-bold flex items-center gap-2 transition-all transform hover:scale-110 active:scale-95 text-white text-lg shadow-lg ${isRunning
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:shadow-red-500/50'
              : 'bg-gradient-to-r from-green-500 to-green-600 hover:shadow-green-500/50'
            }`}
        >
          {isRunning ? <Pause size={24} /> : <Play size={24} />}
          {isRunning ? 'PAUSE' : 'MULAI'}
        </button>
        <button
          onClick={handleReset}
          className={`px-8 py-4 rounded-xl font-bold flex items-center gap-2 transition-all transform hover:scale-110 active:scale-95 text-white text-lg shadow-lg ${darkMode
              ? 'bg-gradient-to-r from-gray-600 to-gray-700 hover:shadow-gray-600/50'
              : 'bg-gradient-to-r from-gray-400 to-gray-500 hover:shadow-gray-400/50'
            }`}
        >
          <RotateCcw size={24} /> RESET
        </button>
      </div>
    </div>
  );
}