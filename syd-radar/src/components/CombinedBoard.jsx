import CombinedRow    from './CombinedRow';
import SplitFlapBoard from './SplitFlapBoard';
import { CHECKINS_POLL_MS } from '../hooks/useCombinedFeed';
import { useFeed }          from '../context/FeedContext';
import { useAnimSettings }  from '../context/AnimSettings';
import { formatHHMM }       from '../utils/formatters';
import { isStale }          from '../utils/feedLogic';

const STALE_MS = 5 * 60_000;

const COLS = [
  { label: '',            cls: 'col-label-dir'           },
  { label: '',            cls: 'col-label-logo'          },
  { label: 'FLIGHT/BEER', cls: 'col-label-combined-name' },
  { label: 'WHERE',       cls: 'col-label-combined-dest' },
  { label: 'TIME',        cls: 'col-label-time'          },
];

function statusLeft({ items, flightsError, checkinsError, checkinsLocked, flightsLastSuccess, checkinsLastSuccess }) {
  const parts = [];
  if (items.length) parts.push(`${items.length} EVENTS`);
  if (flightsError) parts.push(`✈ ERR${flightsLastSuccess ? ' ' + formatHHMM(flightsLastSuccess) : ''}`);
  if (checkinsLocked) {
    parts.push('🍺 LOCKED');
  } else if (checkinsError) {
    parts.push(`🍺 ERR${checkinsLastSuccess ? ' ' + formatHHMM(checkinsLastSuccess) : ''}`);
  }
  return parts.join(' · ') || undefined;
}

export default function CombinedBoard({ showSettings, onToggleSettings }) {
  const { combined: feed, checkins } = useFeed();
  const { items, lastUpdate, loading, error, isMock, flightsLastSuccess } = feed;
  const { numRows } = useAnimSettings();
  const visible = items.slice(0, numRows);

  const checkinsSecs = Math.round(CHECKINS_POLL_MS / 1_000);
  const stale = isStale(flightsLastSuccess, Date.now(), STALE_MS);

  return (
    <SplitFlapBoard
      title="SYDNEY"
      icon="◉"
      badge={isMock ? 'DEMO' : 'LIVE'}
      badgeMock={isMock}
      columns={COLS}
      loading={loading}
      loadingMsg="CONNECTING…"
      emptyMsg="NO ACTIVITY"
      hasData={visible.length > 0}
      cursor={lastUpdate}
      total={0}
      pulseClass={error ? 'error' : (isMock || stale) ? 'stale' : ''}
      footerLeft={statusLeft(feed)}
      footerRight={`✈ HA PUSH · 🍺 ${checkinsSecs}S`}
      showKeySetting={checkins.needsAuth}
      isKeyLocked={checkins.locked}
      showSettings={showSettings}
      onToggleSettings={onToggleSettings}
    >
      {visible.map((item, i) => <CombinedRow key={`row-${i}`} item={item} />)}
    </SplitFlapBoard>
  );
}
