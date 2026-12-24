import { useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * A key that changes each time the user navigates (menu, link, back button,
 * edited address), but not when a page replaces its own query string to mirror
 * its inputs. Keying a page by it makes the page re-read its URL.
 *
 * Visits are counted here because the router's own `location.key` is "default"
 * for every address the user types or pastes, so it can't tell them apart.
 */
export function useVisitKey() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const visit = useRef({ location, count: 0 });
  if (visit.current.location !== location) {
    const isNewVisit = navigationType !== "REPLACE";
    visit.current = {
      location,
      count: visit.current.count + (isNewVisit ? 1 : 0),
    };
  }
  return visit.current.count;
}
