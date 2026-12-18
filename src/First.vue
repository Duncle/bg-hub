<script setup>
import {ref, onBeforeUnmount} from 'vue'
const colors = ['#ff875a','#7fe5cc','#d0a6ff','#ffd253','#75baff','#f791cc','#bcdd63','#ff6965','#aebaff','#6ae4ff']
const points = ref([])
const winner = ref(null)
const time = ref(3)
const count = ref(4)
const number = ref(null)
let timer

function restart(){
  clearInterval(timer)
  time.value=3
  if(points.value.length<2) return
  timer=setInterval(()=>{
    if (--time.value===0){
      clearInterval(timer)
      winner.value=points.value[Math.floor(Math.random()*points.value.length)].id
    }
  },1000)
}
function down(e){
  if (winner.value!==null || e.button!==0 || points.value.some(p=>p.id===e.pointerId)) return
  e.currentTarget.setPointerCapture(e.pointerId)
  const color=colors.find(c=>!points.value.some(p=>p.color===c)) || '#ffffff'
  points.value.push({id:e.pointerId,color})
  move(e)
  restart()
}
function move(e){
  if (winner.value!==null) return
  const p=points.value.find(p=>p.id===e.pointerId)
  if (!p) return
  const box=e.currentTarget.getBoundingClientRect()
  p.x=Math.max(36,Math.min(box.width-36,e.clientX-box.left))
  p.y=Math.max(36,Math.min(box.height-36,e.clientY-box.top))
}
function up(e){
  if(winner.value!==null || !points.value.some(p=>p.id===e.pointerId)) return
  points.value=points.value.filter(p=>p.id!==e.pointerId)
  restart()
}
function reset(){
  points.value=[]
  winner.value=null
  restart()
}
onBeforeUnmount(()=>clearInterval(timer))
</script>
<template>
  <h1>Первый игрок</h1>
  <p>Положите по одному пальцу на поле и удерживайте до конца отсчёта.</p>
  <div class="pad" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"
    @lostpointercapture="up" @contextmenu.prevent>
    <div aria-live="polite">
      <template v-if="winner!==null">Первый игрок выбран</template>
      <template v-else-if="!points.length"><img src="/first.svg" alt="" draggable="false">Коснитесь поля</template>
      <template v-else-if="points.length===1">Ждём ещё игрока</template>
      <strong v-else>{{time}}</strong>
    </div>
    <div class="finger" v-for="p in points" :key="p.id" :class="{chosen:winner===p.id,fade:winner!==null && winner!==p.id}"
      :style="{left:p.x+'px',top:p.y+'px',color:p.color}"></div>
  </div>
  <button v-if="winner!==null" class="primary again" @click="reset">Ещё раз</button>
  <details>
    <summary>Выбрать по номеру</summary>
    <p>Пронумеруйте места по часовой стрелке, начиная с себя.</p>
    <div class="line"><strong>Игроки</strong>
      <button aria-label="Уменьшить" :disabled="count<=2" @click="count--;number=null">−</button>{{count}}
      <button aria-label="Увеличить" :disabled="count>=20" @click="count++;number=null">+</button>
      <button class="primary" @click="number=1+Math.floor(Math.random()*count)">Выбрать</button>
      <strong aria-live="polite" v-if="number">Начинает игрок № {{number}}</strong>
    </div>
  </details>
</template>
<style scoped>
.pad{height:clamp(290px,55svh,650px);position:relative;background:#252338;color:white;border-radius:26px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden;display:grid;place-items:center;text-align:center;font-size:21px;font-weight:700}
.pad img{width:78px;margin:0 auto 15px}
.pad strong{font-size:72px}
.finger{position:absolute;width:72px;height:72px;border:6px solid;border-radius:50%;transform:translate(-50%,-50%);background:color-mix(in srgb,currentColor 32%, transparent);pointer-events:none}
.chosen{box-shadow:0 0 0 10px #252338,0 0 0 14px currentColor,0 0 80px 10px currentColor;background:currentColor;z-index:2}
.fade{opacity:.13}
.again{margin-top:14px;width:100%}
details{margin-top:20px}
summary{cursor:pointer;font-weight:750;padding:10px 0}
</style>
