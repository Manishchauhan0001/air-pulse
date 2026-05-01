import { useApp } from '../context/AppContext';
import { getAQICategory } from '../utils/aqiUtils';

export default function FavoriteCities() {
  const { state, actions } = useApp();

  return (
    <div className={`glass-card p-5 ${!state.darkMode && 'glass-card-light'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`font-display font-600 text-sm uppercase tracking-widest ${
          state.darkMode ? 'text-slate-400' : 'text-slate-500'
        }`}>
          Saved Cities
        </h3>
        <span className={`text-xs font-mono ${state.darkMode ? 'text-slate-600' : 'text-slate-400'}`}>
          {state.favorites.length}/10
        </span>
      </div>

      <div className="space-y-2">
        {state.favorites.map(city => {
          const data = state.favoritesData[city];
          const aqi = data?.aqi;
          const category = aqi ? getAQICategory(aqi) : null;
          const isActive = city === state.currentCity;

          return (
            <div
              key={city}
              className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                isActive
                  ? 'border-cyan-400/30 bg-cyan-400/5'
                  : state.darkMode
                    ? 'border-transparent hover:border-slate-700 hover:bg-slate-800/50'
                    : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
              }`}
              onClick={() => actions.loadCity(city)}
            >
              <div className="flex items-center gap-2.5">
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse flex-shrink-0" />
                )}
                <span className={`text-sm font-medium capitalize ${
                  isActive
                    ? 'text-cyan-400'
                    : state.darkMode ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  {city}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {aqi !== undefined ? (
                  <span
                    className="number-display text-sm font-700 px-2 py-0.5 rounded-md"
                    style={{
                      color: category?.color,
                      backgroundColor: category?.bgColor,
                    }}
                  >
                    {aqi}
                  </span>
                ) : (
                  <span className="w-10 h-5 skeleton rounded" />
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    actions.removeFavorite(city);
                  }}
                  className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-all hover:text-red-400 ${
                    state.darkMode ? 'text-slate-600' : 'text-slate-300'
                  }`}
                  title="Remove favorite"
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}

        {state.favorites.length === 0 && (
          <p className={`text-sm text-center py-4 ${state.darkMode ? 'text-slate-600' : 'text-slate-400'}`}>
            No saved cities yet. Search to add cities.
          </p>
        )}
      </div>
    </div>
  );
}
