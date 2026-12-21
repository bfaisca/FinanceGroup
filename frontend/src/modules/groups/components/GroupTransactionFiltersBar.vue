<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import DateInput from '@/components/DateInput.vue'
import FormField from '@/components/FormField.vue'
import { useDebouncedCallback } from '@/composables/useDebouncedCallback'
import { buildCategoryOptions } from '@/modules/categories/tree'
import { SORT_OPTIONS } from '@/modules/transactions/filters'
import { useCategoriesStore } from '@/stores/categories'
import { STATUS_PRESENTATION } from '@/utils/labels'
import { countActiveGroupFilters, type GroupTransactionFilters } from '../filters'
import type { GroupMemberDto } from '../types'

const props = withDefaults(
  defineProps<{
    modelValue: GroupTransactionFilters
    /** Membros (inclusive ex-membros) para os filtros "quem cadastrou" e "quem pagou". */
    members?: GroupMemberDto[]
    /** Período padrão da aba (mês atual): não conta como filtro ativo e é o que "Limpar filtros" restaura. */
    defaultPeriod?: { from: string; to: string }
    debounceMs?: number
  }>(),
  { members: () => [], debounceMs: 300 },
)

const emit = defineEmits<{ 'update:modelValue': [value: GroupTransactionFilters] }>()

const categories = useCategoriesStore()
const searchText = ref(props.modelValue.search ?? '')
const isDefaultPeriod = computed(
  () =>
    props.defaultPeriod !== undefined &&
    props.modelValue.from === props.defaultPeriod.from &&
    props.modelValue.to === props.defaultPeriod.to,
)
const activeCount = computed(() =>
  countActiveGroupFilters(
    isDefaultPeriod.value ? { ...props.modelValue, from: undefined, to: undefined } : props.modelValue,
  ),
)

/** Recolhido por padrão; abre sozinho quando a tela já chega filtrada. */
const expanded = ref(activeCount.value > 0)

/** Qualquer mudança de filtro volta para a primeira página. */
function update(patch: Partial<GroupTransactionFilters>): void {
  emit('update:modelValue', { ...props.modelValue, ...patch, page: 1 })
}

const debounced = useDebouncedCallback((value: string) => {
  update({ search: value.trim() || undefined })
}, props.debounceMs)

watch(
  () => props.modelValue.search,
  (value) => {
    if ((value ?? '') !== searchText.value.trim()) {
      debounced.cancel()
      searchText.value = value ?? ''
    }
  },
)

const statusOptions = [
  { value: null, label: 'Todas as situações' },
  ...(Object.keys(STATUS_PRESENTATION) as (keyof typeof STATUS_PRESENTATION)[]).map((value) => ({
    value,
    label: STATUS_PRESENTATION[value].label,
  })),
]

// Grupos só têm despesas (D-046): sem filtro de tipo; só categorias de despesa.
const categoryOptions = computed(() =>
  buildCategoryOptions(categories.items, 'Expense', { includeInactive: true }).map((o) => ({
    value: o.value,
    label: o.label,
  })),
)

const memberOptions = computed(() =>
  props.members.map((m) => ({ value: m.userId, label: m.status === 'Active' ? m.name : `${m.name} (ex-membro)` })),
)

function clearAll(): void {
  debounced.cancel()
  searchText.value = ''
  emit('update:modelValue', {
    page: 1,
    pageSize: props.modelValue.pageSize,
    sort: props.modelValue.sort,
    ...(props.defaultPeriod ? { from: props.defaultPeriod.from, to: props.defaultPeriod.to } : {}),
  })
}
</script>

