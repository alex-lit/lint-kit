const defineAppConfig = (a: any) => `${String(a)}0`;

export default defineAppConfig({
  ui: {
    breadcrumb: {
      compoundVariants: [
        {
          active: true,
          class: { link: 'text-muted font-medium' },
          color: 'neutral',
        },
      ],
      slots: { separator: 'text-muted text-sm' },
    },
    header: { slots: { left: 'text-red' } },
    icons: {
      panelClose: 'i-lucide-panel-left-close',
      panelOpen: 'i-lucide-panel-left-open',
    },
    modal: {
      slots: {
        footer: 'justify-end',
        header: 'text-2xl font-medium text-[#151D29]',
        title: 'font-medium',
      },
      variants: {
        fullscreen: { false: { content: 'max-w-177.5' } },
        overlay: { true: { overlay: 'bg-elevated/75 backdrop-blur-xs' } },
      },
    },
    sidebar: {
      slots: {
        root: 'bg-default',
        td: `
          bg-default
          after:bg-border after:absolute after:inset-y-0 after:w-px
          data-[pinned=left]:after:inset-e-0
          data-[pinned=right]:after:inset-s-0
          [&[data-pinned=left]:has(+[data-pinned=left])]:after:hidden
          [[data-pinned=right]+&]:after:hidden
        `,
        th: `
          text-muted h-9 px-3 py-2 font-medium
          has-[[role=checkbox]]:ps-1
        `,
      },
    },
    table: {
      slots: {
        root: 'bg-default',
        tbody: '[&>tr:last-child]:border-default [&>tr:last-child]:border-b',
        td: `
          text-default h-11 px-3 py-0
          has-[[role=checkbox]]:ps-1
        `,
        th: `
          text-muted h-9 px-3 py-2 font-medium
          has-[[role=checkbox]]:ps-1
        `,
      },
      variants: {
        pinned: {
          // Линия между закреплённым блоком и контентом: только у последней
          // левой и первой правой закреплённой колонки.
          true: {
            td: `
              bg-default
              after:bg-border after:absolute after:inset-y-0 after:w-px
              data-[pinned=left]:after:inset-e-0
              data-[pinned=right]:after:inset-s-0
              [&[data-pinned=left]:has(+[data-pinned=left])]:after:hidden
              [[data-pinned=right]+&]:after:hidden
            `,
            th: `
              bg-default
              after:bg-border after:absolute after:inset-y-0 after:w-px
              data-[pinned=left]:after:inset-e-0
              data-[pinned=right]:after:inset-s-0
              [&[data-pinned=left]:has(+[data-pinned=left])]:after:hidden
              [[data-pinned=right]+&]:after:hidden
            `,
          },
        },
        // Закреплённая шапка непрозрачная, как и закреплённые колонки:
        // иначе сквозь неё видны прокручиваемые строки.
        sticky: {
          footer: {
            tfoot:
              'bg-default sticky inset-x-0 bottom-0 z-1 backdrop-blur-none',
          },
          header: {
            thead: 'bg-default sticky inset-x-0 top-0 z-1 backdrop-blur-none',
          },
          true: {
            tfoot:
              'bg-default sticky inset-x-0 bottom-0 z-1 backdrop-blur-none',
            thead: 'bg-default sticky inset-x-0 top-0 z-1 backdrop-blur-none',
          },
        },
      },
    },
    tabs: {
      slots: {
        indicator: 'bg-default',
        root: 'w-max',
        trigger: 'data-[state=active]:text-default',
      },
      variants: {
        size: {
          lg: { trigger: 'px-6' },
          md: { trigger: 'px-5' },
          sm: { trigger: 'px-4' },
          xl: { trigger: 'px-6' },
          xs: { trigger: 'px-3' },
        },
        variant: { pill: { list: 'bg-surface rounded-lg' } },
      },
    },
    textarea: { slots: { root: 'w-full' } },
    user: {
      slots: {
        description: 'truncate',
        name: 'overflow-hidden text-nowrap text-ellipsis',
        root: 'min-w-0',
        wrapper: 'min-w-0 text-start',
      },
      variants: {
        to: {
          true: {
            avatar: `
              group-hover/user:scale-none
              group-has-focus-visible/user:scale-none
            `,
          },
        },
      },
    },
  },
});

export const ui = {
  avatar: `
    group-hover/user:scale-none
    group-has-focus-visible/user:scale-none
  `,
  td: `
    bg-default
    after:bg-border after:absolute after:inset-y-0 after:w-px
    data-[pinned=left]:after:inset-e-0
    data-[pinned=right]:after:inset-s-0
    [&[data-pinned=left]:has(+[data-pinned=left])]:after:hidden
    [[data-pinned=right]+&]:after:hidden
  `,
};
