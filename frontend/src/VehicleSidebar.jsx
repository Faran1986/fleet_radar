const STALE_SECONDS = 10;

function isStale(lastEventAt) {
  if (!lastEventAt) return true;
  return (Date.now() - lastEventAt) / 1000 > STALE_SECONDS;
}

function getStatusBadgeColor(status) {
  switch (status) {
    case 'FREE':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'WITH_CUSTOMER':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'EN_ROUTE':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

function getBatteryColor(batteryPct) {
  if (batteryPct < 20) return 'bg-red-500';
  if (batteryPct < 50) return 'bg-yellow-500';
  return 'bg-green-500';
}

export function VehicleSidebar({ vehicle, onClose, vehicles }) {
  if (!vehicle) {
    const needCharge = vehicles.filter((v) => v.batteryPct < 20);
    const statusCounts = vehicles.reduce((acc, v) => {
      acc[v.status] = (acc[v.status] || 0) + 1;
      return acc;
    }, {});

    return (
      <aside className="w-80 bg-white border-l border-gray-200 shadow-lg flex flex-col">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-lg font-bold text-gray-900 mb-1">Fleet Overview</h2>
          <p className="text-sm text-gray-600">Real-time vehicle monitoring</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-gray-700">Total Vehicles</span>
              <span className="text-2xl font-bold text-gray-900">{vehicles.length}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Free</span>
                <span className="font-semibold text-gray-900">{statusCounts.FREE || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">With Customer</span>
                <span className="font-semibold text-gray-900">{statusCounts.WITH_CUSTOMER || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">En Route</span>
                <span className="font-semibold text-gray-900">{statusCounts.EN_ROUTE || 0}</span>
              </div>
            </div>
          </div>

          {needCharge.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="font-semibold text-red-900">Low Battery Alert</span>
              </div>
              <p className="text-sm text-red-700">
                {needCharge.length} vehicle{needCharge.length !== 1 ? 's' : ''} need charging (&lt;20%)
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-blue-800">
                Click a vehicle on the map to view detailed information and status.
              </p>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  const stale = isStale(vehicle.lastEventAt);
  const batteryPct = Math.round(vehicle.batteryPct);
  
  return (
    <aside className="w-80 bg-white border-l border-gray-200 shadow-lg flex flex-col">
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-gray-900">Vehicle Details</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="text-sm font-mono text-gray-600 bg-white px-3 py-1.5 rounded border border-gray-200 inline-block">
          {vehicle.id}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Status</label>
          <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold border ${getStatusBadgeColor(vehicle.status)}`}>
            {vehicle.status.replace('_', ' ')}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Battery Level</label>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Charge</span>
              <span className="font-semibold text-gray-900">{batteryPct}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${getBatteryColor(batteryPct)}`}
                style={{ width: `${batteryPct}%` }}
              ></div>
            </div>
            {batteryPct < 20 && (
              <p className="text-xs text-red-600 font-medium">Low battery - charging recommended</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Latitude</label>
            <p className="text-sm font-mono text-gray-900 bg-gray-50 px-3 py-2 rounded border border-gray-200">
              {vehicle.lat.toFixed(5)}
            </p>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Longitude</label>
            <p className="text-sm font-mono text-gray-900 bg-gray-50 px-3 py-2 rounded border border-gray-200">
              {vehicle.lng.toFixed(5)}
            </p>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Heading</label>
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold text-gray-900">{Math.round(vehicle.heading)}°</div>
            <div className="flex-1 bg-gray-100 rounded-lg p-2">
              <div
                className="w-8 h-8 mx-auto transition-transform"
                style={{ transform: `rotate(${vehicle.heading}deg)` }}
              >
                <svg className="w-full h-full text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Last Update</label>
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
            stale 
              ? 'bg-red-50 border-red-200' 
              : 'bg-green-50 border-green-200'
          }`}>
            <div className={`w-2 h-2 rounded-full ${stale ? 'bg-red-500' : 'bg-green-500'}`}></div>
            <span className={`text-sm font-medium ${stale ? 'text-red-800' : 'text-green-800'}`}>
              {stale ? `Stale (no update in ${STALE_SECONDS}s)` : 'Recent'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
