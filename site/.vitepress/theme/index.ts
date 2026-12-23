import { defineAsyncComponent } from 'vue';
import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import './custom.css';

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        // Loaded on demand, so the library is only downloaded on the tools page.
        app.component(
            'CpfValidator',
            defineAsyncComponent(() => import('./components/CpfValidator.vue')),
        );
        app.component(
            'CpfGenerator',
            defineAsyncComponent(() => import('./components/CpfGenerator.vue')),
        );
    },
} satisfies Theme;
