const ITEMS = [
  { status: 'FREE', color: 'bg-green-500', label: 'Free' },
  { status: 'WITH_CUSTOMER', color: 'bg-blue-500', label: 'With Customer' },
  { status: 'EN_ROUTE', color: 'bg-orange-500', label: 'En Route' },
];

export function Legend() {
  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
      <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Status:</span>
      <div className="flex items-center gap-4">
        {ITEMS.map(({ status, color, label }) => (
          <div key={status} className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${color} border border-gray-300 shadow-sm`}></span>
            <span className="text-sm text-gray-700 font-medium">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
