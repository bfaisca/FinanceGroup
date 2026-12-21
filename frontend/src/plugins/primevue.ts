import type { App } from 'vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import Tooltip from 'primevue/tooltip'
import Aura from '@primeuix/themes/aura'
import { definePreset } from '@primeuix/themes'

/** Classe aplicada em <html> para o modo escuro (ver composables/useTheme). */
export const DARK_MODE_CLASS = 'app-dark'

/**
 * Design system — docs/DESIGN_SYSTEM.md.
 * Preset Aura com identidade própria: primária "jabuticaba" (roxo profundo), neutros frios levemente
 * arroxeados e componentes mais contidos (menos sombras, cantos coerentes com a hierarquia).
 * As cores semânticas financeiras (receita/despesa/alerta) ficam em `assets/styles/tokens.css`.
 */
const jabuticaba = {
  50: '#f7f2f9',
  100: '#ede2f2',
  200: '#dac4e4',
  300: '#c09dd1',
  400: '#a277b9',
  500: '#86579f',
  600: '#6d4285',
  700: '#57316c',
  800: '#462758',
  900: '#371e46',
  950: '#22112c',
}

const neutral = {
  0: '#ffffff',
  50: '#f7f6f9',
  100: '#efedf2',
  200: '#e3e0e8',
  300: '#ccc8d3',
  400: '#a39eac',
  500: '#787282',
  600: '#5b5565',
  700: '#443f4d',
  800: '#2d2934',
  900: '#1f1c25',
  950: '#151319',
}

export const GroupFinancePreset = definePreset(Aura, {
  primitive: {
    borderRadius: { none: '0', xs: '3px', sm: '5px', md: '8px', lg: '10px', xl: '14px' },
    jabuticaba,
  },
  semantic: {
    transitionDuration: '0.15s',
    focusRing: { width: '2px', style: 'solid', color: '{primary.color}', offset: '2px', shadow: 'none' },
    primary: {
      50: '{jabuticaba.50}',
      100: '{jabuticaba.100}',
      200: '{jabuticaba.200}',
      300: '{jabuticaba.300}',
      400: '{jabuticaba.400}',
      500: '{jabuticaba.500}',
      600: '{jabuticaba.600}',
      700: '{jabuticaba.700}',
      800: '{jabuticaba.800}',
      900: '{jabuticaba.900}',
      950: '{jabuticaba.950}',
    },
    formField: { paddingX: '0.75rem', paddingY: '0.5625rem', borderRadius: '{border.radius.md}' },
    overlay: {
      select: { borderRadius: '{border.radius.lg}', shadow: '0 12px 32px -12px rgb(21 19 25 / 0.28)' },
      popover: { borderRadius: '{border.radius.lg}', shadow: '0 12px 32px -12px rgb(21 19 25 / 0.28)' },
      modal: {
        borderRadius: '{border.radius.xl}',
        padding: '1.5rem',
        shadow: '0 24px 64px -24px rgb(21 19 25 / 0.45)',
      },
      navigation: { shadow: '0 12px 32px -12px rgb(21 19 25 / 0.28)' },
    },
    colorScheme: {
      light: {
        surface: neutral,
        // Primário escuro no claro: contraste AAA de texto/botões sobre branco.
        primary: {
          color: '{jabuticaba.700}',
          contrastColor: '#ffffff',
          hoverColor: '{jabuticaba.800}',
          activeColor: '{jabuticaba.900}',
        },
        highlight: {
          background: '{jabuticaba.50}',
          focusBackground: '{jabuticaba.100}',
          color: '{jabuticaba.800}',
          focusColor: '{jabuticaba.900}',
        },
        text: {
          color: '{surface.900}',
          hoverColor: '{surface.950}',
          mutedColor: '{surface.600}',
          hoverMutedColor: '{surface.700}',
        },
        content: { borderColor: '{surface.200}', hoverBackground: '{surface.50}' },
        formField: {
          borderColor: '{surface.300}',
          hoverBorderColor: '{surface.500}',
          color: '{surface.900}',
          placeholderColor: '{surface.500}',
          shadow: 'none',
        },
      },
      dark: {
        surface: neutral,
        primary: {
          color: '{jabuticaba.300}',
          contrastColor: '{jabuticaba.950}',
          hoverColor: '{jabuticaba.200}',
          activeColor: '{jabuticaba.100}',
        },
        highlight: {
          background: 'color-mix(in srgb, {jabuticaba.300}, transparent 84%)',
          focusBackground: 'color-mix(in srgb, {jabuticaba.300}, transparent 76%)',
          color: '{jabuticaba.100}',
          focusColor: '{jabuticaba.50}',
        },
        text: {
          color: '{surface.50}',
          hoverColor: '{surface.0}',
          mutedColor: '{surface.400}',
          hoverMutedColor: '{surface.300}',
        },
        content: { background: '{surface.900}', hoverBackground: '{surface.800}', borderColor: '{surface.800}' },
        formField: {
          background: '{surface.950}',
          borderColor: '{surface.700}',
          hoverBorderColor: '{surface.500}',
          shadow: 'none',
        },
      },
    },
  },
  components: {
    button: { root: { label: { fontWeight: '600' }, gap: '0.5rem' } },
    datatable: {
      headerCell: { background: 'transparent', padding: '0.625rem 1rem' },
      bodyCell: { padding: '0.875rem 1rem' },
      columnTitle: { fontWeight: '600' },
    },
    tabs: {
      tablist: { background: 'transparent' },
      tab: { padding: '0.875rem 0.25rem', margin: '0 1.25rem -1px 0', fontWeight: '600' },
      tabpanel: { background: 'transparent', padding: '1.5rem 0 0 0' },
    },
    dialog: { title: { fontSize: '1.1875rem', fontWeight: '700' } },
    drawer: { title: { fontSize: '1.1875rem', fontWeight: '700' } },
    tooltip: { root: { maxWidth: '16rem', padding: '0.375rem 0.625rem' } },
    paginator: { navButton: { borderRadius: '{border.radius.md}', width: '2.25rem', height: '2.25rem' } },
    message: { text: { fontWeight: '500', fontSize: '0.9375rem' } },
    tag: { root: { fontWeight: '600', fontSize: '0.8125rem' } },
  },
})

