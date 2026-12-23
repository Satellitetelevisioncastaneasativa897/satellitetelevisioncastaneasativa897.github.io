<script setup lang="ts">
import { ref } from 'vue';
import { generateCpfs } from '../tools/cpf';

const formatted = ref(true);
const count = ref(1);
const items = ref<string[]>([]);
const copied = ref<string | null>(null);

function run(): void {
    items.value = generateCpfs(count.value, formatted.value);
    copied.value = null;
}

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
    <div class="capi-tool">
        <div class="capi-row">
            <label class="capi-check">
                <input v-model="formatted" type="checkbox" />
                <span>Formatado (000.000.000-00)</span>
            </label>
            <label class="capi-inline">
                <span>Quantidade</span>
                <input v-model.number="count" type="number" min="1" max="100" />
            </label>
            <button type="button" class="capi-button is-brand" @click="run">Gerar CPF</button>
        </div>

        <div v-if="items.length" class="capi-list" aria-live="polite">
            <div v-for="(item, i) in items" :key="`${i}-${item}`" class="capi-list-item">
                <code>{{ item }}</code>
                <button type="button" class="capi-copy" @click="copy(item, `i${i}`)">
                    {{ copied === `i${i}` ? 'Copiado!' : 'Copiar' }}
                </button>
            </div>
            <button
                v-if="items.length > 1"
                type="button"
                class="capi-button"
                @click="copy(items.join('\n'), 'all')"
            >
                {{ copied === 'all' ? 'Copiados!' : `Copiar todos (${items.length})` }}
            </button>
        </div>
        <p v-else class="capi-hint">Clique em "Gerar CPF" para criar números válidos.</p>
    </div>
</template>
