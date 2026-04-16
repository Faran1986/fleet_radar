import { useState, useMemo } from 'react';
import { MapView } from './Map';
import { Legend } from './Legend';
import { VehicleSidebar } from './VehicleSidebar';
import { useSocket } from './useSocket';

const STATUS_FILTER_ALL = 'ALL';

export default function App() {
  const { vehicles, routes, connected } = useSocket();
  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState(STATUS_FILTER_ALL);

  const filteredVehicles = useMemo(() => {
    if (statusFilter === STATUS_FILTER_ALL) return vehicles;
    return vehicles.filter((v) => v.status === statusFilter);
  }, [vehicles, statusFilter]);

  const selectedVehicle = useMemo(
    () => (selectedId ? vehicles.find((v) => v.id === selectedId) : null),
    [vehicles, selectedId]
  );

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900">Fleet Radar</h1>
            </div>
            
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className={`text-sm font-medium ${connected ? 'text-green-700' : 'text-red-700'}`}>
                {connected ? 'Live' : 'Connecting…'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Legend />
            
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Status Filter:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
              >
                <option value={STATUS_FILTER_ALL}>All Vehicles</option>
                <option value="FREE">Free</option>
                <option value="WITH_CUSTOMER">With Customer</option>
                <option value="EN_ROUTE">En Route</option>
              </select>
            </div>

            <div className="text-sm text-gray-600">
              <span className="font-semibold text-gray-900">{vehicles.length}</span> vehicles
            </div>
          </div>
        </div>
      </header>
      
      <div className="flex flex-1 min-h-0">
        <div className="flex-1 relative">
          <MapView
            vehicles={filteredVehicles}
            routes={routes}
            selectedId={selectedId}
            onSelectVehicle={setSelectedId}
          />
        </div>
        <VehicleSidebar
          vehicle={selectedVehicle}
          onClose={() => setSelectedId(null)}
          vehicles={vehicles}
        />
      </div>
    </div>
  );
}
