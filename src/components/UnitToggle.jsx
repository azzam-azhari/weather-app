export default function UnitToggle({ units = 'metric', onChange = () => {} }) {
  return (
    <div>
      <button onClick={() => onChange('metric')} className={units === 'metric' ? 'active' : ''}>
        °C
      </button>
      <button onClick={() => onChange('imperial')} className={units === 'imperial' ? 'active' : ''}>
        °F
      </button>
    </div>
  );
}
