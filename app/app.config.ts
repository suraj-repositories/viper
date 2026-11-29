export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'neutral',
    },
    dropdownMenu: {
      slots: {
        item: 'text-xs py-1.5',
        label: 'text-[11px] py-1',
      },
    },
    selectMenu: {
      slots: {
        item: 'text-xs py-1.5',
        label: 'text-[11px] py-1',
      },
    },
    select: {
      slots: {
        item: 'text-xs py-1.5',
        label: 'text-[11px] py-1',
      },
    },
  },
})
