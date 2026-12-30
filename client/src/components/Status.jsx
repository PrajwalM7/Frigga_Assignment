export function Status({ value }) {
  const label = (value || 'pending').replace('_', ' ');
  return <span className={`status status-${value || 'pending'}`}>{label}</span>;
}
export function Risk({ risk }) {
  const level = risk?.level || 'low';
  return <span className={`risk risk-${level}`}><i/> {level} risk · {risk?.score ?? 0}</span>;
}
