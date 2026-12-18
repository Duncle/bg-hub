<script setup>
import { ref, computed, watch } from 'vue'
import { games, rows, scores, standings } from './scoring'
const {game} = defineProps({game:String})
const wings = game === 'wings'
const storageKey = 'bg-score-v1-'+game
const blank = ()=>({count:2, options:{}, players:Array.from({length:7},()=>({name:''}))})
const state = ref(blank())
const error = ref(false)
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved?.players?.length === 7) state.value = saved
} catch { error.value=true }
watch(state, ()=>{
  try { localStorage.setItem(storageKey,JSON.stringify(state.value)) }
  catch { error.value=true }
},{deep:true})
const expansions = {europe:'Европа',oceania:'Океания',asia:'Азия',america:'Америка'}
const options = computed(()=>state.value.options)
const players = computed(()=>state.value.players.slice(0,state.value.count))
const fields = computed(()=>rows(game,options.value,state.value.count))
const results = computed(()=>scores(game,players.value,options.value))
const ranking = computed(()=>standings(results.value))
const max = computed(()=>wings ? (options.value.asia ? 7 : 5) : 4)
watch(max,n=>{state.value.count=Math.min(n,state.value.count)})
watch(()=>options.value.asia,enabled=>{if(!enabled) options.value.duet=false})
const dialog = ref()
const reset = ref(false)
function openDialog(isReset) {
  reset.value=isReset
  dialog.value.showModal()
}
function clearScores(){
  state.value.players=state.value.players.map(({name})=>({name}))
  dialog.value.close()
}
function edit(event, player, key) {
  const input = event.target
  const negative = key==='humming' && input.value.startsWith('-')
  const digits = input.value.replace(/\D/g,'').slice(0,3)
  input.value = (negative ? '-' : '') + digits
  player[key] = input.value
}
</script>
<template>
  <div class="heading"><img :src="'./'+game+'.svg'" alt=""><div><h1>{{games[game]}}</h1><span>Подсчёт очков</span></div></div>
  <div class="setup">
    <div class="line"><strong>Игроки</strong>
      <button v-for="n in max-1" :key="n" :aria-pressed="state.count===n+1" @click="state.count=n+1">{{n+1}}</button>
    </div>
    <div v-if="wings" class="line"><strong>Дополнения</strong>
      <button v-for="(name,id) in expansions" :key="id" :aria-pressed="!!options[id]" @click="options[id]=!options[id]">{{name}}</button>
    </div>
  </div>
  <div class="notes" v-if="wings">
    <p v-if="options.europe">Сначала примените свойства птиц конца игры. Категории очков остаются прежними.</p>
    <template v-if="options.asia">
      <label v-if="state.count===2"><input type="checkbox" v-model="options.duet"> Режим «Дуэт»</label>
      <p v-else>{{state.count>5?'Режим «Стая». Укажите готовые очки с планшета целей.':'«Дуэт» доступен вдвоём, «Стая» — для 6–7 игроков.'}}</p>
    </template>
    <p v-if="options.oceania">Введите число жетонов нектара в каждой среде. За первое место начисляется 5 ПО, за второе — 2. При равенстве очки делятся с округлением вниз.</p>
  </div>
  <p v-if="error" role="alert">Браузер блокирует сохранение. Данные могут потеряться при закрытии.</p>
  <div class="sheet">
    <table :style="{'--count':state.count}">
      <thead><tr><th>Игроки</th><th v-for="(p,i) in players" :key="i">
        <input v-model="p.name" maxlength="24" :placeholder="'Игрок '+(i+1)" :aria-label="'Имя игрока '+(i+1)">
      </th></tr></thead>
      <tbody>
        <template v-for="[key,title,hint] in fields" :key="key">
          <tr v-if="key==='food' && options.oceania" class="subtotal"><th>ПО за нектар</th><td v-for="r in results" :key="r.i">{{r.nectar}}</td></tr>
          <tr>
            <th scope="row">{{title}}<small>{{hint}}</small></th>
            <td v-for="(p,i) in players" :key="i">
              <button v-if="key==='humming'" class="sign" :aria-label="'Сменить знак, игрок '+(i+1)" @click="p[key]=String(-(Number(p[key])||0))">±</button>
              <input :value="p[key]" :aria-label="title+', игрок '+(i+1)" inputmode="numeric" placeholder="0"
                @input="edit($event,p,key)" @focus="$event.target.select()" @blur="p[key]==='-' && (p[key]='')">
            </td>
          </tr>
        </template>
      </tbody>
      <tfoot><tr><th>Всего ПО</th><td v-for="r in results" :key="r.i">{{r.total}}</td></tr></tfoot>
    </table>
  </div>
  <div class="actions"><button @click="openDialog(true)">Новая партия</button><button class="primary" @click="openDialog(false)">Итоги партии</button></div>
  <dialog ref="dialog" aria-labelledby="modal-title">
    <h3 id="modal-title">{{reset?'Сбросить очки?':'Итоги партии'}}</h3>
    <p v-if="reset">Все результаты этой игры будут удалены. Имена и настройки сохранятся.</p>
    <template v-else>
      <div v-for="r in ranking" :key="r.i" class="result" :class="{winner:r.rank===1}">
        <b>{{r.rank}}</b><strong>{{r.name}}</strong><b>{{r.total}} ПО</b>
      </div>
      <p v-if="wings && ranking.some((r,i)=>ranking[i+1]?.total===r.total)">При равенстве ПО выше место у игрока с бо́льшим остатком корма. Проверьте последнюю строку таблицы.</p>
      <p v-if="ranking[1].rank===1">Совместная победа</p>
    </template>
    <div class="actions"><button @click="dialog.close()">{{reset?'Отмена':'К таблице'}}</button><button v-if="reset" class="primary" @click="clearScores">Сбросить</button></div>
  </dialog>
</template>
