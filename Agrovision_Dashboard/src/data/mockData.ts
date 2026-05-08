export const SITES = [
  { id: 'fresno_site_1', name: 'Fresno Orchard', totalPixels: 1679, stressedPct: 27.2, healthyPct: 72.8, area: '120 Acres', bounds: [[36.42, -119.82], [36.46, -119.78]] },
  { id: 'kern_site_1', name: 'Kern Orchard', totalPixels: 4784, stressedPct: 29.0, healthyPct: 71.0, area: '340 Acres', bounds: [[35.45, -119.05], [35.52, -118.98]] },
  { id: 'kings_site_1', name: 'Kings Orchard', totalPixels: 3909, stressedPct: 25.7, healthyPct: 74.3, area: '280 Acres', bounds: [[36.02, -119.65], [36.08, -119.58]] },
  { id: 'partner_site_1', name: 'Partner Orchard', totalPixels: 56, stressedPct: 25.0, healthyPct: 75.0, area: '4 Acres', bounds: [[36.605, -119.502], [36.612, -119.496]] },
  { id: 'stanislaus_site_1', name: 'Stanislaus Orchard', totalPixels: 6026, stressedPct: 26.0, healthyPct: 74.0, area: '430 Acres', bounds: [[37.32, -120.83], [37.40, -120.76]] },
  { id: 'tulare_site_1', name: 'Tulare Orchard', totalPixels: 3667, stressedPct: 23.0, healthyPct: 77.0, area: '260 Acres', bounds: [[36.14, -119.18], [36.18, -119.12]] },
];

export const TIME_SERIES_DATA = [
  { season: '2021 Summer', healthy_ndvi: 0.52, stressed_ndvi: 0.28, healthy_evi: 0.42, stressed_evi: 0.18, healthy_gci: 0.60, stressed_gci: 0.25 },
  { season: '2022 Summer', healthy_ndvi: 0.38, stressed_ndvi: 0.12, healthy_evi: 0.28, stressed_evi: 0.08, healthy_gci: 0.40, stressed_gci: 0.10 },
  { season: '2023 Summer', healthy_ndvi: 0.35, stressed_ndvi: 0.10, healthy_evi: 0.25, stressed_evi: 0.05, healthy_gci: 0.35, stressed_gci: 0.08 },
];

export const FEATURE_IMPORTANCE = [
  { feature: 'EVI Median (Chronic canopy stress)', score: 0.21, type: 'EVI' },
  { feature: 'NDRE Median (General Vigor)', score: 0.12, type: 'NDRE' },
  { feature: 'NDVI Median (General Vigor)', score: 0.11, type: 'NDVI' },
  { feature: 'GCI Median (Nutrient stress signal)', score: 0.09, type: 'GCI' },
  { feature: 'EVI Minimum (Acute stress event)', score: 0.08, type: 'EVI' },
  { feature: 'EVI Trend (Worsening condition)', score: 0.07, type: 'EVI' },
];

export const AI_ACTIONS = [
  {
    id: 'act_1',
    title: 'Variable Rate Irrigation (VRI) Adjustment',
    description: 'The ML pipeline detected persistent evapotranspiration deficits in blocks B4-B12. Deploy VRI prescription to increase moisture by 15% in identified clusters.',
    impact: 'High',
    category: 'Irrigation',
    status: 'Ready to Deploy'
  },
  {
    id: 'act_2',
    title: 'Targeted Nitrogen Injection',
    description: 'GCI (Green Chlorophyll Index) anomalies suggest chlorosis in high-stress zones. Coordinate fertigation injection of urea-ammonium nitrate specifically in red-flagged spatial coordinates.',
    impact: 'Medium',
    category: 'Fertilization',
    status: 'Pending Verification'
  },
  {
    id: 'act_3',
    title: 'Automated Drone Canopy Sampling',
    description: 'Multispectral resolution in Zone (12, 18) hit the uncertainty threshold. Schedule high-res UAV pass for cross-validation of potential fungal incursion.',
    impact: 'Critical',
    category: 'Scouting',
    status: 'Scheduled'
  }
];

export const DEEP_DIAGNOSTICS = [
  {
    finding: 'Spectral Signatures: Red-Edge Shift',
    detail: 'Analysis of the Sentinel-2 B8A band shows a significant leftward shift in the red-edge inflection point, a precursor to cellular breakdown before visual yellowing occurs.',
    confidence: 94.2
  },
  {
    finding: 'Temporal Correlation with Soil Salinity',
    detail: 'Integration with historical ground-sensor data reveals a 0.82 correlation between NDVI decline and rising ECe levels, suggesting salt-induced osmotic stress.',
    confidence: 88.7
  },
  {
    finding: 'Canopy Density vs. Water Stress',
    detail: 'EVI-to-NDVI ratio indicates that while leaf area remains stable, chlorophyll density is dropping rapidly, suggesting metabolic rather than structural stress.',
    confidence: 91.5
  }
];

// Helper to generate a dummy stress map grid for visual purposes
export const generateStressGrid = (stressedPct: number, width = 40, height = 30) => {
  const grid = [];
  for (let y = 0; y < height; y++) {
    const row = [];
    for (let x = 0; x < width; x++) {
      // Create some spatial clustering
      const noiseX = Math.sin(x * 0.2) + Math.cos(y * 0.2);
      const noiseY = Math.cos(x * 0.3) + Math.sin(y * 0.1);
      
      const isStressedArea = (noiseX + noiseY) > (2.5 - (stressedPct / 20));
      const randomFactor = Math.random();
      
      let stressLevel = 0; // 0 = very healthy
      if (isStressedArea) {
        stressLevel = 0.6 + (randomFactor * 0.4); // 0.6 to 1.0 (highly stressed)
      } else {
        stressLevel = 0.1 + (randomFactor * 0.3); // 0.1 to 0.4 (healthy)
      }
      
      let cause = null;
      let moisture = 'Optimal';
      if (stressLevel > 0.8) {
        cause = 'Chronic Water Stress & Nutrient Deficiency';
        moisture = 'Critically Low';
      } else if (stressLevel > 0.6) {
        cause = 'Mild Moisture Deficit';
        moisture = 'Sub-optimal';
      }

      const ndvi = Math.max(0.1, 0.8 - stressLevel * 0.6).toFixed(2);
      const evi = Math.max(0.05, 0.6 - stressLevel * 0.4).toFixed(2);

      row.push({
        stressLevel,
        ndvi,
        evi,
        moisture,
        cause
      });
    }
    grid.push(row);
  }
  return grid;
};
