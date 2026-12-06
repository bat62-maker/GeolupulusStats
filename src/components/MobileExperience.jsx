import { useEffect, useMemo, useState } from 'react';
import { Activity, Award, BarChart3, Calendar, ChevronLeft, Compass, ExternalLink, Gift, MapPin, RefreshCw, Search, Trophy, Users, X } from 'lucide-react';
import { useAwardData } from '../hooks/useAwardData';
import { countUniqueAttendances, formatDeliveryDate, normalizeTeamName } from '../utils/awards';

const TABS = [
  { id: 'home', label: 'Inici', Icon: Compass },
  { id: 'events', label: 'Esdeveniments', Icon: Calendar },
  { id: 'stats', label: 'Estadístiques', Icon: BarChart3 },
];

const mobileSelectClass = 'min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-semibold text-slate-100 focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/30';

const MobileEventCard = ({ event }) => (
  <a
    href={`https://coord.info/${event.id}`}
    target="_blank"
    rel="noopener noreferrer"
    className="mobile-event-card flex min-h-20 items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 no-underline transition hover:border-lime-500/50"
    aria-label={`Obrir ${event.name} a coord.info`}
  >
    <div className="min-w-0 flex-1">
      <p className="truncate text-base font-bold text-white">{event.name}</p>
      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1"><Calendar size={12} />{event.date}</span>
        <span className="inline-flex items-center gap-1"><MapPin size={12} />{event.location}</span>
      </p>
      <p className="mt-1 truncate text-xs font-semibold text-blue-300">{event.team}</p>
    </div>
    <div className="shrink-0 text-right">
      <div className="text-2xl font-black leading-none text-lime-400">{event.attendees}</div>
      <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">logs</div>
    </div>
    <ExternalLink size={16} className="shrink-0 text-slate-500" aria-hidden="true" />
  </a>
);

