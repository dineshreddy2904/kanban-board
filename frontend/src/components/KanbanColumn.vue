<template>
  <div class="flex flex-col bg-slate-800/80 rounded-2xl w-80 min-w-[20rem] shadow-xl border border-slate-700/50 backdrop-blur-sm max-h-full transition-transform">
    <div class="column-drag-handle p-4 flex justify-between items-center border-b border-slate-700/50 cursor-grab active:cursor-grabbing group">
      <div class="flex items-center gap-3 w-full">
        <!-- Optional Color indicator -->
        <div :class="[column.color || 'bg-slate-500', 'w-2.5 h-2.5 rounded-full shadow-[0_0_8px] shrink-0']"></div>
        
        <!-- Editable Title -->
        <div v-if="!isEditingTitle" @dblclick="startTitleEdit" class="font-bold text-base tracking-wide text-slate-200 cursor-text flex-1 truncate" title="Double click to rename">
          {{ column.name }}
        </div>
        <input 
          v-else 
          v-model="editTitleValue" 
          @blur="saveTitle" 
          @keydown.enter.prevent="saveTitle" 
          ref="titleInputRef"
          class="flex-1 bg-slate-900 text-slate-100 rounded px-2 py-0.5 text-sm font-bold border border-blue-500 outline-none w-full" 
        />
        
        <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button @click="$emit('delete-col', column._id)" class="text-slate-500 hover:text-red-400 p-1" title="Delete Column">
            <TrashIcon class="w-4 h-4" />
          </button>
        </div>
      </div>
      <span class="ml-2 bg-slate-900/80 border border-slate-700 text-slate-300 text-xs font-bold px-2.5 py-1 rounded-full shadow-inner">{{ tasks.length }}</span>
    </div>
    
    <div class="flex-1 p-3 overflow-y-auto min-h-[150px]">
      <draggable 
        v-model="localTasks"
        group="tasks" 
        item-key="_id"
        ghost-class="opacity-30"
        drag-class="rotate-[1deg]"
        class="h-full space-y-3 pb-8"
        animation="200"
        @change="onChange"
      >
        <template #item="{ element }">
          <TaskCard 
            :task="element" 
            @click="$emit('open-modal', element)"
            @delete="$emit('delete-task', element._id)" 
          />
        </template>
      </draggable>
    </div>

    <!-- Quick Add button at the bottom -->
    <div class="p-3 pt-0 mt-auto border-t border-slate-700/30 pt-3">
      <button v-if="!isAdding" @click="isAdding = true" class="w-full py-2 flex items-center justify-center gap-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-xl transition-all duration-200 font-medium text-sm">
        <PlusIcon class="w-4 h-4" /> Add Task
      </button>
      <div v-else class="bg-slate-900/50 border border-slate-700 p-3 rounded-xl flex flex-col gap-2 shadow-inner">
        <input 
          v-model="newTaskTitle" 
          placeholder="Task title..." 
          class="bg-slate-800 text-slate-100 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-blue-500 border border-slate-700 font-medium" 
          @keydown.enter.prevent="submitTask" 
          autofocus 
        />
        <div class="flex gap-2 justify-end mt-1">
          <button @click="isAdding = false" class="text-xs font-medium text-slate-400 hover:text-white px-2 py-1 transition-colors">Cancel</button>
          <button @click="submitTask" class="bg-blue-600 hover:bg-blue-500 text-white shadow shadow-blue-500/20 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all active:scale-95">Add</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, nextTick } from 'vue';
import draggable from 'vuedraggable';
import TaskCard from './TaskCard.vue';
import { PlusIcon, TrashIcon } from 'lucide-vue-next';

const props = defineProps({
  column: {
    type: Object,
    required: true
  },
  tasks: Array
});

const emit = defineEmits(['update:tasks', 'update-task-col', 'create-task', 'delete-task', 'update-col-name', 'delete-col', 'open-modal']);

const localTasks = computed({
  get: () => props.tasks || [],
  set: (val) => emit('update:tasks', val)
});

// Inline title editing
const isEditingTitle = ref(false);
const editTitleValue = ref('');
const titleInputRef = ref(null);

const startTitleEdit = async () => {
  isEditingTitle.value = true;
  editTitleValue.value = props.column.name;
  await nextTick();
  titleInputRef.value?.focus();
};

const saveTitle = () => {
  if (isEditingTitle.value) {
    if (editTitleValue.value.trim() && editTitleValue.value !== props.column.name) {
      emit('update-col-name', props.column._id, editTitleValue.value.trim());
    }
    isEditingTitle.value = false;
  }
};

const isAdding = ref(false);
const newTaskTitle = ref('');

const submitTask = () => {
  if (!newTaskTitle.value.trim()) return;
  // Let modal handle detailed descriptions and advanced fields later.
  emit('create-task', { 
    title: newTaskTitle.value.trim(), 
    columnId: props.column._id 
  });
  newTaskTitle.value = '';
  isAdding.value = false;
};

const onChange = (evt) => {
  if (evt.added) {
    emit('update-task-col', { taskId: evt.added.element._id, newColumnId: props.column._id });
  }
};
</script>
