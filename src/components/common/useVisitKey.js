import { useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * A key that changes each time the user navigates (menu, link, back button,
 * edited address), but not when a page replaces its own query string to mirror
 * its inputs. Keying a page by it makes the page re-read its URL.
 */
export function useVisitKey() {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const visitKey = useRef(key);
  if (navigationType !== "REPLACE") visitKey.current = key;
  return visitKey.current;
}
