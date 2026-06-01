import React from 'react';
import { translations } from '../../utils/languages';

export default function Board({ tasks = [], lang, darkMode, onTaskClick, onUpdateTask, onOpenAddTask }) {
  
  const t = translations[lang] || translations['es'] || {};

  // --- CÁLCULO DE MÉTRICAS Y GRÁFICAS DE PROGRESO ---
  const total = tasks.length;
  const doneCount = tasks.filter(t => t.status === 'done').length;
  const progressCount = tasks.filter(t => t.status === 'in-progress').length;
  const todoCount = tasks.filter(t => t.status === 'todo').length;

  const todayStr = new Date().toISOString().split('T')[0];
  const overdueCount = tasks.filter(t => t.status !== 'done' && t.dueDate && t.dueDate < todayStr).length;
  const donePercentage = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const columns = [
    { id: 'todo', title: t?.todo || 'Por hacer', bgColor: darkMode ? 'bg-slate-800/40' : 'bg-slate-100', textColors: darkMode ? 'text-slate-300 border-slate-700' : 'text-slate-700 border-slate-300' },
    { id: 'in-progress', title: t?.progress || 'En progreso', bgColor: darkMode ? 'bg-amber-950/20' : 'bg-amber-50/60', textColors: darkMode ? 'text-amber-400 border-amber-900/50' : 'text-amber-800 border-amber-200' },
    { id: 'done', title: t?.done || 'Hecho', bgColor: darkMode ? 'bg-emerald-950/20' : 'bg-emerald-50/60', textColors: darkMode ? 'text-emerald-400 border-emerald-900/50' : 'text-emerald-800 border-emerald-200' }
  ];

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, columnId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onUpdateTask(taskId, { status: columnId });
    }
  };

  const getDueDateBadge = (dueDate, status) => {
    if (!dueDate) return null;
    if (status === 'done') return <span className="text-[10px] opacity-50">🗓️ {dueDate}</span>;
    
    if (dueDate < todayStr) {
      return <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded animate-pulse">⚠️ {t?.vencida || 'Vencida'}</span>;
    } else if (dueDate === todayStr) {
      return <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">⏳ {t?.venceHoy || 'Vence hoy'}</span>;
    }
    return <span className="text-[10px] text-slate-400">🗓️ {t?.vence || 'Vence'}: {dueDate}</span>;
  };

  return (
    <div className="space-y-6">
      
      {/* SECCIÓN DE ESTADÍSTICAS */}
      <div className={`p-4 rounded-2xl border transition-colors ${darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{t?.boardPerformance || 'Rendimiento'}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{t?.youHave || 'Tienes'} <span className="font-semibold text-indigo-500">{total} {(t?.totalTasks || 'Tareas').toLowerCase().replace('.', '')}</span> {overdueCount > 0 && <span className="text-rose-500 font-bold">¡{overdueCount} {t?.overdue || 'Vencidas'}</span>}</p>
          </div>
          <div className="flex items-baseline gap-1 text-right">
            <span className="text-2xl font-black tracking-tight text-indigo-500">{donePercentage}%</span>
            <span className="text-xs text-slate-400 font-medium">{t?.completed || 'Completado'}</span>
          </div>
        </div>
        
        <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
          <div style={{ width: `${total > 0 ? (todoCount/total)*100 : 0}%` }} className="h-full bg-slate-400 transition-all duration-500" title={t?.todo || 'Por hacer'} />
          <div style={{ width: `${total > 0 ? (progressCount/total)*100 : 0}%` }} className="h-full bg-amber-500 transition-all duration-500" title={t?.progress || 'En progreso'} />
          <div style={{ width: `${total > 0 ? (doneCount/total)*100 : 0}%` }} className="h-full bg-emerald-500 transition-all duration-500" title={t?.done || 'Hecho'} />
        </div>
      </div>

      {/* BOTÓN NUEVA TAREA */}
      <button
        onClick={onOpenAddTask}
        className="w-full py-2.5 px-4 rounded-xl border border-dashed text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all shadow-2xs hover:scale-[1.005] bg-indigo-600/10 border-indigo-500/40 text-indigo-500 hover:bg-indigo-600 hover:text-white hover:border-transparent dark:hover:bg-indigo-700"
      >
        <span>➕</span> {t?.newTask || 'Nueva Tarea'}
      </button>

      {/* REJILLA DEL KANBAN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {columns.map((column) => {
          const columnTasks = tasks.filter(task => task.status === column.id);

          return (
            <div key={column.id} className="space-y-4">
              <div 
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
                className={`rounded-2xl p-4 border flex flex-col min-h-[520px] transition-all duration-200 ${
                  darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between mb-4 pb-2 border-b dark:border-slate-800">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${column.textColors} ${column.bgColor}`}>
                    {column.title}
                  </span>
                  <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex-1 flex flex-col gap-3 py-1">
                  {columnTasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-100 dark:border-slate-800/60 rounded-xl text-center p-4 my-auto">
                      <p className="text-xs font-medium text-slate-400">{t?.noTasks || 'No hay tareas'}</p>
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const totalSub = task.checklist?.length || 0;
                      const readySub = task.checklist?.filter(s => s.completed).length || 0;

                      return (
                        <div 
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onClick={() => onTaskClick(task)}
                          className={`p-4 border rounded-xl shadow-2xs hover:shadow-xs cursor-grab active:cursor-grabbing transition-all space-y-3 group relative border-l-4 border-l-indigo-500 ${
                            darkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {/* CORREGIDO: Eliminado stopPropagation general para que el título sí sea clicable */}
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={`text-sm font-semibold group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors ${darkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                              {task.title}
                            </h4>
                            
                            {/* El stopPropagation se queda SOLO en el select de prioridad */}
                            <select
                              value={task.priority}
                              onChange={(e) => onUpdateTask(task.id, { priority: e.target.value })}
                              onClick={(e) => e.stopPropagation()}
                              className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border bg-transparent focus:outline-none"
                            >
                              <option value="baja">Baja</option>
                              <option value="media">Media</option>
                              <option value="alta">Alta</option>
                            </select>
                          </div>
                          
                          {task.description && (
                            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{task.description}</p>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-1">
                            {getDueDateBadge(task.dueDate, task.status)}
                            
                            {totalSub > 0 && (
                              <span className="text-[10px] font-medium bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                                📋 {readySub}/{totalSub}
                              </span>
                            )}
                          </div>

                          <div 
                            className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 opacity-20 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-[9px] text-slate-400 mr-auto font-bold uppercase tracking-wider">{t?.mover || 'Mover'}</span>
                            {task.status !== 'todo' && <button onClick={() => onUpdateTask(task.id, { status: 'todo' })} className="hover:scale-125 transition-transform p-0.5">📦</button>}
                            {task.status !== 'in-progress' && <button onClick={() => onUpdateTask(task.id, { status: 'in-progress' })} className="hover:scale-125 transition-transform p-0.5">⏳</button>}
                            {task.status !== 'done' && <button onClick={() => onUpdateTask(task.id, { status: 'done' })} className="hover:scale-125 transition-transform p-0.5">✅</button>}
                          </div>

                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}