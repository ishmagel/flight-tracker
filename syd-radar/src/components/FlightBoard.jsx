import FlightRow          from './FlightRow';
import SplitFlapBoard     from './SplitFlapBoard';
import { useFeed }        from '../context/FeedContext';
import { useAnimSettings } from '../context/AnimSettings';
import { formatHHMM }     from '../utils/formatters';
import { isStale }        from '../utils/feedLogic';

const STALE_MS = 5 * 60_000;

const COLS = [
  { label: '',             cls: 'col-label-dir'     },
  { label: 'AIRLINE',      cls: 'col-label-logo'    },
  { label: 'FLIGHT',       cls: 'col-label-flight'  },
  { label: 'DESTINATION',  cls: 'col-label-airport' },
  { label: 'TIME',         cls: 'col-label-time'    },
];

export default function FlightBoard({ showSettings, onToggleSettings }) {
  const { flights: { flights, lastUpdate, lastSuccess, loading, error }, checkins } = useFeed();
  const { numRows } = useAnimSettings();
  const visible = flights.slice(0, numRows);
  const stale = isStale(lastSuccess, Date.now(), STALE_MS);

  const footerLeft = (() => {
    if (!visible.length && !error) return undefined;
    const parts = [];
    if (flights.length) parts.push(`${flights.length} FLIGHTS`);
    if (error)          parts.push(`ERR${lastSuccess ? ' · LAST OK ' + formatHHMM(lastSuccess) : ''}`);
    else if (lastSuccess) parts.push('OK ' + formatHHMM(lastSuccess));
    return parts.join(' · ') || undefined;
  })();

  return (
    <SplitFlapBoard
      title="SYDNEY AIRPORT"
      icon="✈"
      badge="HA PUSH"
      badgeMock={false}
      columns={COLS}
      loading={loading}
      loadingMsg="CONNECTING TO FLIGHT FEED…"
      emptyMsg={error ? 'FLIGHT FEED UNAVAILABLE' : 'NO FLIGHTS'}
      hasData={visible.length > 0}
      cursor={lastUpdate}
      total={0}
      pulseClass={error ? 'error' : stale ? 'stale' : ''}
      footerLeft={footerLeft}
      footerRight="HA PUSH · FR24"
      showKeySetting={checkins.needsAuth}
      isKeyLocked={checkins.locked}
      showSettings={showSettings}
      onToggleSettings={onToggleSettings}
    >
      {visible.map((f, i) => <FlightRow key={`row-${i}`} flight={f} />)}
    </SplitFlapBoard>
  );
}
