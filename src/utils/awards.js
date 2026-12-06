const normalize = (value) => String(value ?? '').trim().toLocaleLowerCase();

export const normalizeTeamName = normalize;

export const countUniqueAttendances = (records, teamName) => {
  const wantedTeam = normalize(teamName);
  if (!wantedTeam) return 0;

  const uniquePairs = new Set();
  records.forEach((record) => {
    const team = normalize(record.attendee);
    const eventId = String(record.eventId ?? '').trim().toLocaleLowerCase();
    if (team === wantedTeam && eventId) uniquePairs.add(`${eventId}\u0000${team}`);
  });
  return uniquePairs.size;
};

export const parseAwardRecords = (rows) => rows
  .map((row) => ({
    team: row.equip || row.team || row.attendee || row.user || row.name || '',
    dates: {
      1: row.data_1 || row.fecha_1 || row.date_1 || '',
      10: row.data_10 || row.fecha_10 || row.date_10 || '',
      25: row.data_25 || row.fecha_25 || row.date_25 || '',
      50: row.data_50 || row.fecha_50 || row.date_50 || '',
    },
  }))
  .filter((record) => normalize(record.team));

export const formatDeliveryDate = (rawDate) => {
  const value = String(rawDate ?? '').trim();
  if (!value) return null;

  let year;
  let month;
  let day;
  const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const local = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (iso) [, year, month, day] = iso;
  else if (local) [, day, month, year] = local;
  else return `Data no vàlida: ${value}`;

  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) {
    return `Data no vàlida: ${value}`;
  }
  return new Intl.DateTimeFormat('ca-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
};
