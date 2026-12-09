<!-- eslint-disable     vue/multi-word-component-names -->
<script setup lang="ts">
  //  sdf

  /**
   * Sd
   *
   * @param a
   */
  const a = (a) => a + 1;

  const ui = {
    avatar: `
      group-hover/user:scale-none

      group-has-focus-visible/user:scale-none
    `,
    td: `
      bg-default

      after:bg-border
      after:absolute
      after:inset-y-0
      after:w-px

      data-[pinned=left]:after:inset-e-0

      data-[pinned=right]:after:inset-s-0

      [&[data-pinned=left]:has(+[data-pinned=left])]:after:hidden

      [[data-pinned=right]+&]:after:hidden
    `,
  };
</script>

<template>
  <div
    :class="`
      top-0
      right-0
      mt-1
      mr-2
      rounded-tr-lg
      border-t
      pt-2
      pl-4
      text-left
    `"
  ></div>

  <div
    :class="`
      article-access
      xxx
      top-[-5px]!
      left-[-5px]!
      aspect-video
      bg-(--primary)

      lg:hover:text-red-500
    `"
    :ui="{
      ololo: `
        xxxx
        top-[-5px]
        mt-[16px]
        aspect-video
        text-black
        underline

        before:block
        before:w-2

        hover:font-bold
        hover:text-black/70

        focus:font-bold
        focus:text-black/70
      `,
    }"
  >
    <div
      :class="`
        xxxx
        top-[-5px]
        aspect-video
        text-black
        underline

        not-autofill:not-open:

        before:block
        before:w-2

        hover:font-bold
        hover:text-black/70

        focus:font-bold
        focus:text-black/70
      `"
      :ui="`
        sssaspect-video
        yyyy
        xxxx
        top-[-5px]
        aspect-video
        text-black
        underline

        before:block
        before:w-2

        hover:font-bold
        hover:text-black/70

        focus:font-bold
        focus:text-black/70
      `"
    >
      <div class="foo"></div>

      <div></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .vue {
    @apply xxxx top-[-5px] aspect-video text-black underline before:block before:w-2 hover:font-bold hover:text-black/70 focus:font-bold focus:text-black/70;

    inset-inline-start: 10px;
    position: relative;

    &:hover,
    &:focus {
      color: red;
    }

    &.asd {
      color: red;
    }

    &__dsf {
    }
  }
</style>
