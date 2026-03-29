<template>
  <div class="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans selection:bg-blue-500/30">
    <div class="max-w-7xl mx-auto flex flex-col h-full min-h-[calc(100vh-4rem)]">
      <header class="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 mb-1 tracking-tight drop-shadow-md">
            DevFlow Kanban
          </h1>
          <p class="text-slate-400 text-sm font-medium">Enterprise workflows, infinite flexibility.</p>
        </div>
        
        <div class="flex-1 w-full max-w-md mx-4 relative">
          <!-- Search input injected universally here and piped down via event bus or props if we wanted, but we will handle it inside the Board component for localized state. -->
        </div>

        <div class="hidden sm:block">
          <div class="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 p-[2px] shadow-lg">
            <div class="h-full w-full rounded-full bg-slate-900 flex items-center justify-center">
              <span class="text-xs font-bold text-white">MEVN</span>
            </div>
          </div>
        </div>
      </header>
      
      <main class="flex-1 pr-4 -mr-4 overflow-x-auto pb-4 relative">
        <KanbanBoard />
      </main>
    </div>
  </div>
</template>

<script setup>
import KanbanBoard from './components/KanbanBoard.vue';
</script>
