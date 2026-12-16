import { useMemo } from "react";
import { calculateProp13Results } from "../../utils/prop13";

export const useProp13Results = (
  purchasePrice,
  purchaseYear,
  currentValue,
  loopholeClosed,
) =>
  useMemo(
    () =>
      calculateProp13Results({
        purchasePrice,
        purchaseYear,
        currentValue,
        loopholeClosed,
      }),
    [purchasePrice, purchaseYear, currentValue, loopholeClosed],
  );
