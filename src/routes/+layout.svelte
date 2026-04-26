<script lang="ts">
  import { onMount } from 'svelte';

  import { themeStore } from '$lib/theme/themeStore';

  import '../app.css';

  onMount(() => {
    themeStore.initialize();
  });
</script>

<slot />
