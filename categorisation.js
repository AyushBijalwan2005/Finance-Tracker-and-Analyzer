function inferCategory(description) {
  if (!description) return "Others";

  const text = description.toLowerCase();

  if (text.includes("petrol") || text.includes("fuel") || text.includes("travel")) return "Travel";
  if (text.includes("rent")) return "Rent";
  if (text.includes("restaurant") || text.includes("deli")) return "Food";
  if (text.includes("jewel")) return "Shopping";
  if (text.includes("insurance")) return "Insurance";
  if (text.includes("mobile") || text.includes("phone")) return "Utilities";
  if (text.includes("salary") || text.includes("yourjob")) return "Income";
  if (text.includes("cash withdrawal")) return "Cash";
  if (text.includes("fund") || text.includes("investments")) return "Investment";
  if (text.includes("credit") || text.includes("profit")) return "Interest Income"
  if (text.includes("direct deposit")) return "Income";

  return "Others";
}

module.exports=inferCategory;