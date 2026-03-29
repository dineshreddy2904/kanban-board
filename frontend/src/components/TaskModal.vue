<template>
  <!-- Full Screen Focus Overlay -->
  <div class="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 shadow-2xl overflow-y-auto" @click.self="$emit('close')">
    <div class="bg-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-full border border-slate-700/60 mt-10 sm:mt-0">
      
      <!-- Inside Modals -->
      <header class="p-6 border-b border-slate-700/60 flex justify-between items-start gap-4 sticky top-0 bg-slate-800 z-10 rounded-t-2xl">
        <div class="flex-1">
          <input v-model="localTask.title" class="text-2xl font-bold bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 w-full text-white placeholder-slate-500" placeholder="Task Title"/>
          <div class="flex items-center gap-2 mt-2 px-2 text-sm text-slate-400">
            <span>in list</span>
            <select v-model="localTask.columnId" class="bg-slate-700 text-white rounded p-1 outline-none font-medium">
              <option v-for="col in columns" :key="col._id" :value="col._id">{{ col.name }}</option>
            </select>
          </div>
        </div>
        <button @click="$emit('close')" class="shrink-0 p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition-colors">
          <XIcon class="w-6 h-6"/>
        </button>
      </header>

      <div class="p-6 overflow-y-auto space-y-8 custom-scrollbar">
        <!-- Main Body: Description & Subtasks -->
        <div class="flex flex-col md:flex-row gap-8">
          
          <div class="flex-1 space-y-8">
            <!-- Description -->
            <section>
              <h3 class="flex items-center gap-2 text-lg font-bold text-slate-200 mb-3"><AlignLeftIcon class="w-5 h-5"/> Description</h3>
              <textarea v-model="localTask.description" rows="4" class="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y" placeholder="Add a more detailed description..."></textarea>
            </section>
            
            <!-- Subtasks Checklist -->
            <section>
              <div class="flex items-center justify-between mb-3">
                <h3 class="flex items-center gap-2 text-lg font-bold text-slate-200"><CheckSquareIcon class="w-5 h-5"/> Subtasks</h3>
                <span class="text-xs font-bold text-slate-400">{{ completionPercent }}%</span>
              </div>
              
              <div class="h-2 w-full bg-slate-700 rounded-full mb-4 overflow-hidden">
                <div class="h-full bg-blue-500 transition-all duration-300" :style="{ width: completionPercent + '%' }"></div>
              </div>

              <div class="space-y-2 mb-4">
                <div v-for="(sub, i) in localTask.subtasks" :key="i" class="flex items-center gap-3 group">
                  <input type="checkbox" v-model="sub.isCompleted" class="w-4 h-4 text-blue-600 bg-slate-900 border-slate-600 rounded focus:ring-blue-600 focus:ring-offset-slate-800" />
                  <input v-model="sub.title" class="flex-1 bg-transparent border-b border-transparent hover:border-slate-600 focus:border-blue-500 outline-none text-sm text-slate-300 pb-1" :class="{'line-through text-slate-500': sub.isCompleted}">
                  <button @click="localTask.subtasks.splice(i, 1)" class="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"><TrashIcon class="w-4 h-4"/></button>
                </div>
              </div>
              
              <div class="flex gap-2">
                <input v-model="newSubtaskTitle" @keydown.enter="addSubtask" type="text" placeholder="Add an item" class="flex-1 bg-slate-700/50 rounded-lg px-3 border border-slate-600 focus:ring-2 focus:ring-blue-500 outline-none text-sm h-9"/>
                <button @click="addSubtask" class="bg-slate-700 hover:bg-slate-600 px-4 rounded-lg text-sm font-bold text-white transition-colors">Add</button>
              </div>
            </section>
          </div>

          <!-- Sidebar: Meta Details -->
          <div class="w-full md:w-56 shrink-0 space-y-6">
            <!-- Due Date -->
            <div>
              <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Due Date</h4>
              <input type="date" v-model="formattedDateForInput" class="w-full bg-slate-700 rounded px-2 py-1.5 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-blue-500 border border-slate-600"/>
            </div>

            <!-- Labels -->
            <div>
              <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Labels</h4>
              <div class="flex flex-wrap gap-2 mb-2">
                <div v-for="(label, i) in localTask.labels" :key="i" :class="[label.color, 'text-xs font-bold text-white px-2 py-1 rounded-sm flex items-center gap-1 shadow-sm group cursor-pointer']" @click="localTask.labels.splice(i,1)" title="Click to remove">
                  {{ label.text }}
                </div>
              </div>
              <div v-if="isAddingLabel" class="space-y-2 mt-2 p-2 bg-slate-900/50 rounded border border-slate-700">
                <input v-model="newLabelText" placeholder="Label text" class="w-full bg-slate-800 text-xs px-2 py-1 outline-none text-white rounded border border-slate-600"/>
                <select v-model="newLabelColor" class="w-full bg-slate-800 text-xs px-2 py-1 outline-none text-white rounded border border-slate-600">
                  <option value="bg-blue-500">Blue</option>
                  <option value="bg-emerald-500">Green</option>
                  <option value="bg-yellow-500">Yellow</option>
                  <option value="bg-red-500">Red</option>
                  <option value="bg-purple-500">Purple</option>
                  <option value="bg-pink-500">Pink</option>
                </select>
                <div class="flex gap-2">
                  <button @click="isAddingLabel = false" class="text-xs text-slate-400">Cancel</button>
                  <button @click="addLabel" class="bg-blue-600 text-xs px-2 rounded text-white font-bold ml-auto">Save</button>
                </div>
              </div>
              <button v-else @click="isAddingLabel = true" class="w-full py-1.5 bg-slate-700/50 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded flex items-center justify-center gap-1 transition-colors">
                <PlusIcon class="w-3 h-3"/> Add Label
              </button>
            </div>

            <!-- Assignees -->
            <div>
              <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Assignees</h4>
              <div class="flex flex-col gap-2 mb-2">
                <div v-for="(asignee, i) in localTask.assignees" :key="i" class="flex items-center gap-2 bg-slate-700/50 rounded p-1 group">
                  <div class="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center text-[10px] font-bold shrink-0">{{ asignee.charAt(0).toUpperCase() }}</div>
                  <span class="text-sm font-medium text-slate-300 truncate">{{ asignee }}</span>
                  <button @click="localTask.assignees.splice(i, 1)" class="ml-auto opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-1"><XIcon class="w-3 h-3"/></button>
                </div>
              </div>
              <div class="flex gap-2">
                <input v-model="newAssignee" @keydown.enter="addAssignee" placeholder="Name..." class="w-full bg-slate-700 text-sm px-2 py-1 outline-none text-white rounded border border-slate-600 focus:ring-1 focus:ring-blue-500 h-8"/>
                <button @click="addAssignee" class="bg-slate-700 hover:bg-slate-600 px-2 rounded text-white"><PlusIcon class="w-4 h-4"/></button>
              </div>
            </div>

          </div>
        </div>
      </div>

      <footer class="p-4 border-t border-slate-700/60 bg-slate-800/80 rounded-b-2xl flex justify-end gap-3 shrink-0">
        <button @click="$emit('close')" class="px-5 py-2 hover:bg-slate-700 font-bold text-slate-300 rounded-xl transition-colors">Cancel</button>
        <button @click="$emit('save', localTask)" class="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all">Save Changes</button>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { XIcon, AlignLeftIcon, CheckSquareIcon, PlusIcon, TrashIcon } from 'lucide-vue-next';

