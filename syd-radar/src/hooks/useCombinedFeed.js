import { useFeed } from '../context/FeedContext';

export const CHECKINS_POLL_MS = 90_000; // matches Worker FEED_POLL_MS

export function useCombinedFeed() {
  return useFeed().combined;
}