/** Textos dos componentes PrimeVue em pt-BR. */
const ptBR = {
  accept: 'Sim',
  reject: 'Não',
  choose: 'Escolher',
  upload: 'Enviar',
  cancel: 'Cancelar',
  clear: 'Limpar',
  apply: 'Aplicar',
  passwordPrompt: 'Digite uma senha',
  weak: 'Fraca',
  medium: 'Média',
  strong: 'Forte',
  emptyMessage: 'Nenhum resultado encontrado',
  emptyFilterMessage: 'Nenhum resultado encontrado',
  searchMessage: '{0} resultados disponíveis',
  selectionMessage: '{0} itens selecionados',
  emptySelectionMessage: 'Nenhum item selecionado',
  emptySearchMessage: 'Nenhum resultado encontrado',
  today: 'Hoje',
  dateFormat: 'dd/mm/yy',
  firstDayOfWeek: 0,
  dayNames: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
  dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  dayNamesMin: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
  monthNames: [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ],
  monthNamesShort: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  aria: {
    close: 'Fechar',
    showPassword: 'Mostrar senha',
    hidePassword: 'Ocultar senha',
  },
}

export function installPrimeVue(app: App): void {
  app.use(PrimeVue, {
    theme: {
      preset: GroupFinancePreset,
      options: {
        darkModeSelector: `.${DARK_MODE_CLASS}`,
        cssLayer: false,
      },
    },
    locale: ptBR,
    ripple: false,
  })
  app.use(ToastService)
  app.use(ConfirmationService)
  app.directive('tooltip', Tooltip)
}
