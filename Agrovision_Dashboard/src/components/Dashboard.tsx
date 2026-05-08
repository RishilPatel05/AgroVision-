import React, { useState } from 'react';
import { Leaf, Map as MapIcon, TrendingDown, ThermometerSun, Info, Navigation, Droplets, Activity, Zap, Microscope, CheckCircle2, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { SITES, TIME_SERIES_DATA, FEATURE_IMPORTANCE, generateStressGrid, AI_ACTIONS, DEEP_DIAGNOSTICS } from '../data/mockData';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Rectangle } from 'react-leaflet';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Dashboard() {
  const [selectedSiteId, setSelectedSiteId] = useState(SITES[0].id);
  const activeSite = SITES.find(s => s.id === selectedSiteId) || SITES[0];
  const [hoveredCell, setHoveredCell] = useState<{x: number, y: number, data: any} | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const gridData = React.useMemo(() => generateStressGrid(activeSite.stressedPct, 30, 24), [activeSite]);

  const mapLayer = React.useMemo(() => {
    if (!activeSite.bounds) return null;
    const height = 24;
    const width = 30;
    const [[minLat, minLng], [maxLat, maxLng]] = activeSite.bounds;
    const latStep = (maxLat - minLat) / height;
    const lngStep = (maxLng - minLng) / width;

    const rects = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const cell = gridData[y][x];
        const cellMaxLat = maxLat - y * latStep;
        const cellMinLat = cellMaxLat - latStep;
        const cellMinLng = minLng + x * lngStep;
        const cellMaxLng = cellMinLng + lngStep;

        let color = '#10b981'; // emerald-500
        if (cell.stressLevel > 0.8) color = '#be123c'; // rose-700
        else if (cell.stressLevel > 0.6) color = '#f43f5e'; // rose-500
        else if (cell.stressLevel > 0.4) color = '#fbbf24'; // amber-400
        else if (cell.stressLevel > 0.2) color = '#34d399'; // emerald-400

        rects.push(
          <Rectangle 
            key={`${y}-${x}`}
            bounds={[[cellMinLat, cellMinLng], [cellMaxLat, cellMaxLng]] as [[number, number], [number, number]]}
            pathOptions={{ color: 'transparent', fillColor: color, fillOpacity: 0.65, weight: 0 }}
            eventHandlers={{
              mouseover: () => setHoveredCell({ x, y, data: cell }),
              mouseout: () => setHoveredCell(null)
            }}
          />
        );
      }
    }

    return (
      <MapContainer 
        bounds={activeSite.bounds as [[number, number], [number, number]]}
        zoomControl={false}
        scrollWheelZoom={false}
        dragging={false}
        className="w-full h-full rounded-lg z-0"
        key={activeSite.id}
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri"
          maxZoom={18}
        />
        {rects}
      </MapContainer>
    );
  }, [activeSite.id, gridData]);

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col font-sans text-neutral-900">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-2 rounded-lg text-white">
              <Leaf className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900">AgroVision</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-neutral-500">Select Orchard:</span>
            <select 
              className="form-select bg-neutral-100 border-none rounded-lg text-sm font-medium focus:ring-2 focus:ring-emerald-500 py-1.5 pl-3 pr-8 shadow-sm"
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
            >
              {SITES.map(site => (
                <option key={site.id} value={site.id}>{site.name}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col gap-6">
        
        {/* KPI Cards */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <MetricCard 
            title="Total Area" 
            value={activeSite.area} 
            subtitle={`${activeSite.totalPixels} surveyed pixels`}
            icon={<MapIcon className="w-4 h-4 text-blue-500" />}
          />
          <MetricCard 
            title="Stressed Zone" 
            value={`${activeSite.stressedPct.toFixed(1)}%`} 
            subtitle="Flagged by Satellite AI"
            icon={<ThermometerSun className="w-4 h-4 text-rose-500" />}
            trend="negative"
          />
          <MetricCard 
            title="Healthy Zone" 
            value={`${activeSite.healthyPct.toFixed(1)}%`} 
            subtitle="Normal Vigor"
            icon={<Leaf className="w-4 h-4 text-emerald-500" />}
            trend="positive"
          />
          <MetricCard 
            title="Model Confidence" 
            value="99.1%" 
            subtitle="XGBoost Classifier AUC"
            icon={<Activity className="w-4 h-4 text-purple-500" />}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Spatial Stress Map (Left Col, spans 2) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-5 h-[32rem] flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">Spatial Stress Map</h2>
                  <p className="text-sm text-neutral-500">Multispectral anomaly overlay on real imagery</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                  <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-emerald-500"></span> Healthy</div>
                  <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-amber-400"></span> Mild</div>
                  <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-rose-600"></span> Severe</div>
                </div>
              </div>
              
              <div 
                className="flex-1 bg-neutral-100 rounded-lg overflow-hidden border border-neutral-200 relative mb-4 cursor-crosshair"
                onMouseMove={(e) => setMousePos({x: e.clientX, y: e.clientY})}
                onMouseLeave={() => setHoveredCell(null)}
              >
                {mapLayer}
              </div>

              {hoveredCell && (
                <div 
                  className="fixed z-50 bg-neutral-900 border border-neutral-700 text-white text-xs rounded-lg shadow-xl p-3 w-56 pointer-events-none"
                  style={{ top: mousePos.y + 15, left: mousePos.x + 15 }}
                >
                  <div className="font-semibold mb-2 border-b border-neutral-700 pb-2 text-emerald-400">
                    Zone ({hoveredCell.x}, {hoveredCell.y})
                  </div>
                  <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 mb-1">
                    <span className="text-neutral-400">Stress Risk:</span>
                    <span className="text-right font-medium">{(hoveredCell.data.stressLevel * 100).toFixed(0)}%</span>
                    
                    <span className="text-neutral-400">NDVI:</span>
                    <span className="text-right font-medium">{hoveredCell.data.ndvi}</span>
                    
                    <span className="text-neutral-400">EVI:</span>
                    <span className="text-right font-medium">{hoveredCell.data.evi}</span>
                    
                    <span className="text-neutral-400">Moisture:</span>
                    <span className="text-right font-medium">{hoveredCell.data.moisture}</span>
                  </div>
                  {hoveredCell.data.cause && (
                    <div className="mt-3 pt-2 border-t border-neutral-700 text-rose-400">
                      <span className="block font-semibold mb-0.5 text-xs text-rose-300">ALERT CAUSE</span>
                      {hoveredCell.data.cause}
                    </div>
                  )}
                </div>
              )}

              <div className="p-3 bg-rose-50/50 rounded-lg border border-rose-100 flex items-start gap-3">
                <Info className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-sm text-neutral-600 leading-relaxed">
                  <span className="font-semibold text-rose-800">Action Required:</span> The red clusters indicate confirmed chronic canopy stress. Ground-truth moisture and nutrient levels in the highlighted sectors immediately. 
                </p>
              </div>
            </div>

            {/* Time Series Chart */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-5 h-96 flex flex-col">
              <h2 className="text-lg font-semibold text-neutral-900">Vegetation Index Time-Series</h2>
              <p className="text-sm text-neutral-500 mb-6">Healthy vs Stressed zones (NDVI decline over seasons)</p>
              
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={TIME_SERIES_DATA} margin={{ top: 5, right: 30, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="season" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ fontWeight: 500 }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                    <Line type="monotone" name="Healthy Zone (NDVI)" dataKey="healthy_ndvi" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="Stressed Zone (NDVI)" dataKey="stressed_ndvi" stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Right Col */}
          <div className="flex flex-col gap-6">
            
            {/* Drivers Chart */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
              <h2 className="text-lg font-semibold text-neutral-900 mb-1">What Drives Stress Detection?</h2>
              <p className="text-sm text-neutral-500 mb-6">Top AI Feature Importance (XGBoost)</p>

              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={FEATURE_IMPORTANCE} layout="vertical" margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                    <XAxis type="number" hide />
                    <YAxis 
                      type="category" 
                      dataKey="feature" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 11, fill: '#4B5563' }}
                      width={120}
                      tickFormatter={(val) => {
                        const parts = val.split(' (');
                        return parts[0]; 
                      }}
                    />
                    <Tooltip 
                      cursor={{fill: '#F3F4F6'}}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value, name, props) => [`${(Number(value) * 100).toFixed(1)}% impact`, props.payload.feature]}
                    />
                    <Bar dataKey="score" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Insights Panel */}
            <div className="bg-[#1e293b] text-white rounded-xl shadow-sm p-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <TrendingDown className="w-24 h-24" />
              </div>
              <h2 className="text-lg font-semibold mb-4 text-white">Scientific Findings</h2>
              
              <ul className="space-y-4 text-sm text-slate-300 relative z-10">
                <li className="flex gap-3">
                  <div className="mt-0.5 bg-slate-700/50 p-1.5 rounded-md text-emerald-400 shrink-0">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-white font-medium block mb-0.5">Moisture Recovery</strong>
                    Vegetation stress derived from NDMI/NDRE is independently recoverable from EVI/GCI features.
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="mt-0.5 bg-slate-700/50 p-1.5 rounded-md text-amber-400 shrink-0">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-white font-medium block mb-0.5">Persistently Low EVI</strong>
                    EVI median indicates chronic canopy stress. EVI trend shows declining vegetation over seasons = worsening condition.
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="mt-0.5 bg-slate-700/50 p-1.5 rounded-md text-emerald-400 shrink-0">
                    <Leaf className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-white font-medium block mb-0.5">Nutrient Deficiencies</strong>
                    Low Green Chlorophyll Index (GCI) median strongly correlates with nutrient stress signals.
                  </div>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* AI Action Intelligence Section */}
        <section className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden mb-12">
          <div className="bg-emerald-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg leading-tight uppercase tracking-wide">AgroVision Intelligence Report</h2>
                <p className="text-emerald-100 text-xs">ML Pipeline v4.2 • Real-time Actionable Insights</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest leading-none">Scanning Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* AI Action Plan */}
            <div className="p-6 border-b lg:border-b-0 lg:border-r border-neutral-100">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-neutral-900 tracking-tight">AI-Driven Action Plan</h3>
              </div>

              <div className="flex flex-col gap-4">
                {AI_ACTIONS.map((action) => (
                  <div key={action.id} className="group p-4 rounded-xl border border-neutral-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all duration-300">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                          action.impact === 'Critical' ? "bg-rose-100 text-rose-700" :
                          action.impact === 'High' ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                        )}>
                          {action.impact} Impact
                        </span>
                        <span className="text-[10px] font-semibold text-neutral-400 border-l border-neutral-200 pl-2 uppercase tracking-wider">
                          {action.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-500">
                        {action.status === 'Scheduled' ? <Clock className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                        {action.status}
                      </div>
                    </div>
                    <h4 className="font-bold text-neutral-900 mb-1 group-hover:text-emerald-700 transition-colors">{action.title}</h4>
                    <p className="text-sm text-neutral-600 leading-relaxed">{action.description}</p>
                    <button className="mt-4 w-full py-2 bg-neutral-900 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2">
                      Authorize Action <Navigation className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Scientific Diagnostics */}
            <div className="p-6 bg-neutral-50/50">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Microscope className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-neutral-900 tracking-tight">Advanced Scientific Diagnostics</h3>
              </div>

              <div className="space-y-6">
                {DEEP_DIAGNOSTICS.map((diag, i) => (
                  <div key={i} className="relative pl-6 before:absolute before:left-0 before:top-2 before:bottom-0 before:w-px before:bg-blue-200">
                    <div className="absolute left-[-4px] top-1.5 w-2 h-2 rounded-full bg-blue-500 border-2 border-white shadow-sm" />
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-sm font-bold text-neutral-900">{diag.finding}</h4>
                      <div className="flex items-center gap-1">
                        <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                          {diag.confidence}% Confidence
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-neutral-500 leading-relaxed italic pr-4">
                      "{diag.detail}"
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 bg-white rounded-xl border border-blue-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-5">
                  <AlertTriangle className="w-12 h-12 text-blue-900" />
                </div>
                <h5 className="text-[10px] font-bold text-blue-800 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Info className="w-3 h-3" /> Researcher Note
                </h5>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Sentinel-2 imagery cross-referenced with local telemetry suggests that <span className="font-semibold text-neutral-900 underline decoration-blue-200">thermal drift</span> during mid-day observation might be exaggerating stress signatures in high-reflectance sandy soil patches. Ground-truthing is highly recommended for Zone 14-B.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}

function MetricCard({ title, value, subtitle, icon, trend }: { title: string, value: string, subtitle: string, icon: React.ReactNode, trend?: 'positive' | 'negative' }) {
  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-5 flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-medium text-neutral-500">{title}</h3>
        <div className="p-2 bg-neutral-50 rounded-lg border border-neutral-100">
          {icon}
        </div>
      </div>
      <div className="mt-auto">
        <div className="text-2xl font-bold text-neutral-900 tracking-tight">{value}</div>
        <p className="text-xs text-neutral-500 mt-1 font-medium">{subtitle}</p>
      </div>
    </div>
  );
}
