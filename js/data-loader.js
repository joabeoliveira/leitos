class DataLoader {
    constructor() {
        this.data = null;
        this.processedData = null;
    }

    async loadData() {
        try {
            console.log('Carregando dados...');
            
            // Carrega o arquivo JSON local
            const response = await fetch('data/dados-ocupacao.json');
            
            if (!response.ok) {
                throw new Error(`Erro ao carregar dados: ${response.status}`);
            }
            
            const rawData = await response.json();
            console.log('Dados brutos carregados:', rawData.length, 'registros');
            
            // Processa os dados
            this.processedData = this.processRawData(rawData);
            console.log('Dados processados:', this.processedData);
            
            return this.processedData;
            
        } catch (error) {
            console.error('Erro no carregamento:', error);
            throw error;
        }
    }

    processRawData(rawData) {
        const processed = {
            timeline: [],
            buildings: {
                'prédio 1': [],
                'prédio 2': []
            },
            summary: {
                'prédio 1': {},
                'prédio 2': {}
            }
        };

        // Agrupa dados por data e prédio
        rawData.forEach(row => {
            if (!row.prédio || !row['Resumo dos Status']) return;

            const building = row.prédio;
            const status = row['Resumo dos Status'];
            
            // Processa cada dia
            Object.keys(row).forEach(key => {
                if (this.isDateKey(key)) {
                    const date = this.parseDateKey(key);
                    const value = row[key];
                    
                    if (value === "" || value === null) return;
                    
                    // Encontra ou cria entrada para esta data
                    let timelineEntry = processed.timeline.find(entry => 
                        entry.date.getTime() === date.getTime()
                    );
                    
                    if (!timelineEntry) {
                        timelineEntry = {
                            date: date,
                            dateString: key,
                            buildings: {
                                'prédio 1': {},
                                'prédio 2': {}
                            }
                        };
                        processed.timeline.push(timelineEntry);
                    }
                    
                    // Adiciona valor para este status e prédio
                    if (timelineEntry.buildings[building]) {
                        timelineEntry.buildings[building][status] = typeof value === 'string' ? 
                            parseFloat(value) || 0 : value;
                    }
                }
            });
        });

        // Ordena por data
        processed.timeline.sort((a, b) => a.date - b.date);
        
        // Calcula totais por prédio
        this.calculateBuildingSummaries(processed);
        
        return processed;
    }

    isDateKey(key) {
        return key.includes('jan') || key.includes('fev') || key.includes('mar') || 
               key.includes('abr') || key.includes('mai') || key.includes('jun') || 
               key.includes('jul') || key.includes('ago') || key.includes('set') || 
               key.includes('out') || key.includes('nov') || key.includes('dez');
    }

    parseDateKey(dateKey) {
        // Converte "1-jan." para Date object
        const [day, monthAbbr] = dateKey.split('-');
        const monthMap = {
            'jan': 0, 'fev': 1, 'mar': 2, 'abr': 3, 'mai': 4, 'jun': 5,
            'jul': 6, 'ago': 7, 'set': 8, 'out': 9, 'nov': 10, 'dez': 11
        };
        
        const month = monthMap[monthAbbr.replace('.', '')];
        // Assume 2024 como ano base
        return new Date(2024, month, parseInt(day));
    }

    calculateBuildingSummaries(processedData) {
        ['prédio 1', 'prédio 2'].forEach(building => {
            const buildingData = processedData.timeline
                .map(entry => entry.buildings[building])
                .filter(data => data && data.Ocupado !== undefined);
            
            if (buildingData.length > 0) {
                processedData.summary[building] = {
                    avgOccupancy: this.calculateAverage(buildingData, 'Ocupado'),
                    maxOccupancy: Math.max(...buildingData.map(d => d.Ocupado || 0)),
                    totalCapacity: buildingData[0]['Total'] || 0,
                    avgFree: this.calculateAverage(buildingData, 'Livre')
                };
            }
        });
    }

    calculateAverage(data, field) {
        const values = data.map(d => d[field] || 0).filter(v => !isNaN(v));
        if (values.length === 0) return 0;
        return values.reduce((sum, val) => sum + val, 0) / values.length;
    }

    filterDataByDateRange(data, range) {
        const now = new Date();
        let startDate;

        switch (range) {
            case 'last-30':
                startDate = new Date(now);
                startDate.setDate(now.getDate() - 30);
                break;
            case 'last-90':
                startDate = new Date(now);
                startDate.setDate(now.getDate() - 90);
                break;
            case 'year':
                startDate = new Date(2024, 0, 1); // 1º de Janeiro de 2024
                break;
            default:
                return data; // 'all'
        }

        return data.filter(entry => entry.date >= startDate);
    }

    filterDataByBuilding(data, building) {
        if (building === 'all') return data;
        
        return data.map(entry => ({
            ...entry,
            buildings: {
                [building]: entry.buildings[building]
            }
        }));
    }

    processRawData(rawData) {
    const processed = {
        timeline: [],
        buildings: {
            'prédio 1': [],
            'prédio 2': []
        },
        clinics: new Set(),
        summary: {
            'prédio 1': {},
            'prédio 2': {}
        }
    };

    // Coleta clínicas únicas
    rawData.forEach(row => {
        if (row.clinica && row.clinica !== 'todas') {
            processed.clinics.add(row.clinica);
        }
    });

    // Agrupa dados por data, prédio e status
    const dataByDate = {};

    rawData.forEach(row => {
        if (!row.prédio || !row['Resumo dos Status']) return;

        const building = row.prédio;
        const status = row['Resumo dos Status'];
        const clinica = row.clinica || 'todas';

        // Processa cada dia
        Object.keys(row).forEach(key => {
            if (this.isDateKey(key)) {
                const date = this.parseDateKey(key);
                const value = row[key];
                
                if (value === "" || value === null) return;
                
                const dateKey = date.toISOString().split('T')[0];
                
                if (!dataByDate[dateKey]) {
                    dataByDate[dateKey] = {
                        date: date,
                        dateString: key,
                        buildings: {
                            'prédio 1': {},
                            'prédio 2': {}
                        }
                    };
                }
                
                // Adiciona valor para este status e prédio
                if (dataByDate[dateKey].buildings[building]) {
                    dataByDate[dateKey].buildings[building][status] = typeof value === 'string' ? 
                        parseFloat(value) || 0 : value;
                    
                    // Adiciona taxas específicas
                    if (status.includes('Tx de ocupação')) {
                        dataByDate[dateKey].buildings[building][status] = value;
                    }
                }
            }
        });
    });

    // Converte para array e ordena
    processed.timeline = Object.values(dataByDate).sort((a, b) => a.date - b.date);
    
    // Calcula resumos
    this.calculateBuildingSummaries(processed);
    
    return processed;
}

calculateBuildingSummaries(processedData) {
    ['prédio 1', 'prédio 2'].forEach(building => {
        const buildingData = processedData.timeline
            .map(entry => entry.buildings[building])
            .filter(data => data && data.Ocupado !== undefined);
        
        if (buildingData.length > 0) {
            processedData.summary[building] = {
                // Taxas médias
                txGeral: this.calculateAverage(buildingData, 'Tx de ocupação geral') * 100,
                txGeralAjustada: this.calculateAverage(buildingData, 'Tx de ocupação geral ajustada') * 100,
                txOperacional: this.calculateAverage(buildingData, 'Tx de ocupação operacional') * 100,
                txOperacionalAjustada: this.calculateAverage(buildingData, 'Tx de ocupação operacional ajustada') * 100,
                leitosImpedidos: this.calculateAverage(buildingData, 'Porcentagem de Leitos Impedidos') * 100,
                
                // Valores absolutos
                ocupado: this.calculateAverage(buildingData, 'Ocupado'),
                livre: this.calculateAverage(buildingData, 'Livre'),
                capacidade: buildingData[0]['Total'] || 0
            };
        }
    });
}

}