<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { generateCpfs, inspectCpf } from '../tools/cpf';

const examples = ['529.982.247-25', '529.982.247-24', '111.111.111-11', '5299822472'];
const value = ref(examples[0]);

const outcome = computed(() => inspectCpf(value.value));

function useGenerated(): void {
    value.value = generateCpfs(1, true)[0];
}
</script>

<template>
    <div class="capi-tool">
        <label class="capi-field">
            <span>CPF</span>
            <input
                v-model="value"
                type="text"
                inputmode="numeric"
                spellcheck="false"
                autocomplete="off"
                placeholder="000.000.000-00"
                aria-describedby="cpf-validator-result"
            />
        </label>

        <div class="capi-row">
            <span class="capi-hint">Exemplos:</span>
            <button
                v-for="example in examples"
                :key="example"
                type="button"
                class="capi-chip"
                @click="value = example"
            >
                {{ example }}
            </button>
            <button type="button" class="capi-button" @click="useGenerated">Gerar um válido</button>
        </div>

        <div
            id="cpf-validator-result"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <p class="capi-verdict">
                {{ outcome.valid ? 'CPF válido' : 'CPF inválido' }}
                <span v-if="outcome.reasonText" class="capi-reason-text">
                    {{ outcome.reasonText }}</span
                >
            </p>
            <dl>
                <dt>valid</dt>
                <dd>
                    <code>{{ outcome.valid }}</code>
                </dd>
                <dt>reason</dt>
                <dd>
                    <code>{{ outcome.reason ?? 'null' }}</code>
                </dd>
                <dt>normalized</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.normalized) }}</code>
                </dd>
                <dt>format()</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.formatted) }}</code>
                    <CopyButton
                        v-if="outcome.valid"
                        :text="outcome.formatted"
                        compact
                        label="Copiar o valor formatado"
                    />
                </dd>
                <dt>meta</dt>
                <dd>
                    <code>{{ outcome.meta ? JSON.stringify(outcome.meta) : 'null' }}</code>
                </dd>
                <template v-if="outcome.region">
                    <dt>região fiscal</dt>
                    <dd>{{ outcome.regionStates.join(', ') }}</dd>
                </template>
            </dl>
        </div>
    </div>
</template>
