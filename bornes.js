const CHARGING_TYPES = {
    slow: {
        powerMin: 3.7,
        powerMax: 7.4,
        powerAvg: 7.4,
        costMin: 500,
        costMax: 1500,
        costAvg: 1000,
        maintenancePerYear: 100,
        advenirRate: 0.50,
        advenirCap: 960
    },
    accelerated: {
        powerMin: 11,
        powerMax: 22,
        powerAvg: 22,
        costMin: 1200,
        costMax: 3500,
        costAvg: 2500,
        maintenancePerYear: 250,
        advenirRate: 0.50,
        advenirCap: 1860
    },
    fast: {
        powerMin: 50,
        powerMax: 150,
        powerAvg: 50,
        costMin: 20000,
        costMax: 50000,
        costAvg: 35000,
        maintenancePerYear: 1500,
        advenirRate: 0.30,
        advenirCap: 9000
    }
};

const INSTALLATION_MULTIPLIERS = {
    simple: 0.20,
    moderate: 0.45,
    complex: 0.80
};

const FUEL_COST_PER_KM = 0.12;

function formatCurrency(value) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
}

function formatNumber(value, decimals = 0) {
    return new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(value);
}

function calculate() {
    const nbVehicles = parseInt(document.getElementById('nb-vehicles').value);
    const avgDistance = parseFloat(document.getElementById('avg-distance').value);
    const avgConsumption = parseFloat(document.getElementById('avg-consumption').value);
    const batteryCapacity = parseFloat(document.getElementById('battery-capacity').value);

    const chargingType = document.querySelector('input[name="charging-type"]:checked').value;
    const usageHours = parseFloat(document.getElementById('usage-hours').value);
    const rotationFactor = parseFloat(document.getElementById('rotation-factor').value);
    const workingDays = parseInt(document.getElementById('working-days').value);
    const electricityPrice = parseFloat(document.getElementById('electricity-price').value);

    const advenirEligible = document.getElementById('advenir-eligible').checked;
    const installationComplexity = document.getElementById('installation-complexity').value;

    const config = CHARGING_TYPES[chargingType];

    // Énergie quotidienne nécessaire par véhicule (kWh)
    const energyPerVehiclePerDay = (avgDistance * avgConsumption) / 100;

    // Énergie quotidienne totale (kWh)
    const totalDailyEnergy = energyPerVehiclePerDay * nbVehicles;

    // Nombre de bornes nécessaires (basé sur rotation)
    const nbBornesRaw = nbVehicles / rotationFactor;
    const nbBornes = Math.ceil(nbBornesRaw);

    // Vérification capacité : chaque borne peut fournir X kWh/jour
    const energyPerBornePerDay = config.powerAvg * usageHours * 0.85; // 85% rendement
    const nbBornesFromEnergy = Math.ceil(totalDailyEnergy / energyPerBornePerDay);

    // Prendre le max des deux méthodes
    const nbBornesRecommended = Math.max(nbBornes, nbBornesFromEnergy);

    // Puissance totale nécessaire
    const totalPower = nbBornesRecommended * config.powerAvg;

    // Énergie annuelle
    const annualEnergy = totalDailyEnergy * workingDays;
    const annualEnergyMWh = annualEnergy / 1000;

    // Coûts
    const equipmentCost = nbBornesRecommended * config.costAvg;
    const installationCost = equipmentCost * INSTALLATION_MULTIPLIERS[installationComplexity];
    const totalGrossCost = equipmentCost + installationCost;

    // Subvention ADVENIR
    let subsidy = 0;
    if (advenirEligible) {
        const subsidyPerBorne = Math.min(
            config.costAvg * config.advenirRate,
            config.advenirCap
        );
        subsidy = subsidyPerBorne * nbBornesRecommended;
    }

    const totalNetCost = totalGrossCost - subsidy;

    // Coûts d'exploitation annuels
    const annualEnergyCost = annualEnergy * electricityPrice;
    const annualMaintenanceCost = nbBornesRecommended * config.maintenancePerYear;

    // Économies vs carburant
    const totalAnnualKm = nbVehicles * avgDistance * workingDays;
    const fuelCostEquivalent = totalAnnualKm * FUEL_COST_PER_KM;
    const annualSavings = fuelCostEquivalent - annualEnergyCost;

    // ROI
    const netAnnualBenefit = annualSavings - annualMaintenanceCost;
    let roiYears;
    if (netAnnualBenefit > 0) {
        roiYears = totalNetCost / netAnnualBenefit;
    } else {
        roiYears = -1;
    }

    // Affichage
    document.getElementById('res-nb-bornes').textContent = nbBornesRecommended;
    document.getElementById('res-energy-daily').textContent = formatNumber(totalDailyEnergy, 1);
    document.getElementById('res-power-needed').textContent = formatNumber(totalPower, 1);
    document.getElementById('res-energy-annual').textContent = formatNumber(annualEnergyMWh, 1);

    document.getElementById('res-cost-equipment').textContent = formatCurrency(equipmentCost);
    document.getElementById('res-cost-installation').textContent = formatCurrency(installationCost);
    document.getElementById('res-subsidy').textContent = advenirEligible ? '- ' + formatCurrency(subsidy) : 'Non éligible';
    document.getElementById('res-total-cost').textContent = formatCurrency(totalNetCost);

    document.getElementById('res-cost-energy').textContent = formatCurrency(annualEnergyCost);
    document.getElementById('res-cost-maintenance').textContent = formatCurrency(annualMaintenanceCost);
    document.getElementById('res-savings-fuel').textContent = formatCurrency(annualSavings);

    if (roiYears > 0) {
        const years = Math.floor(roiYears);
        const months = Math.round((roiYears - years) * 12);
        if (years === 0) {
            document.getElementById('res-roi').textContent = `${months} mois`;
        } else {
            document.getElementById('res-roi').textContent = `${years} an${years > 1 ? 's' : ''} ${months > 0 ? months + ' mois' : ''}`;
        }
    } else {
        document.getElementById('res-roi').textContent = 'Non rentable';
    }

    // Afficher les résultats
    const resultsEl = document.getElementById('results');
    resultsEl.classList.remove('hidden');
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.getElementById('calculator-form').addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
});
