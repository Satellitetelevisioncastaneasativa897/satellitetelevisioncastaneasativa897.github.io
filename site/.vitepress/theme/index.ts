import { defineAsyncComponent } from 'vue';
import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import './custom.css';

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        // Loaded on demand, so the libraries are only downloaded on the tools page.
        app.component(
            'CpfValidator',
            defineAsyncComponent(() => import('./components/CpfValidator.vue')),
        );
        app.component(
            'CpfGenerator',
            defineAsyncComponent(() => import('./components/CpfGenerator.vue')),
        );
        app.component(
            'CnpjValidator',
            defineAsyncComponent(() => import('./components/CnpjValidator.vue')),
        );
        app.component(
            'CnpjGenerator',
            defineAsyncComponent(() => import('./components/CnpjGenerator.vue')),
        );
        app.component(
            'PixValidator',
            defineAsyncComponent(() => import('./components/PixValidator.vue')),
        );
        app.component(
            'IeValidator',
            defineAsyncComponent(() => import('./components/IeValidator.vue')),
        );
        app.component(
            'IeGenerator',
            defineAsyncComponent(() => import('./components/IeGenerator.vue')),
        );
    },
} satisfies Theme;
