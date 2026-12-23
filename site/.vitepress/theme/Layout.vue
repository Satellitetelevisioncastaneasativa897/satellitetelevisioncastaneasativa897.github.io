<script setup lang="ts">
import DefaultTheme, { useSidebar } from 'vitepress/theme-without-fonts';
import CapiFooter from './components/CapiFooter.vue';

const { Layout } = DefaultTheme;
const { hasSidebar } = useSidebar();
</script>

<template>
    <Layout>
        <template #layout-bottom>
            <CapiFooter v-if="!hasSidebar" />
        </template>
    </Layout>
</template>
