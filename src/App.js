import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './App.css';

function App() {
  const [routines, setRoutines] = useState(() => {
    const saved = localStorage.getItem('routines');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Morning Exercise', completed: false, streak: 3 },
      { id: 2, name: 'Read 30 mins', completed: false, streak: 5 },
      { id: 3, name: 'Drink 2L Water', completed: false, streak: 2 },
    ];
  });

  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('goals');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Learn React', deadline: '2026-08-01', progress: 60 },
      { id: 2, title: 'Build Portfolio', deadline: '2026-07-15', progress: 30 },
    ];
  });

  const [newRoutine, setNewRoutine] = useState('');
  const [newGoal, setNewGoal] = useState({ title: '', deadline: '' });
  const [activeTab, setActiveTab] = useState('routines');

  useEffect(() => {
    localStorage.setItem('routines', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);

  const toggleRoutine = (id) => {
    setRoutines(routines.map(r => 
      r.id === id ? { ...r, completed: !r.completed, streak: r.completed ? r.streak - 1 : r.streak + 1 } : r
    ));
  };

  const addRoutine = (e) => {
    e.preventDefault();
    if (!newRoutine.trim()) return;
    setRoutines([...routines, { id: Date.now(), name: newRoutine, completed: false, streak: 0 }]);
    setNewRoutine('');
  };

  const deleteRoutine = (id) => {
    setRoutines(routines.filter(r => r.id !== id));
  };

  const addGoal = (e) => {
    e.preventDefault();
    if (!newGoal.title.trim() || !newGoal.deadline) return;
    setGoals([...goals, { id: Date.now(), ...newGoal, progress: 0 }]);
    setNewGoal({ title: '', deadline: '' });
  };

  const updateGoalProgress = (id, progress) => {
    setGoals(goals.map(g => g.id === id ? { ...g, progress: parseInt(progress) } : g));
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const getWeekDays = () => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getCompletionRate = () => {
    if (routines.length === 0) return 0;
    return Math.round((routines.filter(r => r.completed).length / routines.length) * 100);
  };

  const getChartData = () => {
    return routines.map(r => ({
      name: r.name.length > 10 ? r.name.substring(0, 10) + '...' : r.name,
      streak: r.streak,
      completed: r.completed ? 1 : 0
    }));
  };

  return (
    <div className="app">
      <header>
        <h1>📅 Routine & Goal Manager</h1>
        <p>{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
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
              <h3>{routines.filter(r => r.completed).length}</h3>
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
            <button type="submit">Add</button>
          </form>

          <div className="routine-list">
            {routines.map(routine => (
              <div key={routine.id} className={`routine-item ${routine.completed ? 'completed' : ''}`}>
                <div className="routine-info">
                  <input
                    type="checkbox"
                    checked={routine.completed}
                    onChange={() => toggleRoutine(routine.id)}
                  />
                  <span className="routine-name">{routine.name}</span>
                  <span className="streak">🔥 {routine.streak} day streak</span>
                </div>
                <button className="delete-btn" onClick={() => deleteRoutine(routine.id)}>×</button>
              </div>
            ))}
          </div>

          {routines.length > 0 && (
            <div className="chart-container">
              <h3>Streak Overview</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={getChartData()}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="streak" fill="#667eea" />
                </BarChart>
              </ResponsiveContainer>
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
            {goals.map(goal => (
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
                  {routines.filter(r => !r.completed).length} pending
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
                {routines.map(routine => (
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