import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  ASSEMBLIES,
  BOOKINGS,
  COMMON_AREAS,
  CONDO,
  CURRENT_COMPETENCE,
  DOCUMENTS,
  DUES,
  ENTRIES,
  NOTICES,
  PEOPLE,
  TICKETS,
  UNITS,
} from '@/data/mock'
import {
  apportion,
  assemblyQuorum,
  checkBooking,
  computeInterest,
  rateableExpense,
  ticketDueAt,
  unitById,
  voteEligibility,
  type BookingCheck,
  type BookingDraft,
  type VoteEligibility,
} from '@/data/query'
import { NOW } from '@/lib/clock'
import type {
  Assembly,
  Booking,
  CommonArea,
  CondoDoc,
  CondoSettings,
  Due,
  DueExtra,
  Entry,
  Notice,
  Person,
  Priority,
  Ticket,
  TicketKind,
  TicketStatus,
  Unit,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)
const round2 = (v: number) => Math.round(v * 100) / 100

export interface GenerateResult {
  ok: boolean
  /** Quantas cotas foram emitidas. */
  created: number
  /** Já existiam cotas nesta competência. */
  duplicated: boolean
  expense: number
  total: number
}

export interface NewTicketInput {
  unitId: number
  kind: TicketKind
  title: string
  description: string
  priority: Priority
  ownerId: number
}

export interface VoteResult {
  ok: boolean
  eligibility: VoteEligibility
}

const seed = () => ({
  // Carimbo do lote semeado; muda de mês, o estado persistido é descartado.
  seedStamp: CURRENT_COMPETENCE,
  settings: { ...CONDO },
  units: UNITS.map((u) => ({ ...u, residentIds: [...u.residentIds], vehicles: u.vehicles.map((v) => ({ ...v })), pets: u.pets.map((p) => ({ ...p })) })),
  people: PEOPLE.map((p) => ({ ...p })),
  dues: DUES.map((d) => ({ ...d, extras: d.extras.map((e) => ({ ...e })) })),
  areas: COMMON_AREAS.map((a) => ({ ...a, rules: [...a.rules], seeds: [...a.seeds] })),
  bookings: BOOKINGS.map((b) => ({ ...b })),
  assemblies: ASSEMBLIES.map((a) => ({
    ...a,
    agenda: a.agenda.map((i) => ({ ...i, options: [...i.options] })),
    votes: a.votes.map((v) => ({ ...v })),
  })),
  tickets: TICKETS.map((t) => ({ ...t, log: t.log.map((l) => ({ ...l })) })),
  entries: ENTRIES.map((e) => ({ ...e })),
  notices: NOTICES.map((n) => ({ ...n })),
  documents: DOCUMENTS.map((d) => ({ ...d })),
})