const props = defineProps({
  task: {
    type: Object,
    required: true
  },
  columns: {
    type: Array,
    required: true
  }
});

defineEmits(['close', 'save']);

// Deep reactive clone to avoid modifying prop implicitly
const localTask = ref(JSON.parse(JSON.stringify(props.task)));
if (!localTask.value.subtasks) localTask.value.subtasks = [];
if (!localTask.value.labels) localTask.value.labels = [];
if (!localTask.value.assignees) localTask.value.assignees = [];

// Compute progress
const completionPercent = computed(() => {
  const tot = localTask.value.subtasks.length;
  if (tot === 0) return 0;
  const comp = localTask.value.subtasks.filter(s => s.isCompleted).length;
  return Math.round((comp / tot) * 100);
});

// Due Date model wrapper for native `<input type="date">`
const formattedDateForInput = computed({
  get() {
    if (!localTask.value.dueDate) return '';
    const d = new Date(localTask.value.dueDate);
    if(isNaN(d)) return '';
    return d.toISOString().split('T')[0];
  },
  set(val) {
    localTask.value.dueDate = val ? new Date(val).toISOString() : null;
  }
});

// Subtask specific
const newSubtaskTitle = ref('');
const addSubtask = () => {
  if(!newSubtaskTitle.value.trim()) return;
  localTask.value.subtasks.push({ title: newSubtaskTitle.value.trim(), isCompleted: false });
  newSubtaskTitle.value = '';
};

// Label specific
const isAddingLabel = ref(false);
const newLabelText = ref('');
const newLabelColor = ref('bg-blue-500');
const addLabel = () => {
  if(!newLabelText.value.trim()) return;
  localTask.value.labels.push({ text: newLabelText.value.trim(), color: newLabelColor.value });
  newLabelText.value = '';
  isAddingLabel.value = false;
};

// Assignees specific
const newAssignee = ref('');
const addAssignee = () => {
  if(!newAssignee.value.trim()) return;
  localTask.value.assignees.push(newAssignee.value.trim());
  newAssignee.value = '';
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.2);
  border-radius: 10px;
}
</style>
