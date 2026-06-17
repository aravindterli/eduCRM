export const getISTStartOfDay = (date: Date): Date => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  });
  const parts = formatter.formatToParts(date);
  const year = parseInt(parts.find(p => p.type === 'year')!.value);
  const month = parseInt(parts.find(p => p.type === 'month')!.value) - 1;
  const day = parseInt(parts.find(p => p.type === 'day')!.value);

  const istDateUtc = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
  istDateUtc.setMinutes(istDateUtc.getMinutes() - 330);
  return istDateUtc;
};

export const getISTEndOfDay = (date: Date): Date => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  });
  const parts = formatter.formatToParts(date);
  const year = parseInt(parts.find(p => p.type === 'year')!.value);
  const month = parseInt(parts.find(p => p.type === 'month')!.value) - 1;
  const day = parseInt(parts.find(p => p.type === 'day')!.value);

  const istDateUtc = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
  istDateUtc.setMinutes(istDateUtc.getMinutes() - 330);
  return istDateUtc;
};

export const getISTStartOfMonth = (date: Date): Date => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric'
  });
  const parts = formatter.formatToParts(date);
  const year = parseInt(parts.find(p => p.type === 'year')!.value);
  const month = parseInt(parts.find(p => p.type === 'month')!.value) - 1;

  const istDateUtc = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  istDateUtc.setMinutes(istDateUtc.getMinutes() - 330);
  return istDateUtc;
};
