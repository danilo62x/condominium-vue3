import { defineStore } from 'pinia'
import { ref } from 'vue'
import { CLOSED_COMPETENCE, COMPETENCES } from '@/data/mock'

/**
 * Recortes compartilhados entre as telas da administração: a competência
 * (cotas, prestação de contas, calendário) e o bloco (unidades, cotas,
 * ocorrências). Ficam num store à parte para a escolha do síndico
 * atravessar a navegação sem virar parâmetro de rota.
 */
export const useFiltersStore = defineStore(
  'cd-filters',
  () => {
    /** Competência `YYYY-MM` em foco — nasce na última competência fechada. */
    const competence = ref(CLOSED_COMPETENCE)
    /** `todos` ou o identificador do bloco. */
    const block = ref('todos')
    /** `todas` ou o id da área comum, no calendário de reservas. */
    const areaId = ref<number | 'todas'>('todas')

    function setCompetence(value: string) {
      competence.value = value
    }
    function setBlock(value: string) {
      block.value = value
    }
    function setAreaId(value: number | 'todas') {
      areaId.value = value
    }
    function reset() {
      competence.value = CLOSED_COMPETENCE
      block.value = 'todos'
      areaId.value = 'todas'
    }

    return { competence, block, areaId, setCompetence, setBlock, setAreaId, reset }
  },
  {
    persist: {
      key: 'cd-filters',
      pick: ['competence', 'block', 'areaId'],
      // A competência gravada pode ser de um mês que já saiu da janela de
      // três meses; nesse caso volta para a última competência fechada.
      afterHydrate(ctx) {
        const store = ctx.store as unknown as { competence: string }
        if (!COMPETENCES.includes(store.competence)) {
          store.competence = CLOSED_COMPETENCE
        }
      },
    },
  }
)
