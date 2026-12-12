import SplitFlapText from './SplitFlapText';
import AirlineLogo   from './AirlineLogo';
import PlaneIcon      from './PlaneIcon';
import { resolveAirlineIata } from '../utils/airlineMap';
import {
  formatFlightNum,
  formatCity,
  formatFlightTime,
  formatFlightTooltip,
} from '../utils/formatters';
import './FlightRow.css';

const FLIGHT_LEN  = 8;
const AIRPORT_LEN = 13;

export default function FlightRow({ flight }) {
  const iata    = resolveAirlineIata(flight);
  const isArr   = flight.type === 'ARR';
  const accent  = isArr ? '#42A5F5' : '#66BB6A';
  const flt     = formatFlightNum(flight.callsign, iata, flight.flight_num, FLIGHT_LEN);
  const airport = formatCity(flight.airport, flight.city, AIRPORT_LEN);
  const time    = formatFlightTime(flight.time);

  return (
    <div
      className="flight-row"
      style={{ '--row-accent': accent }}
      title={formatFlightTooltip(flight)}
    >
      <div className="col-direction">
        <PlaneIcon type={flight.type} size={28} />
      </div>

      <div className="col-logo">
        <AirlineLogo iata={iata} callsign={flight.callsign} />
      </div>

      <div className="col-flight">
        <SplitFlapText text={flt} />
      </div>

      <div className="col-airport">
        <SplitFlapText text={airport} />
      </div>

      <div className="col-time">
        <SplitFlapText text={time} />
      </div>
    </div>
  );
}