const MobileRewardsLookup = ({ attendanceRecords, eventsLoading, eventsError, refetchEvents, onBack }) => {
  const { records, isLoading: awardsLoading, error: awardsError, refetch: refetchAwards } = useAwardData(true);
  const [query, setQuery] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const normalizedQuery = normalizeTeamName(query);

  const teamNames = useMemo(() => [...new Set([
    ...attendanceRecords.map((record) => String(record.attendee || '').trim()),
    ...records.map((record) => String(record.team || '').trim()),
  ].filter(Boolean))].sort((a, b) => a.localeCompare(b)), [attendanceRecords, records]);

  const matches = useMemo(() => {
    if (!normalizedQuery) return [];
    return teamNames.filter((name) => normalizeTeamName(name).includes(normalizedQuery)).slice(0, 8);
  }, [teamNames, normalizedQuery]);

  const selectedAward = records.find((record) => normalizeTeamName(record.team) === normalizeTeamName(selectedTeam));
  const total = countUniqueAttendances(attendanceRecords, selectedTeam);
  const rewards = [
    { count: 1, title: 'Primera assistència', icon: '01' },
    { count: 10, title: '10 assistències', icon: '10' },
    { count: 25, title: '25 assistències', icon: '25' },
    { count: 50, title: '50 assistències', icon: '50' },
  ];
  const isLoading = eventsLoading || awardsLoading;

  const refresh = () => {
    refetchEvents();
    refetchAwards();
  };

  const clear = () => {
    setQuery('');
    setSelectedTeam('');
  };

  return (
    <main className="mobile-page mobile-rewards-page">
      <header className="mobile-topbar">
        <button type="button" onClick={onBack} className="mobile-back-link" aria-label="Tornar a les estadístiques"><ChevronLeft size={18} /> Estadístiques</button>
        <div className="mobile-brand-mark"><span className="mobile-brand-icon"><Gift size={18} /></span><span>Records</span></div>
      </header>

      <section className="mobile-content" aria-labelledby="rewards-heading">
        <p className="mobile-eyebrow">Consulta d'equip</p>
        <h1 id="rewards-heading" className="mobile-title">Historial de records</h1>
        <p className="mobile-subtitle">Busca el teu equip per consultar les assistències i els shareables que ja heu aconseguit.</p>
        <p className="mobile-claim-note">Si ja heu arribat a una fita, podeu reclamar el shareable corresponent al proper esdeveniment.</p>

        <label className="mobile-search-label" htmlFor="team-search">Nom de l'equip</label>
        <div className="mobile-search-wrap">
          <Search size={18} className="text-slate-400" aria-hidden="true" />
          <input
            id="team-search"
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setSelectedTeam(''); }}
            placeholder="Ex.: Geolupulus"
            autoComplete="off"
            className="mobile-search-input"
            aria-controls="team-search-results"
            aria-describedby="team-search-help"
          />
          {query && <button className="mobile-icon-button" type="button" onClick={clear} aria-label="Esborrar la cerca"><X size={16} /></button>}
        </div>
        <p id="team-search-help" className="mobile-help-text">Escriu el nom i selecciona el teu equip dels resultats.</p>

        {query && !selectedTeam && (
          <div id="team-search-results" className="mobile-search-results" role="listbox" aria-label="Equips coincidents">
            {matches.length ? matches.map((name) => (
              <button
                key={normalizeTeamName(name)}
                type="button"
                className="mobile-team-result"
                role="option"
                aria-selected="false"
                onClick={() => { setSelectedTeam(name); setQuery(name); }}
              >
                <Users size={16} aria-hidden="true" /> <span>{name}</span>
              </button>
            )) : <p className="mobile-inline-state" role="status">No hi ha cap equip amb aquest nom.</p>}
          </div>
        )}

        {isLoading && <div className="mobile-inline-state" role="status"><RefreshCw size={16} className="animate-spin" /> Carregant dades…</div>}
        {(eventsError || awardsError) && (
          <div className="mobile-error-card" role="alert">
            <p>{eventsError && `Assistències: ${eventsError}`}</p>
            <p>{awardsError && `Records: ${awardsError}`}</p>
            <button type="button" className="mobile-secondary-button" onClick={refresh}>Torna-ho a provar</button>
          </div>
        )}

        {selectedTeam && !eventsLoading && !eventsError && (
          <section className="mobile-team-panel" aria-labelledby="selected-team-heading" aria-live="polite">
            <div className="mobile-team-heading-row">
              <div className="min-w-0">
                <p className="mobile-eyebrow">Equip seleccionat</p>
                <h2 id="selected-team-heading" className="mobile-team-name">{selectedTeam}</h2>
              </div>
              <button type="button" onClick={clear} className="mobile-secondary-button">Canvia</button>
            </div>
            <div className="mobile-attendance-total">
              <Users size={20} className="text-lime-400" aria-hidden="true" />
              <strong>{total}</strong>
              <span>{total === 1 ? 'assistència' : 'assistències'}</span>
            </div>

            <h3 className="mobile-section-heading"><Award size={17} className="text-amber-400" /> Lliurament dels records</h3>
            <div className="mobile-award-list">
              {rewards.map((reward) => {
                const rawDate = selectedAward?.dates[reward.count] || '';
                const formattedDate = formatDeliveryDate(rawDate);
                const reached = total >= reward.count;
                const status = formattedDate
                  ? { label: formattedDate.startsWith('Data no vàlida:') ? formattedDate : `Entregat el ${formattedDate}`, style: formattedDate.startsWith('Data no vàlida:') ? 'invalid' : 'delivered' }
                  : reached
                    ? { label: 'Disponible — pots reclamar el shareable', style: 'available' }
                    : { label: 'No disponible — encara no heu arribat a aquesta fita', style: 'unavailable' };

                return (
                  <div key={reward.count} className={`mobile-award-row status-${status.style}`}>
                    <span className={`mobile-award-number mobile-award-${reward.count}`}>{reward.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="mobile-award-title">{reward.title}</p>
                      <p className={`mobile-award-status status-${status.style}`}>{status.label}</p>
                    </div>
                    {status.style === 'delivered' && <Award size={17} className="shrink-0 text-lime-400" aria-label="Record lliurat" />}
                  </div>
                );
              })}
            </div>
            {!selectedAward && <p className="mobile-help-text mt-3">Encara no hi ha cap entrega registrada per a aquest equip.</p>}
          </section>
        )}

        <p className="mobile-privacy-note">Consulta de només lectura. Les dades de lliurament s'actualitzen des del full de càlcul.</p>
      </section>
    </main>
  );
};

