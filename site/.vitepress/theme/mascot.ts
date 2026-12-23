import { computed, type ComputedRef } from 'vue';
import { useData, withBase } from 'vitepress';

// The mascot is whatever the site logo is (themeConfig.logo, public/logo.svg),
// so a new mascot only needs a new logo.svg and favicons: every place that
// shows Capi reads it from here.
export function useMascot(): ComputedRef<{ src: string; alt: string }> {
    const { theme } = useData();
    return computed(() => {
        const logo = theme.value.logo as string | { src: string; alt?: string } | undefined;
        const src = typeof logo === 'string' ? logo : (logo?.src ?? '/logo.svg');
        const alt = typeof logo === 'object' && logo?.alt ? logo.alt : 'Mascote do Capibr';
        return { src: withBase(src), alt };
    });
}
