export function buildTelegramLink(username, brand, subject, meta, type) {
  let greeting = `Hi ${brand}! 👋\n\n`;
  if (type === 'free') greeting += `I want the FREE IB license.\n\n`;
  else if (type === 'paid') greeting += `I want to buy a PAID license.\n\n`;
  const msg = `${greeting}🧩 Product: ${subject}\n💰 Details: ${meta}\n\nPlatform: MT4 / MT5 (please confirm)\nBroker: \nAccount size: \n\nPlease send me the next steps. Thanks!`;
  return `https://t.me/${username}?text=${encodeURIComponent(msg)}`;
}
