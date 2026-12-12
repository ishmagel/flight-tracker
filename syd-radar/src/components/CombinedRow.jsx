import SplitFlapText from './SplitFlapText';
import PlaneIcon      from './PlaneIcon';
import AirlineLogo    from './AirlineLogo';
import UserAvatar     from './UserAvatar';
import BreweryLogo    from './BreweryLogo';
import { resolveAirlineIata } from '../utils/airlineMap';
import {
  formatFlightNum,
  formatCity,
  formatBeerName,
  formatVenue,
  formatHHMM,
  formatFlightTooltip,
  formatCheckinTooltip,
} from '../utils/formatters';
import './CombinedRow.css';

const NAME_LEN = 12;
const DEST_LEN = 12;

function FlightCombinedRow({ item }) {
  const iata   = resolveAirlineIata(item);
  const isArr  = item.type === 'ARR';
  const accent = isArr ? '#42A5F5' : '#66BB6A';

  return (
    <div
      className="combined-row"
      style={{ '--row-accent': accent }}
      title={formatFlightTooltip(item)}
    >
      <div className="col-direction">
        <PlaneIcon type={item.type} size={28} />
      </div>
      <div className="col-logo">
        <AirlineLogo iata={iata} callsign={item.callsign} />
      </div>
      <div className="col-combined-name">
        <SplitFlapText text={formatFlightNum(item.callsign, iata, item.flight_num, NAME_LEN)} />
      </div>
      <div className="col-combined-dest">
        <SplitFlapText text={formatCity(item.airport, item.city, DEST_LEN)} />
      </div>
      <div className="col-time">
        <SplitFlapText text={formatHHMM(item._timeMs)} />
      </div>
    </div>
  );
}

function CheckinCombinedRow({ item }) {
  return (
    <div
      className="combined-row"
      style={{ '--row-accent': '#F5A623' }}
      title={formatCheckinTooltip(item)}
    >
      <div className="col-direction">
        <UserAvatar user={item.user} size={36} />
      </div>
      <div className="col-logo">
        <BreweryLogo logoUrl={item.brewery?.brewery_label} name={item.brewery?.brewery_name} />
      </div>
      <div className="col-combined-name">
        <SplitFlapText text={formatBeerName(item.beer?.beer_name, NAME_LEN)} />
      </div>
      <div className="col-combined-dest">
        <SplitFlapText text={formatVenue(item.venue, DEST_LEN)} />
      </div>
      <div className="col-time">
        <SplitFlapText text={formatHHMM(item._timeMs)} />
      </div>
    </div>
  );
}

export default function CombinedRow({ item }) {
  return item._type === 'flight'
    ? <FlightCombinedRow item={item} />
    : <CheckinCombinedRow item={item} />;
}
