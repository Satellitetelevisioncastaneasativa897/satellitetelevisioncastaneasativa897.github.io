<script setup lang="ts">
import { computed } from 'vue';
import { requirements } from '../data/catalog';
import InstallTabs from './InstallTabs.vue';

// The card under the title of a library page (the status badges stay in the
// title): package names with their registries, requirements, source and the
// install command.
const props = defineProps<{ name: string }>();

const npm = computed(() => `https://www.npmjs.com/package/@capibr/${props.name}`);
const packagist = computed(() => `https://packagist.org/packages/capibr/${props.name}`);
const source = computed(() => `https://github.com/capibr/br/tree/main/packages/js/${props.name}`);
</script>

<template>
    <div class="capi-libhead">
        <div class="capi-libhead-badges">
            <a class="capi-pkg no-icon" :href="npm" target="_blank" rel="noopener">
                <span class="capi-pkg-reg">npm</span>
                <span class="capi-pkg-name">@capibr/{{ props.name }}</span>
            </a>
            <a class="capi-pkg no-icon" :href="packagist" target="_blank" rel="noopener">
                <span class="capi-pkg-reg">Packagist</span>
                <span class="capi-pkg-name">capibr/{{ props.name }}</span>
            </a>
            <span class="capi-pkg is-plain">
                <span class="capi-pkg-reg">TS</span>
                <span class="capi-pkg-name">{{ requirements.node }}</span>
            </span>
            <span class="capi-pkg is-plain">
                <span class="capi-pkg-reg">PHP</span>
                <span class="capi-pkg-name">{{ requirements.php.replace('PHP ', '') }}</span>
            </span>
            <a class="capi-pkg no-icon" :href="source" target="_blank" rel="noopener">
                <span class="capi-pkg-reg">Código</span>
                <span class="capi-pkg-name">capibr/br</span>
            </a>
        </div>
        <InstallTabs :pkg="props.name" />
    </div>
</template>
