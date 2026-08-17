const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const students = [
  { id: 'student-1', name: 'Ava', grade: '10', points: 1240, streak: 7 },
  { id: 'student-2', name: 'Leo', grade: '9', points: 1185, streak: 5 },
  { id: 'student-3', name: 'Mila', grade: '11', points: 1325, streak: 9 },
  { id: 'student-4', name: 'Noah', grade: '12', points: 980, streak: 4 }
];

const activities = [
  { id: 'act-1', studentId: 'student-1', studentName: 'Ava', activity: 'Running', minutes: 30, date: '2026-08-12' },
  { id: 'act-2', studentId: 'student-2', studentName: 'Leo', activity: 'Basketball', minutes: 45, date: '2026-08-13' },
  { id: 'act-3', studentId: 'student-3', studentName: 'Mila', activity: 'Cycling', minutes: 40, date: '2026-08-14' },
  { id: 'act-4', studentId: 'student-4', studentName: 'Noah', activity: 'Swimming', minutes: 35, date: '2026-08-15' }
];

function rankStudents() {
  return [...students]
    .sort((a, b) => b.points - a.points)
    .map((student, index) => ({ ...student, rank: index + 1 }));
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/leaderboard', (req, res) => {
  res.json(rankStudents());
});

app.get('/api/students', (req, res) => {
  res.json(students);
});

app.get('/api/students/:id', (req, res) => {
  const student = students.find((entry) => entry.id === req.params.id);

  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const recent = activities
    .filter((entry) => entry.studentId === student.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  res.json({ ...student, recentActivities: recent });
});

app.get('/api/activities', (req, res) => {
  res.json(activities.slice().reverse());
});

app.post('/api/activities', (req, res) => {
  const { studentId, activity, minutes, date } = req.body || {};

  if (!studentId || !activity || !minutes || !date) {
    return res.status(400).json({ error: 'studentId, activity, minutes, and date are required' });
  }

  const student = students.find((entry) => entry.id === studentId);
  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const newActivity = {
    id: `act-${Date.now()}`,
    studentId,
    studentName: student.name,
    activity,
    minutes: Number(minutes),
    date
  };

  activities.unshift(newActivity);
  student.points += Number(minutes) * 10;

  res.status(201).json(newActivity);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`OctoFit Tracker running on http://localhost:${PORT}`);
});

module.exports = app;
