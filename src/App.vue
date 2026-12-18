<script setup>
import { ref, computed, watchEffect } from 'vue'
import { games } from './scoring'
import Score from './Score.vue'
import First from './First.vue'

const route = ref(location.hash.slice(1))
const game = computed(()=>Object.hasOwn(games, route.value) ? route.value : '')
const tool = computed(()=>route.value === 'first')
const home = computed(()=>!game.value && !tool.value)
const dark = ref(false)
try { dark.value = localStorage.getItem('bg-theme') === 'dark' } catch {}
watchEffect(()=>{
  document.documentElement.classList.toggle('dark',dark.value)
  try { localStorage.setItem('bg-theme',dark.value?'dark':'light') } catch {}
  document.title = game.value || tool.value ? (games[game.value] || 'Первый игрок')+' · BG Hub' : 'BG Hub'
})
window.addEventListener('hashchange',()=>{
  route.value = location.hash.slice(1)
  if (route.value !== 'tools') window.scrollTo(0,0)
})
</script>
<template>
  <header>
    <div class="wrap bar">
      <a class="brand" href="#games"><img src="/logo.svg" alt="">BG Hub</a>
      <nav>
        <a href="#games" :class="{active:!tool && route!=='tools'}">Игры</a>
        <a href="#tools" :class="{active:tool || route==='tools'}">Инструменты</a>
      </nav>
      <button class="theme" @click="dark=!dark" :aria-label="dark?'Светлая тема':'Тёмная тема'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <g v-if="dark"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g>
          <path v-else d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>
        </svg>
      </button>
    </div>
  </header>
  <main class="wrap">
    <template v-if="home">
      <h1>Мои игры</h1>
      <div class="games">
        <a v-for="(title,id) in games" :key="id" :href="'#'+id" class="card">
          <div class="art"><img :src="'./'+id+'.svg'" alt=""></div>
          <div class="caption"><div><h3>{{ title }}</h3><span>Подсчёт очков</span></div><i class="arrow"/></div>
        </a>
      </div>
      <h2 id="tools">Инструменты</h2>
      <a class="tool" href="#first"><img src="/first.svg" alt=""><div><h3>Первый игрок</h3><span>Случайный выбор по касанию</span></div><i class="arrow"/></a>
    </template>
    <template v-else>
      <a class="back" href="#games">← На главную</a>
      <Score v-if="game" :key="game" :game="game"/>
      <First v-else/>
    </template>
  </main>
</template>
