import UntappdRow           from './UntappdRow';
import SplitFlapBoard       from './SplitFlapBoard';
import { useFeed }          from '../context/FeedContext';
import { useAnimSettings }  from '../context/AnimSettings';
import { CHECKINS_POLL_MS } from '../hooks/useCombinedFeed';
import { formatHHMM }       from '../utils/formatters';

const COLS = [
  { label: '',        cls: 'col-label-dir'           },
  { label: 'BREWERY', cls: 'col-label-logo'          },
  { label: 'BEER',    cls: 'col-label-combined-name' },
  { label: 'VENUE',   cls: 'col-label-combined-dest' },
  { label: 'TIME',    cls: 'col-label-time'          },
];

export default function UntappdBoard({ showSettings, onToggleSettings }) {
  const { checkins: { checkins, lastUpdate, lastSuccess, loading, error, isMock, locked, needsAuth } } = useFeed();
  const { numRows } = useAnimSettings();

  const visible  = checkins.slice(0, numRows);
  const pollSecs = Math.round(CHECKINS_POLL_MS / 1_000);

  const footerLeft = (() => {
    if (locked) return 'LOCKED · OPEN KEY LINK OR ⚙ SETTINGS';
    if (!visible.length && !error) return undefined;
    const parts = [];
    if (checkins.length) parts.push(`${checkins.length} CHECK-INS`);
    if (error)           parts.push(`ERR${lastSuccess ? ' · LAST OK ' + formatHHMM(lastSuccess) : ''}`);
    else if (lastSuccess) parts.push('OK ' + formatHHMM(lastSuccess));
    return parts.join(' · ') || undefined;
  })();

  return (
    <SplitFlapBoard
      title="Untappd Check-ins"
      icon="🍺"
      badge={locked ? 'LOCKED' : isMock ? 'DEMO' : 'LIVE'}
      badgeMock={isMock || locked}
      columns={COLS}
      loading={loading}
      loadingMsg="FETCHING CHECK-INS…"
      emptyMsg={locked ? 'LOCKED · OPEN KEY LINK' : 'NO CHECK-INS'}
      emptyAccent={locked}
      hasData={visible.length > 0}
      cursor={lastUpdate}
      total={0}
      pulseClass={locked ? 'stale' : error ? 'error' : isMock ? 'stale' : ''}
      soundChars={16}
      footerLeft={footerLeft}
      footerRight={`EVERY ${pollSecs}S · UNTAPPD`}
      showKeySetting={needsAuth}
      isKeyLocked={locked}
      showSettings={showSettings}
      onToggleSettings={onToggleSettings}
    >
      {visible.map((c, i) => <UntappdRow key={`row-${i}`} checkin={c} />)}
    </SplitFlapBoard>
  );
}
