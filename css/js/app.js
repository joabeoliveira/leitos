import DataLoader from './modules/data-loader.js';
import FilterManager from './modules/filters.js';
import ChartManager from './modules/charts.js';
import KPICalculator from './modules/kpi-calculator.js';

class HospitalDashboard {
    constructor() {
        this.data = null;
        this.filteredData = null;
        
        this.init();
    }

    async init() {
        // Carregar dados
        this.dataLoader = new DataLoader();
        this.data = await this.dataLoader.loadData();
        
        // Inicializar módulos
        this.filterManager = new FilterManager(this.data);
        this.chartManager = new ChartManager();
        this.kpiCalculator = new KPICalculator();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Renderizar visualização inicial
        this.renderDashboard();
    }

    setupEventListeners() {
        document.getElementById('building-select').addEventListener('change', () => this.renderDashboard());
        document.getElementById('metric-select').addEventListener('change', () => this.renderDashboard());
        document.getElementById('date-range').addEventListener('change', () => this.renderDashboard());
        document.getElementById('reset-filters').addEventListener('click', () => this.resetFilters());
    }

    renderDashboard() {
        const filters = this.filterManager.getCurrentFilters();
        this.filteredData = this.filterManager.applyFilters(this.data, filters);
        
        this.updateKPIs(this.filteredData);
        this.updateCharts(this.filteredData, filters);
        this.updateTable(this.filteredData);
    }

    updateKPIs(data) {
        const kpis = this.kpiCalculator.calculateKPIs(data);
        
        document.getElementById('kpi-avg-occupancy').textContent = kpis.avgOccupancy;
        document.getElementById('kpi-current-occupancy').textContent = kpis.currentOccupancy;
        document.getElementById('kpi-peak-occupancy').textContent = kpis.peakOccupancy;
        document.getElementById('kpi-operational').textContent = kpis.operationalRate;
    }

    updateCharts(data, filters) {
        this.chartManager.renderTimelineChart(data, filters);
        this.chartManager.renderComparisonChart(data);
        this.chartManager.renderStatusChart(data);
    }

    updateTable(data) {
        // Implementar atualização da tabela
    }

    resetFilters() {
        this.filterManager.resetFilters();
        this.renderDashboard();
    }
}

// Inicializar dashboard quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new HospitalDashboard();
});