<script setup lang="ts">
import CopyButton from './CopyButton.vue';

// The output of a generator: one line per item with its own copy button, and
// a button that copies them all when there is more than one.
const props = defineProps<{ items: string[]; hint: string }>();
</script>

<template>
    <div v-if="props.items.length" class="capi-list" aria-live="polite">
        <ol class="capi-list-items">
            <li v-for="(item, i) in props.items" :key="`${i}-${item}`" class="capi-list-item">
                <code>{{ item }}</code>
                <CopyButton :text="item" compact :label="`Copiar ${item}`" />
            </li>
        </ol>
        <CopyButton
            v-if="props.items.length > 1"
            :text="props.items.join('\n')"
            :label="`Copiar todos (${props.items.length})`"
            :done="`${props.items.length} copiados`"
        />
    </div>
    <p v-else class="capi-list-empty">{{ props.hint }}</p>
</template>
