<template>
  <div class="flex flex-col h-full">
    <!-- Top Bar: Search & Filter -->
    <div class="mb-6 flex gap-4 w-full max-w-2xl">
      <div class="relative flex-1">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon class="h-4 w-4 text-slate-400" />
        </div>
        <input 
          v-model="searchQuery"
          type="text" 
          class="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-xl leading-5 bg-slate-800/80 text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm backdrop-blur-sm shadow-inner transition-colors" 
          placeholder="Search all tasks..." 
        />
      </div>
      <button @click="addColumn" class="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow">
        <PlusIcon class="h-4 w-4" /> New Column
      </button>
    </div>

    <!-- Board Columns (Horizontal Drag) -->
    <div class="flex gap-6 items-start h-full min-h-[500px]">
      <div v-if="loading" class="w-full flex justify-center py-20 text-slate-400 animate-pulse">
        Fetching Board Architecture...
      </div>
      
      <draggable
        v-else
        v-model="columns"
        group="board"
        item-key="_id"
        class="flex gap-6 items-start h-full pb-4"
        handle=".column-drag-handle"
        ghost-class="opacity-50"
        @change="onColumnReorder"
      >
        <template #item="{ element: col }">
          <KanbanColumn 
            :column="col"
            v-model:tasks="tasksMap[col._id]"
            @update-task-col="handleTaskMove"
            @create-task="handleCreateTask"
            @delete-task="handleDeleteTask"
            @update-col-name="handleRenameCol"
            @delete-col="handleDeleteCol"
            @open-modal="openModal"
          />
        </template>
      </draggable>
    </div>

    <TaskModal v-if="editingTask" :task="editingTask" :columns="columns" @close="closeModal" @save="saveModalTask" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import draggable from 'vuedraggable';
import { taskService, boardService } from '../services/api';
import KanbanColumn from './KanbanColumn.vue';
import TaskModal from './TaskModal.vue';
import { SearchIcon, PlusIcon } from 'lucide-vue-next';

const boardId = ref(null);
const columns = ref([]);
const rawTasks = ref([]);
const loading = ref(true);

const searchQuery = ref('');
const tasksMap = ref({});
const editingTask = ref(null);

const loadBoardAndTasks = async () => {
  loading.value = true;
  try {
    const [boardRes, tasksRes] = await Promise.all([
      boardService.getBoard(),
      taskService.getTasks()
    ]);
    
    boardId.value = boardRes.data._id;
    columns.value = boardRes.data.columns;
    rawTasks.value = tasksRes.data;

    computeTasksMap();
  } catch (e) {
    console.error('Failed to load board', e);
  } finally {
    loading.value = false;
  }
};

const computeTasksMap = () => {
  const map = {};
  columns.value.forEach(c => map[c._id] = []);
  
  rawTasks.value.forEach(task => {
    // Filter logic
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase();
      const inTitle = task.title.toLowerCase().includes(q);
      const inLabels = task.labels.some(l => l.text.toLowerCase().includes(q));
      if (!inTitle && !inLabels) return;
    }
    
    if (map[task.columnId]) {
      map[task.columnId].push(task);
    }
  });
  tasksMap.value = map;
};

// Recompute arrays dynamically on search
watch(searchQuery, computeTasksMap);

onMounted(loadBoardAndTasks);

const onColumnReorder = async () => {
  try {
    await boardService.updateBoard({ columns: columns.value });
  } catch(e) {
    console.error('Reording failed');
  }
};

const addColumn = async () => {
  try {
    const { data } = await boardService.createColumn({ name: 'New Column', color: 'bg-indigo-500' });
    columns.value = data.columns;
    computeTasksMap(); // initialize array map
  } catch(e) {}
};

const handleRenameCol = async (colId, newName) => {
  try {
    await boardService.updateColumn(colId, { name: newName });
    const c = columns.value.find(c => c._id === colId);
    if (c) c.name = newName;
  } catch(e){}
};

const handleDeleteCol = async (colId) => {
  if (!confirm('Are you sure you want to delete this column and ALL tasks inside it?')) return;
  try {
    await boardService.deleteColumn(colId);
    columns.value = columns.value.filter(c => c._id !== colId);
    delete tasksMap.value[colId];
    rawTasks.value = rawTasks.value.filter(t => t.columnId !== colId);
    computeTasksMap();
  } catch(e){}
};

// Update task column when dragged across lists
const handleTaskMove = async ({ taskId, newColumnId }) => {
  try {
    await taskService.updateTask(taskId, { columnId: newColumnId });
    // Update local raw reference so search/filter works seamlessly
    const task = rawTasks.value.find(t => t._id === taskId);
    if (task) task.columnId = newColumnId;
  } catch (e) {
    console.error('Reverting due to error');
    await loadBoardAndTasks(); // Revert on fail
  }
};

const handleCreateTask = async (taskData) => {
  try {
    const { data } = await taskService.createTask(taskData);
    rawTasks.value.push(data);
    computeTasksMap();
  } catch(e) { console.error(e) }
};

const handleDeleteTask = async (taskId) => {
  try {
    await taskService.deleteTask(taskId);
    rawTasks.value = rawTasks.value.filter(t => t._id !== taskId);
    computeTasksMap();
  } catch(e) { console.error(e) }
};

// MODAL OPERATIONS
const openModal = (task) => {
  editingTask.value = JSON.parse(JSON.stringify(task)); // Deep clone to edit safely
};

const closeModal = () => {
  editingTask.value = null;
};

const saveModalTask = async (updatedTask) => {
  try {
    const { data } = await taskService.updateTask(updatedTask._id, updatedTask);
    const index = rawTasks.value.findIndex(t => t._id === data._id);
    if (index !== -1) {
      rawTasks.value[index] = data;
    }
    computeTasksMap();
    closeModal();
  } catch(e) { console.error("Could not save task details"); }
};
</script>
