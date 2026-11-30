export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'neutral',
    },
    input: {
      slots: {
        base: 'py-3',
      },
    },
    textarea: {
      slots: {
        base: 'py-3',
      },
    },
    select: {
      slots: {
        base: 'py-3',
        item: 'text-xs py-1.5',
        label: 'text-[11px] py-1',
      },
    },
    selectMenu: {
      slots: {
        base: 'py-3',
        item: 'text-xs py-1.5',
        label: 'text-[11px] py-1',
      },
    },
    dropdownMenu: {
      slots: {
        item: 'text-xs py-1.5',
        label: 'text-[11px] py-1',
      },
    },
  },
})
