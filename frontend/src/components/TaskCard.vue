<template>
  <div class="bg-slate-700/80 hover:bg-slate-600/90 border border-slate-600/50 hover:border-slate-500 rounded-xl p-4 shadow-sm cursor-grab active:cursor-grabbing group transition-all duration-200 relative flex flex-col gap-2">
    <!-- Labels Header -->
    <div v-if="task.labels && task.labels.length" class="flex flex-wrap gap-1.5 mb-1">
      <span 
        v-for="(label, idx) in task.labels" 
        :key="idx" 
        :class="[label.color, 'text-[10px] font-bold text-white px-1.5 py-0.5 rounded-sm line-clamp-1 max-w-[100px] shadow-sm']"
      >
        {{ label.text }}
      </span>
    </div>

    <!-- Title and Delete -->
    <div class="flex justify-between items-start gap-2">
      <h3 class="font-medium text-slate-100 text-sm leading-snug">{{ task.title }}</h3>
      <button @click.stop="$emit('delete')" class="text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800/80 p-1 rounded-md" title="Delete Task">
        <Trash2Icon class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- Analytics Footer (Due Date, Subtasks, Assignees) -->
    <div class="flex items-center justify-between mt-2 pt-2 border-t border-slate-600/30">
      <div class="flex gap-3 text-xs text-slate-400 font-medium">
        <div v-if="task.dueDate" class="flex items-center gap-1" :class="isOverdue ? 'text-red-400' : ''">
          <CalendarIcon class="w-3.5 h-3.5" />
          <span>{{ formattedDate }}</span>
        </div>
        <div v-if="task.subtasks && task.subtasks.length > 0" class="flex items-center gap-1" :class="getProgressClass">
          <CheckSquareIcon class="w-3.5 h-3.5" />
          <span>{{ completedSubtasks }} / {{ task.subtasks.length }}</span>
        </div>
      </div>

      <!-- Assignees Initial Avatars -->
      <div v-if="task.assignees && task.assignees.length" class="flex -space-x-1.5">
        <div 
          v-for="name in task.assignees.slice(0, 3)" 
          :key="name" 
          class="w-5 h-5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center text-[10px] font-bold"
          :title="name"
        >
          {{ name.charAt(0).toUpperCase() }}
        </div>
        <div v-if="task.assignees.length > 3" class="w-5 h-5 rounded-full bg-slate-800 text-slate-400 border border-slate-600 flex items-center justify-center text-[10px] font-bold z-10">
          +{{ task.assignees.length - 3 }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Trash2Icon, CalendarIcon, CheckSquareIcon } from 'lucide-vue-next';

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
});
defineEmits(['delete']);

const completedSubtasks = computed(() => {
  return props.task.subtasks?.filter(s => s.isCompleted).length || 0;
});

const getProgressClass = computed(() => {
  if (!props.task.subtasks || props.task.subtasks.length === 0) return '';
  return completedSubtasks.value === props.task.subtasks.length ? 'text-emerald-400' : '';
});

const formattedDate = computed(() => {
  if (!props.task.dueDate) return '';
  const d = new Date(props.task.dueDate);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
});

const isOverdue = computed(() => {
  if (!props.task.dueDate) return false;
  return new Date(props.task.dueDate) < new Date();
});
</script>
