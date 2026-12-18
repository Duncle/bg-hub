export const games = {
  tyrants: 'Тираны Подземья',
  wings: 'Крылья'
}

const tyrants = [
  ['sites','Локации','Сумма ПО за все контролируемые локации, включая полный контроль'],
  ['full','Полный контроль','Количество локаций × 2'],
  ['trophies','Зал трофеев','Количество войск'],
  ['deck','Карты','Сумма ПО в колоде, руке и сбросе'],
  ['inner','Внутренний круг','Сумма ПО за продвинутые карты'],
  ['tokens','Жетоны ПО','Сумма номиналов']
]
const wings = [
  ['birds','Птицы','Сумма ПО на картах'],
  ['bonus','Бонусные карты','Сумма ПО за бонусы'],
  ['goals','Цели раундов','Сумма ПО за 4 раунда'],
  ['eggs','Яйца','Количество на птицах'],
  ['cached','Запасённый корм','Жетоны на птицах'],
  ['tucked','Подложенные карты','Количество под птицами']
]

export function rows(game, options, count) {
  if (game === 'tyrants') return tyrants
  const list = [...wings]
  if (options.duet && count === 2) list.push(['duet','Дуэт','Жетоны в самой большой связной группе'])
  if (options.america) list.push(['humming','Колибри','Сумма ПО на треке, включая штрафы'])
  if (options.oceania) {
    for (const [key,label] of [['forest','Лес'],['grass','Степь'],['water','Водоём']]) {
      list.push([key,label,'Потраченный нектар','nectar'])
    }
  }
  list.push(['food','Остаток корма','Только для разрешения ничьей'])
  return list
}

export function nectarPoints(amounts, n) {
  if (!n) return 0
  const ahead = amounts.filter(x => x > n).length
  const tied = amounts.filter(x => x === n).length
  const prizes = [5,2].slice(ahead, ahead + tied)
  return Math.floor(prizes.reduce((a,b) => a+b,0) / tied)
}

export function scores(game, players, options) {
  const fields = rows(game, options, players.length)
  return players.map((player,i) => {
    let total = 0, nectar = 0
    for (const [key,,,type] of fields) {
      const n = Number(player[key]) || 0
      if (type === 'nectar') nectar += nectarPoints(players.map(p => Number(p[key]) || 0), n)
      else if (key !== 'food') total += key === 'full' ? 2*n : n
    }
    return {i, name:player.name.trim() || 'Игрок '+(i+1), total:total+nectar, nectar,
      food:game === 'wings' ? Number(player.food) || 0 : 0}
  })
}

export function standings(results) {
  const sorted = [...results].sort((a,b) => b.total-a.total || b.food-a.food)
  return sorted.map(p => ({...p, rank:1+sorted.findIndex(q => p.total===q.total && p.food===q.food)}))
}
