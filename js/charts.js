class ChartManager {
    constructor() {
        this.charts = {};
        this.colors = {
            'prédio 1': '#2563eb',
            'prédio 2': '#10b981',
            'Tx de ocupação geral': '#ef4444',
            'Tx de ocupação geral ajustada': '#8b5cf6',
            'Tx de ocupação operacional': '#f59e0b',
            'Tx de ocupação operacional ajustada': '#06b6d4',
            'Porcentagem de Leitos Impedidos': '#64748b',
            'Ocupado': '#ef4444',
            'Livre': '#10b981',
            'Reservado': '#f59e0b',
            'Impedido': '#64748b',
            'Cedido': '#8b5cf6'
        };
    }

    initCharts() {
        this.initTimelineChart();
        this.initComparisonChart();
        this.initStatusChart();
        this.initTaxasChart();
    }

    initTimelineChart() {
        const ctx = document.getElementById('timeline-chart').getContext('2d');
        
        this.charts.timeline = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Evolução das Taxas de Ocupação'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    },
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Data'
                        },
                        ticks: {
                            maxTicksLimit: 10
                        }
                    },
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Taxa de Ocupação (%)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                }
            }
        });
    }

    initComparisonChart() {
        const ctx = document.getElementById('comparison-chart').getContext('2d');
        
        this.charts.comparison = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Comparativo entre Prédios - Taxas Médias'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Taxa de Ocupação (%)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    initStatusChart() {
        const ctx = document.getElementById('status-chart').getContext('2d');
        
        this.charts.status = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Distribuição Atual dos Leitos'
                    },
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label;
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} leitos (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    initTaxasChart() {
        // Este gráfico mostra todas as taxas juntas para comparação
        const existingCanvas = document.getElementById('taxas-chart');
        if (!existingCanvas) {
            const chartsSection = document.querySelector('.charts-section');
            const taxasChartContainer = document.createElement('div');
            taxasChartContainer.className = 'chart-container full-width';
            taxasChartContainer.innerHTML = `
                <h3>Comparativo de Todas as Taxas</h3>
                <div class="chart-wrapper">
                    <canvas id="taxas-chart"></canvas>
                </div>
            `;
            chartsSection.appendChild(taxasChartContainer);
        }

        const ctx = document.getElementById('taxas-chart').getContext('2d');
        
        this.charts.taxas = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Comparativo de Todas as Taxas de Ocupação'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Taxa (%)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    updateTimelineChart(data, filters) {
        const building = filters.building === 'all' ? 'prédio 1' : filters.building;
        
        // Define quais taxas mostrar
        const taxasParaMostrar = [
            'Tx de ocupação geral',
            'Tx de ocupação geral ajustada', 
            'Tx de ocupação operacional',
            'Tx de ocupação operacional ajustada'
        ];
        
        const labels = data.map(entry => 
            `${entry.date.getDate()}/${entry.date.getMonth() + 1}`
        );
        
        const datasets = taxasParaMostrar.map(taxa => {
            const values = data.map(entry => {
                const rate = entry.buildings[building]?.[taxa] || 0;
                return (rate * 100); // Converte para porcentagem
            });

            return {
                label: this.getTaxaLabel(taxa),
                data: values,
                borderColor: this.colors[taxa],
                backgroundColor: this.colors[taxa] + '20',
                tension: 0.1,
                fill: false
            };
        });

        this.charts.timeline.data.labels = labels;
        this.charts.timeline.data.datasets = datasets;
        this.charts.timeline.update();
    }

    updateComparisonChart(data) {
        const taxas = [
            'Tx de ocupação geral',
            'Tx de ocupação geral ajustada',
            'Tx de ocupação operacional', 
            'Tx de ocupação operacional ajustada',
            'Porcentagem de Leitos Impedidos'
        ];
        
        const datasets = [];

        ['prédio 1', 'prédio 2'].forEach(building => {
            const averages = taxas.map(taxa => {
                const values = data
                    .map(entry => {
                        const rate = entry.buildings[building]?.[taxa] || 0;
                        return rate * 100; // Converte para porcentagem
                    })
                    .filter(val => !isNaN(val));
                
                return values.length > 0 ? 
                    values.reduce((sum, val) => sum + val, 0) / values.length : 0;
            });

            datasets.push({
                label: building,
                data: averages,
                backgroundColor: this.colors[building],
                borderColor: this.colors[building],
                borderWidth: 1
            });
        });

        this.charts.comparison.data.labels = taxas.map(taxa => this.getTaxaLabel(taxa));
        this.charts.comparison.data.datasets = datasets;
        this.charts.comparison.update();
    }

    updateStatusChart(data) {
        // Usa os dados mais recentes
        const latestData = data[data.length - 1];
        if (!latestData) return;

        const building = 'prédio 1'; // Poderia ser selecionável
        const statusData = latestData.buildings[building];
        
        if (!statusData) return;

        const statuses = ['Ocupado', 'Livre', 'Reservado', 'Impedido', 'Cedido'];
        const values = statuses.map(status => statusData[status] || 0);
        const colors = statuses.map(status => this.colors[status]);

        // Filtra apenas status com valores > 0
        const filteredData = statuses.map((status, index) => ({
            status,
            value: values[index],
            color: colors[index]
        })).filter(item => item.value > 0);

        this.charts.status.data.labels = filteredData.map(item => item.status);
        this.charts.status.data.datasets = [{
            data: filteredData.map(item => item.value),
            backgroundColor: filteredData.map(item => item.color),
            borderWidth: 2,
            borderColor: '#ffffff'
        }];
        
        this.charts.status.update();
    }

    updateTaxasChart(data, filters) {
        const building = filters.building === 'all' ? 'prédio 1' : filters.building;
        
        const taxas = [
            'Tx de ocupação geral',
            'Tx de ocupação geral ajustada',
            'Tx de ocupação operacional',
            'Tx de ocupação operacional ajustada',
            'Porcentagem de Leitos Impedidos'
        ];

        // Calcula médias para cada taxa
        const averages = taxas.map(taxa => {
            const values = data
                .map(entry => {
                    const rate = entry.buildings[building]?.[taxa] || 0;
                    return rate * 100;
                })
                .filter(val => !isNaN(val));
            
            return values.length > 0 ? 
                values.reduce((sum, val) => sum + val, 0) / values.length : 0;
        });

        this.charts.taxas.data.labels = taxas.map(taxa => this.getTaxaLabel(taxa));
        this.charts.taxas.data.datasets = [{
            label: `Média - ${building}`,
            data: averages,
            backgroundColor: taxas.map(taxa => this.colors[taxa]),
            borderColor: taxas.map(taxa => this.colors[taxa]),
            borderWidth: 1
        }];
        
        this.charts.taxas.update();
    }

    updateAllCharts(data, filters) {
        this.updateTimelineChart(data, filters);
        this.updateComparisonChart(data);
        this.updateStatusChart(data);
        this.updateTaxasChart(data, filters);
    }

    getTaxaLabel(taxa) {
        const labels = {
            'Tx de ocupação geral': 'Ocupação Geral',
            'Tx de ocupação geral ajustada': 'Ocupação Geral Ajustada',
            'Tx de ocupação operacional': 'Ocupação Operacional',
            'Tx de ocupação operacional ajustada': 'Ocupação Operacional Ajustada',
            'Porcentagem de Leitos Impedidos': 'Leitos Impedidos'
        };
        return labels[taxa] || taxa;
    }

    // Método para atualizar gráfico específico baseado no período selecionado
    updateChartByPeriod(data, filters) {
        const period = filters.period;
        const building = filters.building === 'all' ? 'prédio 1' : filters.building;

        let aggregatedData = [];
        
        if (period === 'month') {
            // Agrupa por mês
            aggregatedData = this.aggregateByMonth(data, building);
        } else if (period === 'quarter') {
            // Agrupa por trimestre
            aggregatedData = this.aggregateByQuarter(data, building);
        } else if (period === 'year') {
            // Agrupa por ano
            aggregatedData = this.aggregateByYear(data, building);
        } else {
            // Diário - usa dados originais
            aggregatedData = data.map(entry => ({
                label: `${entry.date.getDate()}/${entry.date.getMonth() + 1}`,
                value: entry.buildings[building]?.['Tx de ocupação geral'] || 0
            }));
        }

        // Atualiza gráfico com dados agregados
        this.updateAggregatedChart(aggregatedData, building, period);
    }

    aggregateByMonth(data, building) {
        const monthlyData = {};
        
        data.forEach(entry => {
            const monthKey = `${entry.date.getMonth() + 1}/${entry.date.getFullYear()}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = {
                    values: [],
                    label: this.getMonthName(entry.date.getMonth()) + ' ' + entry.date.getFullYear()
                };
            }
            
            const taxa = entry.buildings[building]?.['Tx de ocupação geral'] || 0;
            if (taxa > 0) {
                monthlyData[monthKey].values.push(taxa * 100);
            }
        });

        return Object.keys(monthlyData).map(key => ({
            label: monthlyData[key].label,
            value: monthlyData[key].values.reduce((sum, val) => sum + val, 0) / monthlyData[key].values.length
        }));
    }

    aggregateByQuarter(data, building) {
        const quarterData = {};
        
        data.forEach(entry => {
            const quarter = Math.floor(entry.date.getMonth() / 3) + 1;
            const quarterKey = `T${quarter}/${entry.date.getFullYear()}`;
            
            if (!quarterData[quarterKey]) {
                quarterData[quarterKey] = {
                    values: [],
                    label: `${quarter}º Trim ${entry.date.getFullYear()}`
                };
            }
            
            const taxa = entry.buildings[building]?.['Tx de ocupação geral'] || 0;
            if (taxa > 0) {
                quarterData[quarterKey].values.push(taxa * 100);
            }
        });

        return Object.keys(quarterData).map(key => ({
            label: quarterData[key].label,
            value: quarterData[key].values.reduce((sum, val) => sum + val, 0) / quarterData[key].values.length
        }));
    }

    aggregateByYear(data, building) {
        const yearData = {};
        
        data.forEach(entry => {
            const year = entry.date.getFullYear();
            if (!yearData[year]) {
                yearData[year] = {
                    values: [],
                    label: year.toString()
                };
            }
            
            const taxa = entry.buildings[building]?.['Tx de ocupação geral'] || 0;
            if (taxa > 0) {
                yearData[year].values.push(taxa * 100);
            }
        });

        return Object.keys(yearData).map(key => ({
            label: yearData[key].label,
            value: yearData[key].values.reduce((sum, val) => sum + val, 0) / yearData[key].values.length
        }));
    }

    getMonthName(monthIndex) {
        const months = [
            'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
            'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
        ];
        return months[monthIndex];
    }

    updateAggregatedChart(aggregatedData, building, period) {
        const labels = aggregatedData.map(item => item.label);
        const values = aggregatedData.map(item => item.value);

        this.charts.timeline.data.labels = labels;
        this.charts.timeline.data.datasets = [{
            label: `Ocupação Geral - ${building} (${period})`,
            data: values,
            borderColor: this.colors[building],
            backgroundColor: this.colors[building] + '20',
            tension: 0.1,
            fill: true
        }];
        
        this.charts.timeline.update();
    }
}