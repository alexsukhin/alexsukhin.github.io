import { useEffect, useState } from 'react';

// Public total from GoatCounter, which counts visits without cookies.
const COUNTER = 'https://alexsukhin.goatcounter.com/counter/TOTAL.json';

export default function Footer() {
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    fetch(COUNTER)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data && data.count !== '0' && setVisits(data.count))
      .catch(() => {});
  }, []);

  return (
    <footer className="footer">
      <p className="small">&copy; 2025–2026 Alexander Sukhin</p>
      {visits && <p className="small">{visits} visits</p>}
    </footer>
  );
}
