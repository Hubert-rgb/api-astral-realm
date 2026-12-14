export default function LoadingScreen({ label = 'Loading…' }) {
  return (
    <div className="loading-screen" role="status">
      <div>
        <div className="spinner" />
        {label}
      </div>
    </div>
  );
}
