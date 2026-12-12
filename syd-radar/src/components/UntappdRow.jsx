import SplitFlapText from './SplitFlapText';
import UserAvatar    from './UserAvatar';
import BreweryLogo   from './BreweryLogo';
import {
  formatBeerName,
  formatVenue,
  formatHHMM,
  formatCheckinTooltip,
} from '../utils/formatters';
import './UntappdRow.css';

const BEER_LEN  = 12;
const VENUE_LEN = 12;

export default function UntappdRow({ checkin }) {
  const { beer, brewery, user, venue, time } = checkin;
  const beerName  = formatBeerName(beer?.beer_name, BEER_LEN);
  const venueName = formatVenue(venue, VENUE_LEN);
  const hhmm      = formatHHMM(time);

  return (
    <div
      className="untappd-row"
      style={{ '--row-accent': '#F5A623' }}
      title={formatCheckinTooltip(checkin)}
    >
      <div className="col-direction">
        <UserAvatar user={user} size={36} />
      </div>

      <div className="col-logo">
        <BreweryLogo
          logoUrl={brewery?.brewery_label}
          name={brewery?.brewery_name}
        />
      </div>

      <div className="col-combined-name">
        <SplitFlapText text={beerName} />
      </div>

      <div className="col-combined-dest">
        <SplitFlapText text={venueName} />
      </div>

      <div className="col-time">
        <SplitFlapText text={hhmm} />
      </div>
    </div>
  );
}