<template>
  <section class="gtx-filters" aria-label="Filtros de movimentações do grupo">
    <div class="gtx-filters__top">
      <IconField class="gtx-filters__search">
        <InputIcon class="pi pi-search" aria-hidden="true" />
        <InputText
          v-model="searchText"
          type="search"
          name="search"
          aria-label="Buscar por descrição"
          placeholder="Buscar por descrição"
          autocomplete="off"
          fluid
          @input="debounced.run(searchText)"
          @keydown.enter.prevent="debounced.flush(searchText)"
        />
      </IconField>
      <Button
        class="gtx-filters__toggle"
        type="button"
        :label="activeCount > 0 ? `Filtros (${activeCount})` : 'Filtros'"
        icon="pi pi-filter"
        severity="secondary"
        outlined
        aria-controls="gtx-filters-panel"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      />
    </div>

    <div id="gtx-filters-panel" class="gtx-filters__panel" :class="{ 'gtx-filters__panel--open': expanded }">
      <div class="gtx-filters__grid">
        <FormField id="gfilter-from" v-slot="{ id, describedBy, invalid }" label="De">
          <DateInput
            :id="id"
            :model-value="modelValue.from ?? null"
            :described-by="describedBy"
            :invalid="invalid"
            :max="modelValue.to ?? null"
            @update:model-value="update({ from: $event ?? undefined })"
          />
        </FormField>
        <FormField id="gfilter-to" v-slot="{ id, describedBy, invalid }" label="Até">
          <DateInput
            :id="id"
            :model-value="modelValue.to ?? null"
            :described-by="describedBy"
            :invalid="invalid"
            :min="modelValue.from ?? null"
            @update:model-value="update({ to: $event ?? undefined })"
          />
        </FormField>
        <FormField id="gfilter-status" v-slot="{ id }" label="Situação">
          <Select
            :input-id="id"
            :model-value="modelValue.status ?? null"
            :options="statusOptions"
            option-label="label"
            option-value="value"
            placeholder="Todas as situações"
            fluid
            @update:model-value="update({ status: $event ?? undefined })"
          />
        </FormField>
        <FormField
          id="gfilter-category"
          v-slot="{ id }"
          label="Categoria"
          hint="Inclui as subcategorias da categoria escolhida."
        >
          <Select
            :input-id="id"
            :model-value="modelValue.categoryId ?? null"
            :options="categoryOptions"
            option-label="label"
            option-value="value"
            placeholder="Todas as categorias"
            show-clear
            filter
            fluid
            @update:model-value="update({ categoryId: $event ?? undefined })"
          />
        </FormField>
        <FormField id="gfilter-created-by" v-slot="{ id }" label="Quem cadastrou">
          <Select
            :input-id="id"
            :model-value="modelValue.createdByUserId ?? null"
            :options="memberOptions"
            option-label="label"
            option-value="value"
            placeholder="Todos os participantes"
            show-clear
            fluid
            @update:model-value="update({ createdByUserId: $event ?? undefined })"
          />
        </FormField>
        <FormField
          id="gfilter-paid-by"
          v-slot="{ id }"
          label="Quem pagou"
          hint="Movimentações com ao menos um pagamento dessa pessoa."
        >
          <Select
            :input-id="id"
            :model-value="modelValue.paidByUserId ?? null"
            :options="memberOptions"
            option-label="label"
            option-value="value"
            placeholder="Todos os participantes"
            show-clear
            fluid
            @update:model-value="update({ paidByUserId: $event ?? undefined })"
          />
        </FormField>
        <FormField id="gfilter-sort" v-slot="{ id }" label="Ordenar por">
          <Select
            :input-id="id"
            :model-value="modelValue.sort"
            :options="SORT_OPTIONS as unknown as { value: string; label: string }[]"
            option-label="label"
            option-value="value"
            placeholder="Ordenar por"
            fluid
            @update:model-value="update({ sort: $event })"
          />
        </FormField>
      </div>
      <div class="gtx-filters__actions">
        <Button
          type="button"
          label="Limpar filtros"
          icon="pi pi-filter-slash"
          severity="secondary"
          text
          :disabled="activeCount === 0"
          @click="clearAll"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.gtx-filters {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-3);
  margin-bottom: var(--gf-space-5);
}

.gtx-filters__top {
  display: flex;
  gap: var(--gf-space-2);
}

.gtx-filters__search {
  flex: 1;
  min-width: 0;
  max-width: 32rem;
}

.gtx-filters__toggle {
  flex-shrink: 0;
}

.gtx-filters__panel {
  padding: var(--gf-space-4);
  border-radius: var(--gf-radius-lg);
  background: var(--gf-surface-sunken);
}

.gtx-filters__panel:not(.gtx-filters__panel--open) {
  display: none;
}

.gtx-filters__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
  gap: var(--gf-space-3) var(--gf-space-4);
}

.gtx-filters__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--gf-space-3);
}
</style>
