/**
 * Calculates GST breakdown for inclusive or exclusive prices.
 * @param {number} totalAmount - The total amount (inclusive or exclusive of GST).
 * @param {number} gstRate - Total GST rate (e.g., 18 for 18%).
 * @param {boolean} isInclusive - Whether the given amount is inclusive of GST.
 * @param {string} type - "intra" for CGST+SGST, "inter" for IGST.
 * @returns {object} GST breakdown { baseAmount, cgst, sgst, igst, totalAmount }
 */
function calculateGST(totalAmount, gstRate, isInclusive = false, type = "intra") {
  if (!totalAmount || totalAmount <= 0) {
    return {
      baseAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalAmount: 0,
    };
  }

  let baseAmount, totalGST;

  if (isInclusive) {
    // Inclusive of GST: baseAmount = (totalAmount * 100) / (100 + gstRate)
    baseAmount = (totalAmount * 100) / (100 + gstRate);
    totalGST = totalAmount - baseAmount;
  } else {
    // Exclusive of GST: baseAmount = totalAmount, totalGST = (baseAmount * gstRate) / 100
    baseAmount = totalAmount;
    totalGST = (baseAmount * gstRate) / 100;
    totalAmount = baseAmount + totalGST;
  }

  let cgst = 0, sgst = 0, igst = 0;

  if (type === "intra") {
    // Intra-state: Split GST into CGST and SGST (50% each)
    cgst = totalGST / 2;
    sgst = totalGST / 2;
  } else {
    // Inter-state: Use IGST
    igst = totalGST;
  }

  return {
    baseAmount: +baseAmount.toFixed(2),
    cgst: +cgst.toFixed(2),
    sgst: +sgst.toFixed(2),
    igst: +igst.toFixed(2),
    totalAmount: +totalAmount.toFixed(2),
  };
}

module.exports = { calculateGST };