const MobileExperience = ({ events, attendanceRecords, isLoading, error, refetch }) => {
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const updateViewport = (event) => setIsMobileViewport(event.matches);
    mediaQuery.addEventListener('change', updateViewport);
    return () => mediaQuery.removeEventListener('change', updateViewport);
  }, []);
  const [showRewards, setShowRewards] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedOrganizer, setSelectedOrganizer] = useState('Tots');
  const [selectedAttendee, setSelectedAttendee] = useState('Tots');
  const [selectedYear, setSelectedYear] = useState('Tots');
  const [eventQuery, setEventQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);

  const organizers = useMemo(() => ['Tots', ...new Set(events.map((event) => event.team).filter(Boolean))].sort((a, b) => a === 'Tots' ? -1 : b === 'Tots' ? 1 : a.localeCompare(b)), [events]);
  const attendees = useMemo(() => ['Tots', ...new Set(attendanceRecords.map((record) => record.attendee).filter(Boolean))].sort((a, b) => a === 'Tots' ? -1 : b === 'Tots' ? 1 : a.localeCompare(b)), [attendanceRecords]);
  const years = useMemo(() => ['Tots', ...new Set(events.map((event) => event.year).filter(Boolean))].sort((a, b) => a === 'Tots' ? -1 : b === 'Tots' ? 1 : Number(b) - Number(a)), [events]);

  const filteredEvents = useMemo(() => events.filter((event) => {
    const organizerMatches = selectedOrganizer === 'Tots' || event.team === selectedOrganizer;
    const yearMatches = selectedYear === 'Tots' || event.year === selectedYear;
    const attendeeMatches = selectedAttendee === 'Tots' || attendanceRecords.some((record) => record.eventId === event.id && record.attendee === selectedAttendee);
    const queryMatches = !eventQuery.trim() || `${event.name} ${event.team} ${event.location}`.toLocaleLowerCase().includes(eventQuery.trim().toLocaleLowerCase());
    return organizerMatches && yearMatches && attendeeMatches && queryMatches;
  }), [events, attendanceRecords, selectedOrganizer, selectedYear, selectedAttendee, eventQuery]);

  const sortedEvents = useMemo(() => [...filteredEvents].sort((a, b) => b.order - a.order), [filteredEvents]);
  const totalAttendees = filteredEvents.reduce((sum, event) => sum + event.attendees, 0);
  const avgAttendees = filteredEvents.length ? (totalAttendees / filteredEvents.length).toFixed(1) : '0';
  const maxEvent = filteredEvents.reduce((best, event) => !best || event.attendees > best.attendees ? event : best, null);
  const topEvents = [...filteredEvents].sort((a, b) => b.attendees - a.attendees).slice(0, 20);
  const organizerCounts = organizers.filter((name) => name !== 'Tots').map((name) => ({
    name,
    count: filteredEvents.filter((event) => event.team === name).length,
  })).filter((item) => item.count > 0).sort((a, b) => b.count - a.count);
  const monthNames = ['Gen', 'Feb', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Des'];
  const heatmapYears = [...new Set(filteredEvents.map((event) => event.year))].sort((a, b) => Number(b) - Number(a));

  if (isMobileViewport && showRewards) return <MobileRewardsLookup attendanceRecords={attendanceRecords} eventsLoading={isLoading} eventsError={error} refetchEvents={refetch} onBack={() => setShowRewards(false)} />;

  return (
    <div className="mobile-page mobile-dashboard">
      <header className="mobile-topbar">
        <div className="mobile-brand-mark"><span className="mobile-brand-icon"><Compass size={18} /></span><span>Geo<span className="text-lime-400">Lúpulus</span></span></div>
        <button type="button" className="mobile-quick-link" onClick={() => setShowRewards(true)} aria-label="Obrir consulta de shareables"><Gift size={17} /><span>Shareables</span></button>
      </header>

      <main className="mobile-content mobile-dashboard-content">
        {activeTab === 'home' && <>
          <p className="mobile-eyebrow">Anàlisi històrica</p>
          <h1 className="mobile-title">Resum d'assistència</h1>
          <p className="mobile-subtitle">Consulta l'activitat dels esdeveniments GeoLúpulus.</p>

          <section className="mobile-filter-panel" aria-label="Filtres d'esdeveniments">
            <label>Any<select className={mobileSelectClass} value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)}>{years.map((year) => <option key={year}>{year}</option>)}</select></label>
            <label>Organitzador<select className={mobileSelectClass} value={selectedOrganizer} onChange={(event) => setSelectedOrganizer(event.target.value)}>{organizers.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label>Equip assistent<select className={mobileSelectClass} value={selectedAttendee} onChange={(event) => setSelectedAttendee(event.target.value)}>{attendees.map((name) => <option key={name}>{name}</option>)}</select></label>
          </section>

          {error && <div className="mobile-error-card" role="alert"><span>{error}</span><button type="button" className="mobile-secondary-button" onClick={refetch}>Reintenta</button></div>}
          {isLoading && events.length === 0 && <div className="mobile-inline-state" role="status"><RefreshCw size={17} className="animate-spin" /> Carregant les dades…</div>}

          <section className="mobile-metric-grid" aria-label="Indicadors principals">
            <article className="mobile-metric-card metric-lime"><span>Esdeveniments</span><strong>{filteredEvents.length}</strong><Calendar size={17} /></article>
            <article className="mobile-metric-card metric-blue"><span>Assistències</span><strong>{totalAttendees}</strong><Users size={17} /></article>
            <article className="mobile-metric-card metric-amber"><span>Mitjana de logs</span><strong>{avgAttendees}</strong><Activity size={17} /></article>
            <article className="mobile-metric-card metric-purple"><span>Organitzadors</span><strong>{new Set(filteredEvents.map((event) => event.team)).size}</strong><Trophy size={17} /></article>
          </section>

          {maxEvent && <section className="mobile-record-card">
            <div className="mobile-record-icon"><Trophy size={20} /></div>
            <div className="min-w-0 flex-1"><p className="mobile-eyebrow">Esdeveniment rècord</p><p className="truncate text-base font-extrabold text-white">{maxEvent.name}</p><p className="text-xs text-slate-400">{maxEvent.date} · {maxEvent.team}</p></div>
            <strong className="mobile-record-total">{maxEvent.attendees}</strong>
          </section>}

          <section className="mobile-section-block">
            <div className="mobile-section-header"><div><p className="mobile-eyebrow">Últimes edicions</p><h2 className="mobile-section-heading">Esdeveniments</h2></div><button type="button" className="mobile-text-button" onClick={() => setActiveTab('events')}>Veure tots</button></div>
            <div className="mobile-card-list">{sortedEvents.slice(0, 4).map((event) => <MobileEventCard key={event.id} event={event} />)}</div>
            {!sortedEvents.length && !isLoading && <p className="mobile-inline-state">No hi ha esdeveniments amb aquests filtres.</p>}
          </section>
        </>}

        {activeTab === 'events' && <>
          <p className="mobile-eyebrow">Historial complet</p>
          <h1 className="mobile-title">Esdeveniments</h1>
          <p className="mobile-subtitle">{filteredEvents.length} resultats amb els filtres seleccionats.</p>
          <section className="mobile-filter-panel" aria-label="Filtres d'esdeveniments">
            <label>Cerca<input type="search" className={mobileSelectClass} value={eventQuery} onChange={(event) => { setEventQuery(event.target.value); setVisibleCount(20); }} placeholder="Nom, organitzador o lloc" /></label>
            <label>Any<select className={mobileSelectClass} value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)}>{years.map((year) => <option key={year}>{year}</option>)}</select></label>
            <label>Organitzador<select className={mobileSelectClass} value={selectedOrganizer} onChange={(event) => setSelectedOrganizer(event.target.value)}>{organizers.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label>Equip assistent<select className={mobileSelectClass} value={selectedAttendee} onChange={(event) => setSelectedAttendee(event.target.value)}>{attendees.map((name) => <option key={name}>{name}</option>)}</select></label>
          </section>
          {error && <div className="mobile-error-card" role="alert"><span>{error}</span><button type="button" className="mobile-secondary-button" onClick={refetch}>Reintenta</button></div>}
          <div className="mobile-card-list">{sortedEvents.slice(0, visibleCount).map((event) => <MobileEventCard key={event.id} event={event} />)}</div>
          {!sortedEvents.length && !isLoading && <p className="mobile-inline-state">No hi ha resultats. Prova de canviar els filtres.</p>}
          {sortedEvents.length > visibleCount && <button type="button" className="mobile-load-more" onClick={() => setVisibleCount((count) => count + 20)}>Mostra'n més ({sortedEvents.length - visibleCount})</button>}
          {isLoading && <p className="mobile-inline-state" role="status"><RefreshCw size={16} className="animate-spin" /> Actualitzant dades…</p>}
        </>}

        {activeTab === 'stats' && <>
          <p className="mobile-eyebrow">Dades i tendències</p>
          <h1 className="mobile-title">Estadístiques</h1>
          <p className="mobile-subtitle">Distribució de l'assistència dels esdeveniments filtrats.</p>
          <section className="mobile-stats-panel">
            <h2 className="mobile-section-heading"><Activity size={17} className="text-lime-400" /> Activitat per mes</h2>
            <div className="mobile-heatmap-scroll">
              <div className="mobile-heatmap-grid" role="table" aria-label="Assistències per any i mes">
                <div className="mobile-heatmap-row month-headings" role="row"><span role="columnheader"></span>{monthNames.map((month) => <span key={month} role="columnheader" title={month}>{month.slice(0, 2)}</span>)}</div>
                {heatmapYears.map((year) => <div key={year} className="mobile-heatmap-row" role="row">
                  <span className="mobile-heatmap-year" role="rowheader">{year}</span>
                  {monthNames.map((month, monthIndex) => {
                    const value = filteredEvents.filter((event) => event.year === year && event.month === monthIndex).reduce((sum, event) => sum + event.attendees, 0);
                    const tone = value === 0 ? 'empty' : value < 10 ? 'low' : value < 20 ? 'medium' : value < 35 ? 'high' : 'peak';
                    return <span key={month} className={`mobile-heat-cell tone-${tone}`} role="cell" title={`${year} ${month}: ${value} assistències`} aria-label={`${year} ${month}: ${value} assistències`}>{value || ''}</span>;
                  })}
                </div>)}
              </div>
            </div>
          </section>
          <section className="mobile-stats-panel">
            <h2 className="mobile-section-heading"><BarChart3 size={17} className="text-lime-400" /> Més assistència</h2>
            <ol className="mobile-ranking-list">{topEvents.map((event, index) => {
              const max = Math.max(1, topEvents[0]?.attendees || 1);
              return <li key={event.id} className="mobile-ranking-row"><span className="mobile-ranking-index">{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-200">{event.name}</p><span className="mobile-ranking-track"><span style={{ width: `${event.attendees / max * 100}%` }} /></span></div><strong className="text-sm font-black text-lime-400">{event.attendees}</strong></li>;
            })}</ol>
          </section>
          <section className="mobile-stats-panel">
            <h2 className="mobile-section-heading"><Award size={17} className="text-blue-400" /> Esdeveniments per organitzador</h2>
            <div className="mobile-organizer-list">{organizerCounts.map((item) => <div key={item.name} className="mobile-organizer-row"><span className="truncate">{item.name}</span><strong>{item.count}</strong></div>)}</div>
          </section>
        </>}
      </main>

      <nav className="mobile-bottom-nav" aria-label="Navegació principal">
        {TABS.map(({ id, label, Icon }) => <button key={id} type="button" className={`mobile-tab-button ${activeTab === id ? 'active' : ''}`} aria-current={activeTab === id ? 'page' : undefined} onClick={() => setActiveTab(id)}><Icon size={19} /><span>{label}</span></button>)}
      </nav>
    </div>
  );
};

export default MobileExperience;
