import React, { useState, useEffect } from 'react';
import Board from './components/kanban/Board';
import { translations } from './utils/languages';

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('zenLang') || 'es');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('zenDark') === 'true');
  
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('zenCurrentUser');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState('login');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [tasks, setTasks] = useState([
    { 
      id: '1', 
      title: 'Diseñar interfaz ZenTask', 
      description: 'Crear el boceto inicial en Figma.', 
      status: 'todo', 
      priority: 'alta',
      dueDate: new Date().toISOString().split('T')[0],
      checklist: [
        { id: 'sub-1', text: 'Elegir paleta de colores', completed: true },
        { id: 'sub-2', text: 'Diseñar el modal de detalle', completed: false }
      ]
    }
  ]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [quote, setQuote] = useState('');

  const [formChecklist, setFormChecklist] = useState([]);
  
  // NUEVO ESTADO: Controla si el modal de detalle está en modo lectura o modo edición
  const [isEditingTask, setIsEditingTask] = useState(false);

  const t = translations[lang];
  const maxDateString = `${new Date().getFullYear()}-12-31`;

  useEffect(() => {
    const day = new Date().getDate();
    if (t && t.zenQuotes) {
      setQuote(t.zenQuotes[day % t.zenQuotes.length]);
    }
  }, [lang, t]);

  useEffect(() => {
    localStorage.setItem('zenLang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('zenDark', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addTask = (newTask) => {
    setTasks([...tasks, { 
      ...newTask, 
      id: Date.now().toString(), 
      status: 'todo'
    }]);
    setIsFormOpen(false);
    setFormChecklist([]); 
  };

  const updateTask = (id, updatedFields) => {
    setTasks(prevTasks => {
      const stateUpdated = prevTasks.map(task => task.id === id ? { ...task, ...updatedFields } : task);
      if (selectedTask && selectedTask.id === id) {
        const found = stateUpdated.find(t => t.id === id);
        setSelectedTask(found); 
      }
      return stateUpdated;
    });
  };

  const deleteTask = (id) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
    setSelectedTask(null); 
    setIsEditingTask(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('zenCurrentUser');
  };

  const handleRegister = (userData) => {
    localStorage.setItem(`user_${userData.username}`, JSON.stringify(userData));
    setCurrentUser(userData);
    localStorage.setItem('zenCurrentUser', JSON.stringify(userData));
    if (userData.preferredLang) setLang(userData.preferredLang);
    setIsAuthOpen(false);
  };

  const handleLogin = (username, password) => {
    const savedUser = localStorage.getItem(`user_${username}`);
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      if (parsedUser.password === password) {
        setCurrentUser(parsedUser);
        localStorage.setItem('zenCurrentUser', JSON.stringify(parsedUser));
        if (parsedUser.preferredLang) setLang(parsedUser.preferredLang);
        setIsAuthOpen(false);
        return true;
      }
    }
    return false;
  };

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* HEADER */}
      <header className={`border-b sticky top-0 z-10 transition-colors duration-200 ${
        darkMode ? 'bg-slate-900 border-slate-800 shadow-md' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              Z
            </div>
            <h1 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {t?.logo || 'ZenTask'}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 p-1 rounded-xl border ${
              darkMode ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-100/80 border-slate-200'
            }`}>
              <div className="relative">
                <select 
                  value={lang} 
                  onChange={(e) => setLang(e.target.value)}
                  className={`text-xs font-semibold pl-2.5 pr-6 py-1.5 rounded-lg cursor-pointer focus:outline-none appearance-none transition-colors ${
                    darkMode ? 'bg-transparent text-slate-200 hover:text-white' : 'bg-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <option value="es" className={darkMode ? 'bg-slate-900' : 'bg-white'}>ES</option>
                  <option value="en" className={darkMode ? 'bg-slate-900' : 'bg-white'}>EN</option>
                  <option value="it" className={darkMode ? 'bg-slate-900' : 'bg-white'}>IT</option>
                </select>
                <span className="absolute right-2 top-2 text-[8px] opacity-40 pointer-events-none">▼</span>
              </div>

              <button 
                onClick={() => setDarkMode(!darkMode)} 
                className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs transition-all ${
                  darkMode ? 'bg-slate-700 text-amber-400 shadow-2xs' : 'bg-white text-slate-600 shadow-2xs border border-slate-200/40'
                }`}
                title={darkMode ? 'Modo Claro' : 'Modo Oscuro'}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>

            <div className={`h-6 w-[1px] ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />

            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold uppercase shadow-2xs">
                  {currentUser.firstName?.[0] || 'U'}{currentUser.lastName?.[0] || 'P'}
                </div>

                <button 
                  onClick={handleLogout} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                    darkMode 
                      ? 'border-slate-800 bg-slate-900 text-rose-400 hover:bg-rose-950/20 hover:border-rose-900/50' 
                      : 'border-slate-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200'
                  }`}
                  title={t?.logout}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span className="hidden sm:inline">{lang === 'es' ? 'Salir' : lang === 'it' ? 'Esci' : 'Exit'}</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { setAuthMode('login'); setIsAuthOpen(true); }} 
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
              >
                {t?.login || 'Login'}
              </button>
            )}
          </div>

        </div>
      </header>

      {/* TABLERO KANBAN */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {quote && (
          <p className="text-xs italic text-center mb-6 opacity-60">
            "{quote}"
          </p>
        )}
        
        <Board 
          tasks={tasks} 
          lang={lang}
          darkMode={darkMode}
          onTaskClick={setSelectedTask} 
          onUpdateTask={updateTask} 
          onOpenAddTask={() => setIsFormOpen(true)} 
        />
      </main>

      {/* ========================================================= */}
      {/* MODAL: NUEVA TAREA                                        */}
      {/* ========================================================= */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className={`w-full max-w-md p-6 rounded-2xl border shadow-xl transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold tracking-tight">
                {lang === 'es' ? 'Crear Nueva Tarea' : lang === 'it' ? 'Crea Nuova Attività' : 'Create New Task'}
              </h3>
              <button onClick={() => { setIsFormOpen(false); setFormChecklist([]); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg">✕</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              addTask({
                title: formData.get('title'),
                description: formData.get('description'),
                priority: formData.get('priority'),
                dueDate: formData.get('dueDate'),
                checklist: formChecklist 
              });
            }} className="space-y-4">
              
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  {lang === 'es' ? 'Título' : lang === 'it' ? 'Titolo' : 'Title'}
                </label>
                <input required type="text" name="title" className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:border-indigo-500 bg-transparent ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  {lang === 'es' ? 'Descripción' : lang === 'it' ? 'Descrizione' : 'Description'}
                </label>
                <textarea name="description" rows="2" className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:border-indigo-500 bg-transparent resize-none ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}></textarea>
              </div>

              <div className="space-y-2 pt-0.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {lang === 'es' ? 'Subtareas iniciales' : lang === 'it' ? 'Sotto-attività' : 'Subtasks'}
                </label>
                
                <div className="max-h-24 overflow-y-auto space-y-1.5 empty:hidden pr-1">
                  {formChecklist.map((item) => (
                    <div key={item.id} className={`flex items-center justify-between p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                      <span className="truncate pr-4">📋 {item.text}</span>
                      <button type="button" onClick={() => setFormChecklist(formChecklist.filter(i => i.id !== item.id))} className="text-rose-500 hover:text-rose-700 font-bold px-1">✕</button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input 
                    type="text" 
                    id="newFormSubtaskInput"
                    placeholder={lang === 'es' ? 'Escribe una subtarea...' : lang === 'it' ? 'Aggiungi elemento...' : 'Add item...'} 
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = e.target.value.trim();
                        if (val) {
                          setFormChecklist([...formChecklist, { id: Date.now().toString(), text: val, completed: false }]);
                          e.target.value = '';
                        }
                      }
                    }}
                    className={`flex-1 px-3 py-1.5 border rounded-xl text-xs bg-transparent focus:outline-none focus:border-indigo-500 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} 
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      const input = document.getElementById('newFormSubtaskInput');
                      if (input && input.value.trim()) {
                        setFormChecklist([...formChecklist, { id: Date.now().toString(), text: input.value.trim(), completed: false }]);
                        input.value = '';
                      }
                    }}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border dark:border-slate-700/60 font-bold rounded-xl text-xs hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 transition-colors"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {lang === 'es' ? 'Prioridad' : lang === 'it' ? 'Priorità' : 'Priority'}
                  </label>
                  <select name="priority" defaultValue="media" className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:border-indigo-500 bg-transparent ${darkMode ? 'border-slate-800 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                    <option value="baja" className={darkMode ? 'bg-slate-900' : 'bg-white'}>{lang === 'es' ? 'Baja' : lang === 'it' ? 'Bassa' : 'Low'}</option>
                    <option value="media" className={darkMode ? 'bg-slate-900' : 'bg-white'}>{lang === 'es' ? 'Media' : lang === 'it' ? 'Media' : 'Medium'}</option>
                    <option value="alta" className={darkMode ? 'bg-slate-900' : 'bg-white'}>{lang === 'es' ? 'Alta' : lang === 'it' ? 'Alta' : 'High'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {lang === 'es' ? 'Vencimiento' : lang === 'it' ? 'Scadenza' : 'Due Date'}
                  </label>
                  <input type="date" name="dueDate" max={maxDateString} className={`w-full p-2 rounded-xl border text-sm focus:outline-none focus:border-indigo-500 bg-transparent ${darkMode ? 'border-slate-800 text-slate-200' : 'border-slate-200 text-slate-700'}`} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t dark:border-slate-800">
                <button type="button" onClick={() => { setIsFormOpen(false); setFormChecklist([]); }} className={`px-4 py-2 text-xs font-semibold rounded-xl border ${darkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}>
                  {lang === 'es' ? 'Cancelar' : lang === 'it' ? 'Annulla' : 'Cancel'}
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
                  {lang === 'es' ? 'Guardar Tarea' : lang === 'it' ? 'Salva Attività' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DETALLE Y EDICIÓN COMPLETA DE TAREA                 */}
      {/* ========================================================= */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className={`w-full max-w-md p-6 rounded-2xl border shadow-xl transition-all space-y-4 ${
            darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
          }`}>
            
            {/* ENCABEZADO COMÚN DEL MODAL */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    selectedTask.priority === 'alta' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                    selectedTask.priority === 'media' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                  }`}>
                    {selectedTask.priority}
                  </span>
                  {selectedTask.dueDate && (
                    <span className="text-[10px] text-slate-400 font-medium">
                      🗓️ {selectedTask.dueDate}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => { setSelectedTask(null); setIsEditingTask(false); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg">✕</button>
            </div>

            {/* VISTA 1: MODO EDICIÓN COMPLETA (SÓLO SI ESTÁ LOGUEADO e isEditingTask ES TRUE) */}
            {currentUser && isEditingTask ? (
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                updateTask(selectedTask.id, {
                  title: formData.get('title'),
                  description: formData.get('description'),
                  priority: formData.get('priority'),
                  dueDate: formData.get('dueDate')
                });
                setIsEditingTask(false); // Cierra el formulario volviendo a modo vista
              }} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Título</label>
                  <input required type="text" name="title" defaultValue={selectedTask.title} className={`w-full p-2 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 bg-transparent ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Descripción</label>
                  <textarea name="description" rows="2" defaultValue={selectedTask.description} className={`w-full p-2 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 bg-transparent resize-none ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}></textarea>
                </div>

                {/* MODIFICAR Y ELIMINAR SUBTAREAS EXISTENTES INLINE */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Editar Subtareas</label>
                  <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                    {selectedTask.checklist && selectedTask.checklist.length > 0 ? (
                      selectedTask.checklist.map((sub) => (
                        <div key={sub.id} className={`flex items-center gap-2 p-1.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-800/20 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                          <input 
                            type="text" 
                            defaultValue={sub.text}
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              if (val && val !== sub.text) {
                                const updatedCheck = selectedTask.checklist.map(item => item.id === sub.id ? { ...item, text: val } : item);
                                updateTask(selectedTask.id, { checklist: updatedCheck });
                              }
                            }}
                            className="flex-1 bg-transparent text-xs focus:outline-none px-1"
                          />
                          <button 
                            type="button" 
                            onClick={() => {
                              const filteredCheck = selectedTask.checklist.filter(item => item.id !== sub.id);
                              updateTask(selectedTask.id, { checklist: filteredCheck });
                            }} 
                            className="text-rose-500 hover:text-rose-700 font-bold px-1.5 text-xs"
                            title="Eliminar subtarea"
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] italic text-slate-500">Sin subtareas</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Prioridad</label>
                    <select name="priority" defaultValue={selectedTask.priority} className={`w-full p-2 rounded-xl border text-xs bg-transparent focus:outline-none ${darkMode ? 'border-slate-800 text-slate-200 bg-slate-900' : 'border-slate-200 text-slate-700 bg-white'}`}>
                      <option value="baja">Baja</option>
                      <option value="media">Media</option>
                      <option value="alta">Alta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Vencimiento</label>
                    <input type="date" name="dueDate" defaultValue={selectedTask.dueDate} max={maxDateString} className={`w-full p-1.5 rounded-xl border text-xs bg-transparent focus:outline-none ${darkMode ? 'border-slate-800 text-slate-200' : 'border-slate-200 text-slate-700'}`} />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
                  <button type="button" onClick={() => setIsEditingTask(false)} className={`px-3 py-1.5 text-xs font-semibold rounded-xl border ${darkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}>
                    {lang === 'es' ? 'Volver' : 'Back'}
                  </button>
                  <button type="submit" className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs">
                    {lang === 'es' ? 'Guardar Cambios' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              
              /* VISTA 2: MODO LECTURA TRADICIONAL */
              <>
                <h3 className="text-base font-bold tracking-tight pt-1">{selectedTask.title}</h3>

                {selectedTask.description ? (
                  <p className="text-xs text-slate-400 leading-relaxed bg-slate-100/50 dark:bg-slate-800/40 p-3 rounded-xl border dark:border-slate-800/80">
                    {selectedTask.description}
                  </p>
                ) : (
                  <p className="text-xs italic text-slate-500">
                    {lang === 'es' ? 'Sin descripción' : lang === 'it' ? 'Nessuna descrizione' : 'No description'}
                  </p>
                )}

                {/* DETALLE DE SUBTAREAS (CHECKLIST EN MODO VISTA) */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {lang === 'es' ? 'Subtareas / Checklist' : lang === 'it' ? 'Sotto-attività' : 'Checklist'}
                  </h4>
                  
                  <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                    {selectedTask.checklist && selectedTask.checklist.length > 0 ? (
                      selectedTask.checklist.map((sub) => (
                        <label key={sub.id} className={`flex items-center gap-3 p-2 rounded-xl border cursor-pointer text-xs transition-colors ${
                          sub.completed ? 'opacity-60 dark:bg-slate-800/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        } ${darkMode ? 'border-slate-800/60' : 'border-slate-100'}`}>
                          <input 
                            type="checkbox" 
                            checked={sub.completed}
                            disabled={!currentUser} // Deshabilitado si no hay login iniciado
                            onChange={(e) => {
                              const updatedChecklist = selectedTask.checklist.map(item => 
                                item.id === sub.id ? { ...item, completed: e.target.checked } : item
                              );
                              updateTask(selectedTask.id, { checklist: updatedChecklist });
                            }}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5" 
                          />
                          <span className={sub.completed ? 'line-through text-slate-500' : ''}>{sub.text}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-xs italic text-slate-500 pl-1">
                        {lang === 'es' ? 'No hay subtareas añadidas' : lang === 'it' ? 'Nessun elemento' : 'No items added'}
                      </p>
                    )}
                  </div>

                  {/* FORMULARIO RÁPIDO PARA AÑADIR ELEMENTOS EN MODO LECTURA (SÓLO SI ESTÁ LOGUEADO) */}
                  {currentUser && (
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.target.elements.subtext;
                      if (!input.value.trim()) return;
                      const newItem = { id: Date.now().toString(), text: input.value.trim(), completed: false };
                      updateTask(selectedTask.id, { checklist: [...(selectedTask.checklist || []), newItem] });
                      input.value = '';
                    }} className="flex gap-2 pt-1">
                      <input type="text" name="subtext" placeholder={lang === 'es' ? 'Añadir elemento...' : lang === 'it' ? 'Aggiungi elemento...' : 'Add item...'} className={`flex-1 px-3 py-1.5 border rounded-xl text-xs bg-transparent focus:outline-none focus:border-indigo-500 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
                      <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700">＋</button>
                    </form>
                  )}
                </div>

                {/* BOTONERÍA DE CONTROL: CAMBIO DE ESTADO Y ACCIONES DE BORRADO/EDICIÓN */}
                <div className="pt-3 border-t dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  
                  <div className="flex gap-2">
                    {/* ACCIONES CRÍTICAS RESTRINGIDAS SÓLO AL USUARIO LOGUEADO */}
                    {currentUser && (
                      <>
                        <button 
                          onClick={() => deleteTask(selectedTask.id)}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-xl border border-rose-200/40 bg-rose-500/10 text-rose-500 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 hover:border-transparent dark:border-rose-900/30 transition-all"
                          title="Eliminar tarea completa"
                        >
                          🗑️
                        </button>
                        <button 
                          onClick={() => setIsEditingTask(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-indigo-200/40 bg-indigo-500/10 text-indigo-600 hover:bg-indigo-600 hover:text-white dark:text-indigo-400 dark:hover:text-white dark:border-indigo-900/30 transition-all"
                        >
                          ✏️ {lang === 'es' ? 'Editar' : lang === 'it' ? 'Modifica' : 'Edit'}
                        </button>
                      </>
                    )}
                  </div>
                  
                  {/* Flechas/Iconos de movimiento rápido de columnas */}
                  <div className="flex gap-1.5">
                    {selectedTask.status !== 'todo' && <button onClick={() => updateTask(selectedTask.id, { status: 'todo' })} className="p-1.5 border dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs" title="Mover a Por Hacer">📦</button>}
                    {selectedTask.status !== 'in-progress' && <button onClick={() => updateTask(selectedTask.id, { status: 'in-progress' })} className="p-1.5 border dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs" title="Mover a En Proceso">⏳</button>}
                    {selectedTask.status !== 'done' && <button onClick={() => updateTask(selectedTask.id, { status: 'done' })} className="p-1.5 border dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs" title="Marcar como Completado">✅</button>}
                  </div>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* MODAL ACCESORIO: AUTENTICACIÓN */}
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className={`w-full max-sm p-6 rounded-2xl border shadow-xl ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-500">{authMode === 'login' ? t?.login : t?.register}</h3>
              <button onClick={() => setIsAuthOpen(false)} className="text-slate-400 hover:text-slate-200">✕</button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              if (authMode === 'login') {
                const success = handleLogin(e.target.username.value, e.target.password.value);
                if (!success) alert(lang === 'es' ? 'Credenciales incorrectas' : 'Wrong credentials');
              } else {
                handleRegister({
                  username: e.target.username.value,
                  password: e.target.password.value,
                  firstName: e.target.firstName.value,
                  lastName: e.target.lastName.value,
                  preferredLang: lang
                });
              }
            }} className="space-y-3">
              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-2">
                  <input required type="text" name="firstName" placeholder="Nombre" className={`p-2 border rounded-xl text-xs bg-transparent ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
                  <input required type="text" name="lastName" placeholder="Apellido" className={`p-2 border rounded-xl text-xs bg-transparent ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
                </div>
              )}
              <input required type="text" name="username" placeholder="Username" className={`w-full p-2 border rounded-xl text-xs bg-transparent ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
              <input required type="password" name="password" placeholder="Password" className={`w-full p-2 border rounded-xl text-xs bg-transparent ${darkMode ? 'border-slate-800' : 'border-slate-200'}`} />
              
              <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs">
                {authMode === 'login' ? t?.submitLogin : t?.submitRegister}
              </button>

              <p onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="text-[11px] text-center text-indigo-500 hover:underline cursor-pointer pt-2">
                {authMode === 'login' ? t?.noAccount : t?.hasAccount}
              </p>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}