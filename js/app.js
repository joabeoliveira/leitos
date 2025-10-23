class HospitalDashboard {
    constructor() {
        this.dataLoader = new DataLoader();
        this.chartManager = new ChartManager();
        this.data = null;
        this.filters = {
            building: 'all',
            status: 'Ocupado',
            dateRange: 'all'
        };
        
        this.init();
    }

    async init() {
        try {
            // Mostra loading
            this.showLoading();
            
            // Carrega dados
            this.data = await this.dataLoader.loadData();
            
            // Inicializa gráficos
            this.chartManager.initCharts();
            
            // Configura eventos
            this.setupEventListeners();
            
            // Renderiza dashboard inicial
            this.renderDashboard();
            
            // Esconde loading
            this.hideLoading();
            
            console.log('Dashboard inicializado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao inicializar dashboard:', error);
            this.showError('Erro ao carregar dados: ' + error.message);
        }
    }

    setupEventListeners() {
    document.getElementById('building-select').addEventListener('change', (e) => {
        this.filters.building = e.target.value;
        this.renderDashboard();
    });

    document.getElementById('period-select').addEventListener('change', (e) => {
        this.filters.period = e.target.value;
        this.renderDashboard();
    });

    document.getElementById('date-range').addEventListener('change', (e) => {
        this.filters.dateRange = e.target.value;
        this.renderDashboard();
    });

    document.getElementById('clinic-select').addEventListener('change', (e) => {
        this.filters.clinic = e.target.value;
        this.renderDashboard();
    });

    document.getElementById('reset-filters').addEventListener('click', () => {
        this.resetFilters();
    });
}

    renderDashboard() {
        if (!this.data) return;

        // Aplica filtros
        let filteredData = this.data.timeline;
        filteredData = this.dataLoader.filterDataByDateRange(filteredData, this.filters.dateRange);
        filteredData = this.dataLoader.filterDataByBuilding(filteredData, this.filters.building);

        // Atualiza KPIs
        this.updateKPIs(filteredData);
        
        // Atualiza gráficos
        this.chartManager.updateAllCharts(filteredData, this.filters);
        
        // Atualiza header
        this.updateHeader();
    }

    updateKPIs(data) {
        const kpis = this.calculateKPIs(data);
        
        document.getElementById('kpi-avg-occupancy').textContent = kpis.avgOccupancy;
        document.getElementById('kpi-total-beds').textContent = kpis.totalBeds;
        document.getElementById('kpi-peak-occupancy').textContent = kpis.peakOccupancy;
        document.getElementById('kpi-avg-free').textContent = kpis.avgFree;
    }

    calculateKPIs(data, building = 'prédio 1') {
    if (!data || data.length === 0) {
        return {
            txGeral: '0%',
            txGeralAjustada: '0%',
            txOperacional: '0%',
            txOperacionalAjustada: '0%',
            leitosImpedidos: '0%'
        };
    }

    const buildingData = data.map(entry => entry.buildings[building]).filter(Boolean);
    
    if (buildingData.length === 0) {
        return {
            txGeral: '0%',
            txGeralAjustada: '0%',
            txOperacional: '0%',
            txOperacionalAjustada: '0%',
            leitosImpedidos: '0%'
        };
    }

    // Calcula médias das taxas
    const calculateRate = (field) => {
        const values = buildingData.map(d => d[field] || 0).filter(v => !isNaN(v));
        return values.length > 0 ? 
            (values.reduce((sum, val) => sum + val, 0) / values.length * 100) : 0;
    };

    return {
        txGeral: `${Math.round(calculateRate('Tx de ocupação geral'))}%`,
        txGeralAjustada: `${Math.round(calculateRate('Tx de ocupação geral ajustada'))}%`,
        txOperacional: `${Math.round(calculateRate('Tx de ocupação operacional'))}%`,
        txOperacionalAjustada: `${Math.round(calculateRate('Tx de ocupação operacional ajustada'))}%`,
        leitosImpedidos: `${Math.round(calculateRate('Porcentagem de Leitos Impedidos'))}%`
    };
}

updateKPIs(data) {
    const building = this.filters.building === 'all' ? 'prédio 1' : this.filters.building;
    const kpis = this.calculateKPIs(data, building);
    
    document.getElementById('kpi-geral').textContent = kpis.txGeral;
    document.getElementById('kpi-geral-ajustada').textContent = kpis.txGeralAjustada;
    document.getElementById('kpi-operacional').textContent = kpis.txOperacional;
    document.getElementById('kpi-operacional-ajustada').textContent = kpis.txOperacionalAjustada;
    document.getElementById('kpi-impedidos').textContent = kpis.leitosImpedidos;
}

    showLoading() {
        document.getElementById('loading').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading').classList.add('hidden');
    }

    showError(message) {
        this.hideLoading();
        alert(message);
    }
}

// Inicializa o dashboard quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new HospitalDashboard();
});