require('dotenv').config();
const mongoose = require('mongoose');
const Task = require('./models/Task');
const Board = require('./models/Board');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/kanban';

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');
    
    // Clear everything
    await Task.deleteMany({});
    await Board.deleteMany({});
    console.log('Cleared existing tasks and boards.');

    // Create the global board
    const board = new Board({
      name: 'Global Kanban Board',
      columns: [
        { name: 'To Do', color: 'bg-sky-400' },
        { name: 'In Progress', color: 'bg-amber-400' },
        { name: 'Done', color: 'bg-emerald-400' }
      ]
    });
    const savedBoard = await board.save();
    console.log('Sample board and columns created.');

    const todoCol = savedBoard.columns.find(c => c.name === 'To Do')._id;
    const progressCol = savedBoard.columns.find(c => c.name === 'In Progress')._id;
    const doneCol = savedBoard.columns.find(c => c.name === 'Done')._id;

    // Create tasks mapped to columns
    const sampleTasks = [
      {
        title: 'Design UI mockup',
        description: 'Create high-fidelity mockups for the Kanban board.',
        columnId: doneCol,
        labels: [{ text: 'Design', color: 'bg-purple-500' }],
        assignees: ['Alice']
      },
      {
        title: 'Initialize backend architecture',
        description: 'Setup Node.js, Express, and MongoDB connection.',
        columnId: doneCol,
        labels: [{ text: 'Backend', color: 'bg-yellow-600' }],
        subtasks: [{ title: 'Init package.json', isCompleted: true }, { title: 'Install Express', isCompleted: true }],
        assignees: ['Bob']
      },
      {
        title: 'Implement drag and drop',
        description: 'Use Vue.draggable to allow moving cards between columns.',
        columnId: progressCol,
        labels: [{ text: 'Frontend', color: 'bg-blue-500' }],
        subtasks: [{ title: 'Install library', isCompleted: true }, { title: 'Wire up events', isCompleted: false }]
      },
      {
        title: 'Write REST API endpoints',
        description: 'Build GET, POST, PATCH, and DELETE endpoints for tasks.',
        columnId: todoCol,
        dueDate: new Date(Date.now() + 86400000) // tomorrow
      },
      {
        title: 'Dockerize application',
        description: 'Add Dockerfile and docker-compose.yml for easy setup.',
        columnId: todoCol,
        labels: [{ text: 'DevOps', color: 'bg-pink-600' }]
      }
    ];

    await Task.insertMany(sampleTasks);
    console.log('Sample tasks with rich features inserted successfully!');
    
    process.exit(0);
  } catch (err) {
    console.error('Error seeding DB:', err);
    process.exit(1);
  }
};

seedDB();
