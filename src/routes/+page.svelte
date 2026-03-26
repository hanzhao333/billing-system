<script lang="ts">
  import { browser } from '$app/environment';
  import { onMount } from 'svelte';
  import { fetchFromApi } from '$lib/api/mockApi';
  import { filterData, summarize } from '$lib/utils/dataUtils';
  import type { BillingItem, Filter } from '$lib/types/billing';

  import * as echarts from 'echarts';

  let rawData: BillingItem[] = $state([]);
  let filter: Filter = $state({});
  let loading = $state(false);

  let filtered = $derived(filterData(rawData, filter));
  let summary = $derived(summarize(filtered));

  let pieRef: HTMLElement | undefined;
  let barRef: HTMLElement | undefined;
  let pieChart: echarts.ECharts | undefined;
  let barChart: echarts.ECharts | undefined;

  onMount(async () => {
    if (!browser || !pieRef || !barRef) return;

    pieChart = echarts.init(pieRef);
    barChart = echarts.init(barRef);

    await loadApi();

    const handleResize = () => {
      pieChart?.resize();
      barChart?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      pieChart?.dispose();
      barChart?.dispose();
      window.removeEventListener('resize', handleResize);
    };
  });

  $effect(() => {
    if (pieChart && barChart) {
      updateCharts();
    }
  });

  function updateCharts() {
    if (!pieChart || !barChart) return;

    const pieData = Object.entries(summary.byCategory).map(([name, value]) => ({ name, value }));
    const barData = summary.byDate.map(d => d.date);
    const barValues = summary.byDate.map(d => d.amount);

    pieChart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: pieData
      }]
    });

    barChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: barData
      },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: barValues
      }]
    });
  }

  async function loadApi() {
    loading = true;
    rawData = await fetchFromApi();
    loading = false;
  }

  function handleFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const lines = text.split('\n').filter(Boolean);
      const parsed: BillingItem[] = lines.slice(1).map(line => {
        const [id, date, category, amount] = line.split(',');
        return {
          id, date, category: category as any, amount: +amount, source: 'upload'
        };
      });
      rawData = [...rawData, ...parsed];
    };
    reader.readAsText(file);
  }
</script>

<div class="max-w-7xl mx-auto p-6 space-y-6">
  <h1 class="text-2xl font-bold">计费管理系统</h1>

  <div class="flex gap-4 flex-wrap">
    <button
      on:click={loadApi}
      class="px-4 py-2 bg-blue-600 text-white rounded"
      disabled={loading}
    >
      从API加载数据
    </button>
    <label class="px-4 py-2 bg-gray-600 text-white rounded cursor-pointer">
      上传CSV
      <input type="file" accept=".csv" class="hidden" on:change={handleFile} />
    </label>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded">
    <input type="date" bind:value={filter.startDate} class="border p-2 rounded" />
    <input type="date" bind:value={filter.endDate} class="border p-2 rounded" />
    <select bind:value={filter.category} class="border p-2 rounded">
      <option value="">全部分类</option>
      <option value="cloud">cloud</option>
      <option value="server">server</option>
      <option value="network">network</option>
    </select>
  </div>

  <div class="p-4 border rounded bg-gray-50">
    <p class="text-lg font-semibold">总金额：￥{summary.total.toFixed(2)}</p >
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div bind:this={pieRef} style="width:100%;height:350px;"></div>
    <div bind:this={barRef} style="width:100%;height:350px;"></div>
  </div>

  <div class="overflow-x-auto border rounded">
    <table class="w-full border">
      <thead>
        <tr class="bg-gray-100">
          <th class="border p-2 text-left">日期</th>
          <th class="border p-2 text-left">分类</th>
          <th class="border p-2 text-left">金额</th>
          <th class="border p-2 text-left">来源</th>
        </tr>
      </thead>
      <tbody>
        {#each filtered as item}
          <tr>
            <td class="border p-2">{item.date}</td>
            <td class="border p-2">{item.category}</td>
            <td class="border p-2">{item.amount}</td>
            <td class="border p-2">{item.source}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>