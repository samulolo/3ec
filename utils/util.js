

function formatDate(dateValue, withTime = false) {
  if (!dateValue) return "-";
  return new Date(dateValue).toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}


export {formatDate}