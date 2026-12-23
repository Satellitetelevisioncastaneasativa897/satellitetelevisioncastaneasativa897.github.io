<script setup lang="ts">
import { ref } from 'vue';

// The output of a generator: one line per item with its own copy button, and
// a button that copies them all when there is more than one.
const props = defineProps<{ items: string[]; hint: string }>();

const copied = ref<string | null>(null);

async function copy(text: string, key: string): Promise<void> {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // Fallback for browsers without the async clipboard API.
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'absolute';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
    }
    copied.value = key;
    setTimeout(() => {
        if (copied.value === key) copied.value = null;
    }, 1500);
}
</script>

<template>
    <div v-if="props.items.length" class="capi-list" aria-live="polite">
        <div v-for="(item, i) in props.items" :key="`${i}-${item}`" class="capi-list-item">
            <code>{{ item }}</code>
            <button type="button" class="capi-copy" @click="copy(item, `i${i}`)">
                {{ copied === `i${i}` ? 'Copiado!' : 'Copiar' }}
            </button>
        </div>
        <button
            v-if="props.items.length > 1"
            type="button"
            class="capi-button"
            @click="copy(props.items.join('\n'), 'all')"
        >
            {{ copied === 'all' ? 'Copiados!' : `Copiar todos (${props.items.length})` }}
        </button>
    </div>
    <p v-else class="capi-hint">{{ props.hint }}</p>
</template>
