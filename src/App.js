import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import './App.css';

const defaultRoutines = [
  { id: 1, name: 'Morning Exercise', completed: false, streak: 3, priority: 'high' },
  { id: 2, name: 'Read 30 mins', completed: false, streak: 5, priority: 'medium' },
  { id: 3, name: 'Drink 2L Water', completed: false, streak: 2, priority: 'low' },
];

const defaultGoals = [
  { id: 1, title: 'Learn React', deadline: '2026-08-01', progress: 60 },
  { id: 2, title: 'Build Portfolio', deadline: '2026-07-15', progress: 30 },
];

function StreakChart({ data }) {
  return (
    <div className="custom-chart" role="img" aria-label="Routine streak chart">
      {data.map((item) => (
        <div key={item.name} className="chart-column">
          <div className="chart-bar-wrapper">
            <div
              className={`chart-bar ${item.completed ? 'completed' : ''}`}
              style={{ height: `${Math.max(16, item.streak * 16)}px` }}
            />
          </div>
          <div className="chart-label">{item.name}</div>
          <div className="chart-value">{item.streak}d</div>
        </div>
      ))}
    </div>
  );
}

function App() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallButton, setShowInstallButton] = useState(false);
  const [routines, setRoutines] = useState(() => {
    const saved = localStorage.getItem('routines');
    return saved ? JSON.parse(saved).map((routine) => ({ ...routine, priority: routine.priority || 'medium' })) : defaultRoutines;
  });

  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('goals');
    return saved ? JSON.parse(saved) : defaultGoals;
  });

  const [newRoutine, setNewRoutine] = useState('');
  const [newRoutinePriority, setNewRoutinePriority] = useState('medium');
  const [newGoal, setNewGoal] = useState({ title: '', deadline: '' });
  const [activeTab, setActiveTab] = useState('routines');
  const [editingRoutineId, setEditingRoutineId] = useState(null);
  const [editRoutineName, setEditRoutineName] = useState('');
  const [editRoutinePriority, setEditRoutinePriority] = useState('medium');

  useEffect(() => {
    localStorage.setItem('routines', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setShowInstallButton(true);
    };

    const handleAppInstalled = () => {
      setShowInstallButton(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallButton(false);
    }
    setDeferredPrompt(null);
  };

  const toggleRoutine = (id) => {
    setRoutines((prevRoutines) => prevRoutines.map((routine) =>
      routine.id === id ? { ...routine, completed: !routine.completed, streak: routine.completed ? routine.streak - 1 : routine.streak + 1 } : routine
    ));
  };

  const addRoutine = (e) => {
    e.preventDefault();
    if (!newRoutine.trim()) return;
    setRoutines((prevRoutines) => [
      ...prevRoutines,
      { id: Date.now(), name: newRoutine.trim(), completed: false, streak: 0, priority: newRoutinePriority },
    ]);
    setNewRoutine('');
    setNewRoutinePriority('medium');
  };

  const deleteRoutine = (id) => {
    setRoutines((prevRoutines) => prevRoutines.filter((routine) => routine.id !== id));
    if (editingRoutineId === id) {
      cancelEditRoutine();
    }
  };

  const startEditingRoutine = (routine) => {
    setEditingRoutineId(routine.id);
    setEditRoutineName(routine.name);
    setEditRoutinePriority(routine.priority || 'medium');
  };

  const saveEditedRoutine = (e) => {
    e.preventDefault();
    if (!editRoutineName.trim()) return;
    setRoutines((prevRoutines) => prevRoutines.map((routine) =>
      routine.id === editingRoutineId
        ? { ...routine, name: editRoutineName.trim(), priority: editRoutinePriority }
        : routine
    ));
    cancelEditRoutine();
  };

  const cancelEditRoutine = () => {
    setEditingRoutineId(null);
    setEditRoutineName('');
    setEditRoutinePriority('medium');
  };

  const addGoal = (e) => {
    e.preventDefault();
    if (!newGoal.title.trim() || !newGoal.deadline) return;
    setGoals((prevGoals) => [...prevGoals, { id: Date.now(), ...newGoal, progress: 0 }]);
    setNewGoal({ title: '', deadline: '' });
  };

  const updateGoalProgress = (id, progress) => {
    setGoals((prevGoals) => prevGoals.map((goal) => (goal.id === id ? { ...goal, progress: parseInt(progress, 10) } : goal)));
  };

  const deleteGoal = (id) => {
    setGoals((prevGoals) => prevGoals.filter((goal) => goal.id !== id));
  };

  const getWeekDays = () => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getCompletionRate = () => {
    if (routines.length === 0) return 0;
    return Math.round((routines.filter((routine) => routine.completed).length / routines.length) * 100);
  };

  const getChartData = () => routines.map((routine) => ({
    name: routine.name.length > 10 ? `${routine.name.substring(0, 10)}...` : routine.name,
    streak: routine.streak,
    completed: routine.completed ? 1 : 0,
  }));

  return (
    <div className="app">
      <header>
        <h1>📅 Routine & Goal Manager</h1>
        <p>{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
        {showInstallButton && (
          <button type="button" className="install-btn" onClick={handleInstallClick}>
            ⬇ Install App
          </button>
        )}
      </header>

      <nav className="tabs">
        <button className={activeTab === 'routines' ? 'active' : ''} onClick={() => setActiveTab('routines')}>
          🔄 Routines
        </button>
        <button className={activeTab === 'goals' ? 'active' : ''} onClick={() => setActiveTab('goals')}>
          🎯 Goals
        </button>
        <button className={activeTab === 'schedule' ? 'active' : ''} onClick={() => setActiveTab('schedule')}>
          📊 Schedule
        </button>
      </nav>

      {activeTab === 'routines' && (
        <div className="section">
          <div className="stats">
            <div className="stat-card">
              <h3>{getCompletionRate()}%</h3>
              <p>Today's Completion</p>
            </div>
            <div className="stat-card">
              <h3>{routines.filter((routine) => routine.completed).length}</h3>
              <p>Completed</p>
            </div>
            <div className="stat-card">
              <h3>{routines.length}</h3>
              <p>Total Routines</p>
            </div>
          </div>

          <form onSubmit={addRoutine} className="add-form">
            <input
              type="text"
              placeholder="Add new routine..."
              value={newRoutine}
              onChange={(e) => setNewRoutine(e.target.value)}
            />
            <label className="priority-label">
              <span>Priority</span>
              <select aria-label="priority" value={newRoutinePriority} onChange={(e) => setNewRoutinePriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <button type="submit">Add Routine</button>
          </form>

          <div className="routine-list">
            {routines.map((routine) => (
              <div key={routine.id} className={`routine-item ${routine.completed ? 'completed' : ''}`}>
                {editingRoutineId === routine.id ? (
                  <form onSubmit={saveEditedRoutine} className="edit-routine-form">
                    <input
                      type="text"
                      aria-label="Edit routine name"
                      value={editRoutineName}
                      onChange={(e) => setEditRoutineName(e.target.value)}
                    />
                    <label className="priority-label">
                      <span>Edit Priority</span>
                      <select aria-label="edit priority" value={editRoutinePriority} onChange={(e) => setEditRoutinePriority(e.target.value)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </label>
                    <div className="edit-actions">
                      <button type="submit">Save</button>
                      <button type="button" onClick={cancelEditRoutine}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="routine-info">
                      <input
                        type="checkbox"
                        checked={routine.completed}
                        onChange={() => toggleRoutine(routine.id)}
                      />
                      <div className="routine-text">
                        <span className="routine-name">{routine.name}</span>
                        <span className={`priority-badge ${routine.priority || 'medium'}`}>{(routine.priority || 'medium').toUpperCase()}</span>
                      </div>
                      <span className="streak">🔥 {routine.streak} day streak</span>
                    </div>
                    <div className="routine-actions">
                      <button type="button" className="edit-btn" aria-label={`Edit routine ${routine.name}`} onClick={() => startEditingRoutine(routine)}>Edit</button>
                      <button className="delete-btn" onClick={() => deleteRoutine(routine.id)}>×</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {routines.length > 0 && (
            <div className="chart-container">
              <h3>Streak Overview</h3>
              <StreakChart data={getChartData()} />
            </div>
          )}
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="section">
          <form onSubmit={addGoal} className="add-form">
            <input
              type="text"
              placeholder="Goal title..."
              value={newGoal.title}
              onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
            />
            <input
              type="date"
              value={newGoal.deadline}
              onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
            />
            <button type="submit">Add Goal</button>
          </form>

          <div className="goal-list">
            {goals.map((goal) => (
              <div key={goal.id} className="goal-item">
                <div className="goal-header">
                  <h3>{goal.title}</h3>
                  <span className="deadline">Due: {format(new Date(goal.deadline), 'MMM do, yyyy')}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${goal.progress}%` }}></div>
                </div>
                <div className="goal-controls">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={goal.progress}
                    onChange={(e) => updateGoalProgress(goal.id, e.target.value)}
                  />
                  <span>{goal.progress}%</span>
                  <button className="delete-btn" onClick={() => deleteGoal(goal.id)}>×</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="section">
          <h2>This Week</h2>
          <div className="week-grid">
            {getWeekDays().map((day, index) => (
              <div key={index} className={`day-card ${isSameDay(day, new Date()) ? 'today' : ''}`}>
                <div className="day-name">{format(day, 'EEE')}</div>
                <div className="day-number">{format(day, 'd')}</div>
                <div className="day-routines">
                  {routines.filter((routine) => !routine.completed).length} pending
                </div>
              </div>
            ))}
          </div>

          <div className="daily-plan">
            <h3>Today's Plan</h3>
            {routines.length === 0 ? (
              <p>No routines set for today.</p>
            ) : (
              <ul>
                {routines.map((routine) => (
                  <li key={routine.id} className={routine.completed ? 'done' : ''}>
                    {routine.completed ? '✅' : '⬜'} {routine.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;