export const useCondoStore = defineStore(
  'cd-data',
  () => {
    const initial = seed()

    const seedStamp = ref(initial.seedStamp)
    const settings = ref<CondoSettings>(initial.settings)
    const units = ref<Unit[]>(initial.units)
    const people = ref<Person[]>(initial.people)
    const dues = ref<Due[]>(initial.dues)
    const areas = ref<CommonArea[]>(initial.areas)
    const bookings = ref<Booking[]>(initial.bookings)
    const assemblies = ref<Assembly[]>(initial.assemblies)
    const tickets = ref<Ticket[]>(initial.tickets)
    const entries = ref<Entry[]>(initial.entries)
    const notices = ref<Notice[]>(initial.notices)
    const documents = ref<CondoDoc[]>(initial.documents)

    // -----------------------------------------------------------------------
    // Unidades
    // -----------------------------------------------------------------------
    function updateUnit(id: number, patch: Partial<Unit>) {
      units.value = units.value.map((u) => (u.id === id ? { ...u, ...patch } : u))
    }

    // -----------------------------------------------------------------------
    // Cotas
    // -----------------------------------------------------------------------
    /** Gera a cota da competência rateando a despesa pela fração ideal. */
    function generateDues(competence: string): GenerateResult {
      const expense = rateableExpense(entries.value, competence)
      const existing = dues.value.filter((d) => d.competence === competence)
      if (existing.length > 0) {
        const total = round2(existing.reduce((s, d) => s + d.total, 0))
        return { ok: false, created: 0, duplicated: true, expense, total }
      }

      const ap = apportion(expense, units.value)
      const dueAt = new Date(
        Number(competence.slice(0, 4)),
        Number(competence.slice(5, 7)) - 1,
        settings.value.dueDay,
        12
      ).toISOString()

      let id = nextId(dues.value)
      const created: Due[] = ap.lines.map((line) => {
        const ordinary = line.amount
        const reserveFund = round2((ordinary * settings.value.reserveFundPercent) / 100)
        const extras: DueExtra[] = []
        const total = round2(ordinary + reserveFund)
        return {
          id: id++,
          unitId: line.unitId,
          competence,
          ordinary,
          reserveFund,
          extras,
          total,
          dueAt,
          status: 'aberta' as const,
          paidAt: null,
          interest: 0,
        }
      })

      dues.value = [...dues.value, ...created]
      return {
        ok: true,
        created: created.length,
        duplicated: false,
        expense,
        total: round2(created.reduce((s, d) => s + d.total, 0)),
      }
    }

    /** Baixa do pagamento: grava a data e os juros efetivamente cobrados. */
    function payDue(dueId: number): Due | undefined {
      const due = dues.value.find((d) => d.id === dueId)
      if (!due || due.paidAt) return undefined
      // Os juros só viram fato agora, na baixa. Até aqui eram cálculo.
      const charge = computeInterest(due, settings.value, NOW)
      const paid: Due = {
        ...due,
        paidAt: NOW.toISOString(),
        status: 'paga',
        interest: round2(charge.fine + charge.interest),
      }
      dues.value = dues.value.map((d) => (d.id === dueId ? paid : d))
      return paid
    }

    /** Desfaz a baixa (erro de conciliação). */
    function reopenDue(dueId: number) {
      dues.value = dues.value.map((d) => (d.id === dueId ? { ...d, paidAt: null, status: 'aberta', interest: 0 } : d))
    }

    /** Registra acordo — a cota deixa de contar como vencida. */
    function setAgreement(dueId: number, on: boolean) {
      dues.value = dues.value.map((d) =>
        d.id === dueId && !d.paidAt ? { ...d, status: on ? 'acordo' : 'aberta' } : d
      )
    }

    // -----------------------------------------------------------------------
    // Reservas
    // -----------------------------------------------------------------------
    /** Cria a reserva se a regra deixar; devolve o mesmo relatório da tela. */
    function requestBooking(draft: BookingDraft & { note?: string }): BookingCheck & { booking?: Booking } {
      const area = areas.value.find((a) => a.id === draft.areaId)
      const check = checkBooking(draft, area, bookings.value, units.value, NOW)
      if (!check.ok || !area) return check

      const booking: Booking = {
        id: nextId(bookings.value),
        areaId: draft.areaId,
        unitId: draft.unitId,
        date: draft.date,
        startHour: draft.startHour,
        endHour: draft.endHour,
        status: 'solicitada',
        fee: area.feeAmount,
        note: draft.note ?? '',
      }
      bookings.value = [...bookings.value, booking]
      return { ...check, booking }
    }

    /** Reconfere o conflito na aprovação — a agenda pode ter mudado. */
    function approveBooking(id: number): BookingCheck {
      const booking = bookings.value.find((b) => b.id === id)
      if (!booking) return { ok: false, issue: 'notFound' }
      const area = areas.value.find((a) => a.id === booking.areaId)
      const check = checkBooking(
        { ...booking, id: booking.id },
        area,
        bookings.value.filter((b) => b.id !== id),
        units.value,
        NOW
      )
      if (!check.ok) return check
      bookings.value = bookings.value.map((b) => (b.id === id ? { ...b, status: 'aprovada' } : b))
      return check
    }

    function rejectBooking(id: number) {
      bookings.value = bookings.value.map((b) => (b.id === id ? { ...b, status: 'recusada' } : b))
    }

    function cancelBooking(id: number) {
      bookings.value = bookings.value.map((b) => (b.id === id ? { ...b, status: 'cancelada' } : b))
    }

    // -----------------------------------------------------------------------
    // Assembleias
    // -----------------------------------------------------------------------
    function castVote(assemblyId: number, itemId: number, unitId: number, option: string): VoteResult {
      const assembly = assemblies.value.find((a) => a.id === assemblyId)
      const unit = unitById(units.value, unitId)
      if (!assembly || !unit) {
        return { ok: false, eligibility: { allowed: false, reason: 'inactive' } }
      }
      const eligibility = voteEligibility(unit, assembly, itemId, dues.value, NOW)
      if (!eligibility.allowed) return { ok: false, eligibility }

      const updated: Assembly = {
        ...assembly,
        votes: [...assembly.votes, { itemId, unitId, option, at: NOW.toISOString() }],
      }
      assemblies.value = assemblies.value.map((a) => (a.id === assemblyId ? updated : a))
      return { ok: true, eligibility }
    }

    /** Lavra a ata; só sai com o quórum atingido. */
    function issueMinutes(assemblyId: number, text: string): boolean {
      const assembly = assemblies.value.find((a) => a.id === assemblyId)
      if (!assembly || assembly.minutes) return false
      if (!assemblyQuorum(assembly, units.value, dues.value, NOW).reached) return false
      assemblies.value = assemblies.value.map((a) => (a.id === assemblyId ? { ...a, minutes: text } : a))
      return true
    }

    // -----------------------------------------------------------------------
    // Ocorrências
    // -----------------------------------------------------------------------
    function openTicket(input: NewTicketInput): Ticket {
      const openedAt = NOW.toISOString()
      const unit = unitById(units.value, input.unitId)
      const ticket: Ticket = {
        id: nextId(tickets.value),
        unitId: input.unitId,
        openedById: unit?.residentIds[0] ?? 1,
        kind: input.kind,
        title: input.title,
        description: input.description,
        priority: input.priority,
        status: 'aberta',
        openedAt,
        // O prazo nasce da prioridade, nunca é digitado.
        dueAt: ticketDueAt(openedAt, input.priority),
        ownerId: input.ownerId,
        log: [{ at: openedAt, byId: unit?.residentIds[0] ?? 1, text: '#received' }],
      }
      tickets.value = [ticket, ...tickets.value]
      return ticket
    }

    function moveTicket(id: number, status: TicketStatus, byId = 1) {
      const token =
        status === 'em-andamento'
          ? '#assigned'
          : status === 'resolvida'
            ? '#closed'
            : status === 'cancelada'
              ? '#cancelled'
              : '#received'
      tickets.value = tickets.value.map((t) =>
        t.id === id ? { ...t, status, log: [...t.log, { at: NOW.toISOString(), byId, text: token }] } : t
      )
    }

    function assignTicket(id: number, ownerId: number) {
      tickets.value = tickets.value.map((t) =>
        t.id === id
          ? { ...t, ownerId, log: [...t.log, { at: NOW.toISOString(), byId: ownerId, text: '#assigned' }] }
          : t
      )
    }

    function addTicketNote(id: number, byId: number, text: string) {
      tickets.value = tickets.value.map((t) =>
        t.id === id ? { ...t, log: [...t.log, { at: NOW.toISOString(), byId, text }] } : t
      )
    }

    // -----------------------------------------------------------------------
    // Lançamentos e configurações
    // -----------------------------------------------------------------------
    function addEntry(entry: Omit<Entry, 'id'>): Entry {
      const row: Entry = { ...entry, id: nextId(entries.value) }
      entries.value = [...entries.value, row]
      return row
    }

    function updateSettings(patch: Partial<CondoSettings>) {
      settings.value = { ...settings.value, ...patch }
    }

    function resetDemo() {
      const fresh = seed()
      seedStamp.value = fresh.seedStamp
      settings.value = fresh.settings
      units.value = fresh.units
      people.value = fresh.people
      dues.value = fresh.dues
      areas.value = fresh.areas
      bookings.value = fresh.bookings
      assemblies.value = fresh.assemblies
      tickets.value = fresh.tickets
      entries.value = fresh.entries
      notices.value = fresh.notices
      documents.value = fresh.documents
    }

    return {
      seedStamp,
      settings,
      units,
      people,
      dues,
      areas,
      bookings,
      assemblies,
      tickets,
      entries,
      notices,
      documents,

      updateUnit,

      generateDues,
      payDue,
      reopenDue,
      setAgreement,

      requestBooking,
      approveBooking,
      rejectBooking,
      cancelBooking,

      castVote,
      issueMinutes,

      openTicket,
      moveTicket,
      assignTicket,
      addTicketNote,

      addEntry,
      updateSettings,
      resetDemo,
    }
  },
  {
    persist: {
      key: 'cd-data',
      pick: [
        'seedStamp',
        'settings',
        'units',
        'people',
        'dues',
        'areas',
        'bookings',
        'assemblies',
        'tickets',
        'entries',
        'notices',
        'documents',
      ],
      // Os dados nascem relativos à âncora de agora. Se o mês virou desde a
      // última visita, o estado gravado descreve outro calendário — melhor
      // semear de novo do que mostrar uma competência que não existe mais.
      afterHydrate(ctx) {
        const store = ctx.store as unknown as { seedStamp: string; resetDemo: () => void }
        if (store.seedStamp !== CURRENT_COMPETENCE) {
          store.resetDemo()
        }
      },
    },
  }
)
