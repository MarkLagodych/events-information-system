import { useMemo, useState } from 'react';
import './App.css';

const initialEvents = [
  {
    id: 'EVT-2026-001', title: 'React Brno Meetup', category: 'Vzdělání', subcategory: 'Programování',
    start: '24. 10. 2026, 18:00', end: '24. 10. 2026, 21:00', venue: 'Impact Hub Brno',
    address: 'Cyrilská 7, Brno', capacity: 120, attendees: 87, price: 'Zdarma', status: 'Schváleno',
    organizer: 'Jan Novák', description: 'Večer pro frontend vývojáře: React, TypeScript, testing a networking.',
    emoji: '⚛️', rating: 4.8
  },
  {
    id: 'EVT-2026-002', title: 'Jazz pod hvězdami', category: 'Kultura', subcategory: 'Koncert',
    start: '30. 10. 2026, 19:30', end: '30. 10. 2026, 22:30', venue: 'Letní scéna Výstaviště',
    address: 'Výstaviště 405/1, Praha', capacity: 600, attendees: 421, price: '390–690 Kč', status: 'Schváleno',
    organizer: 'Blue Note Events', description: 'Komorní jazzový koncert se třemi českými kapelami a hostem ze zahraničí.',
    emoji: '🎷', rating: 4.6
  },
  {
    id: 'EVT-2026-003', title: 'AI v praxi pro firmy', category: 'Vzdělání', subcategory: 'Seminář',
    start: '5. 11. 2026, 09:00', end: '5. 11. 2026, 15:30', venue: 'Tech Tower',
    address: 'Koterovská 2827/152, Plzeň', capacity: 80, attendees: 64, price: '1 290 Kč', status: 'Čeká na schválení',
    organizer: 'Digital Future z.s.', description: 'Praktický seminář o využití generativní AI, automatizace a bezpečnosti ve firmách.',
    emoji: '🤖', rating: null
  },
  {
    id: 'EVT-2026-004', title: 'Běh pro park', category: 'Sport', subcategory: 'Běh',
    start: '8. 11. 2026, 10:00', end: '8. 11. 2026, 13:00', venue: 'Lužánky',
    address: 'Lužánecký park, Brno', capacity: null, attendees: 218, price: 'Dobrovolné vstupné', status: 'Schváleno',
    organizer: 'Brno běhá', description: 'Komunitní běh na 5 km a 10 km. Výtěžek podpoří obnovu zeleně v městském parku.',
    emoji: '🏃', rating: 4.9
  },
  {
    id: 'EVT-2026-005', title: 'Debata: Město pro lidi', category: 'Společnost', subcategory: 'Debata',
    start: '12. 11. 2026, 18:00', end: '12. 11. 2026, 20:00', venue: 'Kampus Hybernská',
    address: 'Hybernská 4, Praha', capacity: 150, attendees: 104, price: 'Zdarma', status: 'Schváleno',
    organizer: 'Město 2030', description: 'Veřejná debata o dostupném bydlení, dopravě a kvalitě veřejného prostoru.',
    emoji: '🏙️', rating: null
  }
];

const categoryTree = [
  { name: 'Vzdělání', children: ['Seminář', 'Přednáška', 'Programování', 'Workshop'] },
  { name: 'Kultura', children: ['Koncert', 'Výstava', 'Divadlo'] },
  { name: 'Sport', children: ['Běh', 'Cyklistika', 'Fitness'] },
  { name: 'Společnost', children: ['Setkání', 'Debata', 'Demonstrace'] }
];

const initialVenues = [
  { id: 1, name: 'Impact Hub Brno', address: 'Cyrilská 7, Brno', description: 'Coworkingové a konferenční prostory.', status: 'Schváleno' },
  { id: 2, name: 'Tech Tower', address: 'Koterovská 2827/152, Plzeň', description: 'Moderní technologické centrum.', status: 'Čeká na schválení' },
  { id: 3, name: 'Kampus Hybernská', address: 'Hybernská 4, Praha', description: 'Kulturní a vzdělávací centrum.', status: 'Schváleno' }
];

const initialUsers = [
  { id: 1, name: 'Anna Dvořáková', email: 'anna@example.cz', role: 'Registrovaný uživatel', active: true },
  { id: 2, name: 'Petr Svoboda', email: 'petr@example.cz', role: 'Moderátor', active: true },
  { id: 3, name: 'Lucie Malá', email: 'lucie@example.cz', role: 'Registrovaný uživatel', active: true }
];

const buttonPrimary = 'rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50';
const buttonSecondary = 'rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50';
const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100';
const cardClass = 'rounded-2xl border border-slate-200 bg-white shadow-sm';

export function App() {
  const [page, setPage] = useState('events');
  const [role, setRole] = useState('Neregistrovaný');
  const [events, setEvents] = useState(initialEvents);
  const [venues, setVenues] = useState(initialVenues);
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Všechny');
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [calendarIds, setCalendarIds] = useState(['EVT-2026-001']);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  const isRegistered = role !== 'Neregistrovaný';
  const canModerate = role === 'Moderátor' || role === 'Administrátor';
  const isAdmin = role === 'Administrátor';
  const selectedEvent = events.find((event) => event.id === selectedEventId);

  const visibleEvents = useMemo(() => {
    return events.filter((event) => {
      const text = `${event.title} ${event.category} ${event.subcategory} ${event.venue} ${event.address} ${event.description}`.toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      const matchesCategory = category === 'Všechny' || event.category === category;
      const allowedByStatus = event.status === 'Schváleno' || canModerate;
      return matchesQuery && matchesCategory && allowedByStatus;
    });
  }, [events, query, category, canModerate]);

  function flash(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  }

  function navigate(nextPage) {
    setPage(nextPage);
    setSelectedEventId(null);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function registerForEvent(event) {
    if (!isRegistered) return flash('Pro registraci je nutné přepnout roli na registrovaného uživatele.');
    if (!registeredIds.includes(event.id)) setRegisteredIds((prev) => [...prev, event.id]);
    if (!calendarIds.includes(event.id)) setCalendarIds((prev) => [...prev, event.id]);
    flash('Registrace proběhla úspěšně. Událost je i v osobním kalendáři.');
  }

  function toggleCalendar(id) {
    if (!isRegistered) return flash('Osobní kalendář je dostupný pouze po přihlášení.');
    setCalendarIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }

  function approveEvent(id) {
    setEvents((prev) => prev.map((event) => event.id === id ? { ...event, status: 'Schváleno' } : event));
    flash('Událost byla schválena.');
  }

  function renderPage() {
    if (selectedEvent) {
      return <EventDetail event={selectedEvent} registered={registeredIds.includes(selectedEvent.id)} inCalendar={calendarIds.includes(selectedEvent.id)} onBack={() => setSelectedEventId(null)} onRegister={() => registerForEvent(selectedEvent)} onCalendar={() => toggleCalendar(selectedEvent.id)} />;
    }

    if (page === 'calendar') {
      return <CalendarPage events={events.filter((event) => calendarIds.includes(event.id))} onOpen={setSelectedEventId} />;
    }

    if (page === 'create') {
      return <CreateEventPage venues={venues} onCreate={(data) => {
        const id = `EVT-2026-${String(events.length + 1).padStart(3, '0')}`;
        setEvents((prev) => [{ ...data, id, attendees: 0, rating: null, status: 'Čeká na schválení' }, ...prev]);
        flash('Událost byla vytvořena a odeslána ke schválení.');
        navigate('events');
      }} />;
    }

    if (page === 'moderation') return <ModerationPage events={events} venues={venues} setVenues={setVenues} onApprove={approveEvent} flash={flash} />;
    if (page === 'categories') return <CategoriesPage />;
    if (page === 'users') return <UsersPage users={users} setUsers={setUsers} flash={flash} />;

    return <EventsPage events={visibleEvents} query={query} setQuery={setQuery} category={category} setCategory={setCategory} onOpen={setSelectedEventId} onRegister={registerForEvent} registeredIds={registeredIds} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {notice && (
        <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-2xl">
          ✓ {notice}
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button onClick={() => navigate('events')} className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">E</span>
            Eventis
          </button>

          <nav className="hidden items-center gap-1 lg:flex">
            <NavButton active={page === 'events'} onClick={() => navigate('events')}>Události</NavButton>
            {isRegistered && <NavButton active={page === 'calendar'} onClick={() => navigate('calendar')}>Můj kalendář</NavButton>}
            {isRegistered && <NavButton active={page === 'create'} onClick={() => navigate('create')}>Vytvořit událost</NavButton>}
            {canModerate && <NavButton active={page === 'moderation'} onClick={() => navigate('moderation')}>Moderace</NavButton>}
            {canModerate && <NavButton active={page === 'categories'} onClick={() => navigate('categories')}>Kategorie</NavButton>}
            {isAdmin && <NavButton active={page === 'users'} onClick={() => navigate('users')}>Uživatelé</NavButton>}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Role</span>
            <select value={role} onChange={(e) => { setRole(e.target.value); navigate('events'); }} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-emerald-500">
              <option>Neregistrovaný</option>
              <option>Registrovaný uživatel</option>
              <option>Moderátor</option>
              <option>Administrátor</option>
            </select>
          </div>

          <button onClick={() => setMobileMenu((v) => !v)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold lg:hidden">Menu</button>
        </div>

        {mobileMenu && (
          <div className="border-t border-slate-200 bg-white px-4 py-6 lg:hidden">
            <div className="grid gap-4">
              <MobileNav onClick={() => navigate('events')}>Události</MobileNav>
              {isRegistered && <MobileNav onClick={() => navigate('calendar')}>Můj kalendář</MobileNav>}
              {isRegistered && <MobileNav onClick={() => navigate('create')}>Vytvořit událost</MobileNav>}
              {canModerate && <MobileNav onClick={() => navigate('moderation')}>Moderace</MobileNav>}
              {canModerate && <MobileNav onClick={() => navigate('categories')}>Kategorie</MobileNav>}
              {isAdmin && <MobileNav onClick={() => navigate('users')}>Uživatelé</MobileNav>}
              <select value={role} onChange={(e) => { setRole(e.target.value); navigate('events'); }} className={`${inputClass} mt-2`}>
            <option>Neregistrovaný</option>
            <option>Registrovaný uživatel</option>
            <option>Moderátor</option>
            <option>Administrátor</option>
              </select>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{renderPage()}</main>

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>Eventis · informační systém pro správu událostí</p>
          <p>React + Tailwind CSS · školní prototyp</p>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, children }) {
  return <button onClick={onClick} className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${active ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>{children}</button>;
}

function MobileNav({ onClick, children }) {
  return <button onClick={onClick} className="rounded-xl bg-slate-50 px-4 py-3 text-left font-semibold text-slate-700">{children}</button>;
}

function SectionHeading({ eyebrow, title, text, action }) {
  return (
    <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-emerald-600">{eyebrow}</p>}
        <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        {text && <p className="mt-2 max-w-3xl text-slate-600">{text}</p>}
      </div>
      {action}
    </div>
  );
}

function EventsPage({ events, query, setQuery, category, setCategory, onOpen, onRegister, registeredIds }) {
  return (
    <>
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-violet-600 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
        <div className="max-w-3xl">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">Objevuj. Pořádej. Setkávej se.</span>
          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">Události na jednom místě</h1>
          <p className="mt-4 max-w-2xl text-lg text-emerald-100">Vyhledej akci podle názvu, místa nebo kategorie a přidej si ji do osobního kalendáře.</p>
        </div>
      </section>

      <section className={`relative -mt-5 mx-3 p-4 sm:mx-8 sm:p-5 ${cardClass}`}>
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <input value={query} onChange={(e) => setQuery(e.target.value)} className={inputClass} placeholder="Hledat koncert, seminář, místo..." />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            <option>Všechny</option>
            {categoryTree.map((item) => <option key={item.name}>{item.name}</option>)}
          </select>
        </div>
      </section>

      <div className="mt-10 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black">Nadcházející události</h2>
          <p className="mt-1 text-sm text-slate-500">Nalezeno {events.length} událostí</p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => (
          <article key={event.id} className={`${cardClass} flex overflow-hidden flex-col transition hover:-translate-y-1 hover:shadow-lg`}>
            <button onClick={() => onOpen(event.id)} className="grid h-40 place-items-center bg-gradient-to-br from-slate-100 to-emerald-100 text-6xl">{event.emoji}</button>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{event.category} · {event.subcategory}</span>
                {event.rating && <span className="text-sm font-bold text-amber-600">★ {event.rating}</span>}
              </div>
              <button onClick={() => onOpen(event.id)} className="mt-4 text-left text-xl font-black leading-tight hover:text-emerald-700">{event.title}</button>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p>📅 {event.start}</p>
                <p>📍 {event.venue}, {event.address}</p>
                <p>👥 {event.capacity ? `${event.attendees} / ${event.capacity}` : `${event.attendees} · neomezená kapacita`}</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <strong className="text-sm text-slate-900">{event.price}</strong>
                <button disabled={registeredIds.includes(event.id)} onClick={() => onRegister(event)} className={buttonPrimary}>{registeredIds.includes(event.id) ? 'Registrován' : 'Registrovat se'}</button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {events.length === 0 && <div className={`mt-6 p-10 text-center ${cardClass}`}><p className="text-lg font-bold">Žádné události neodpovídají filtru.</p></div>}
    </>
  );
}

function EventDetail({ event, registered, inCalendar, onBack, onRegister, onCalendar }) {
  const fill = event.capacity ? Math.min(100, Math.round(event.attendees / event.capacity * 100)) : 30;
  return (
    <div>
      <button onClick={onBack} className="mb-5 font-semibold text-emerald-700 hover:underline">← Zpět na události</button>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className={`${cardClass} overflow-hidden`}>
          <div className="grid min-h-64 place-items-center bg-gradient-to-br from-emerald-100 via-violet-50 to-slate-100 text-8xl">{event.emoji}</div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{event.category}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{event.subcategory}</span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{event.status}</span>
            </div>
            <h1 className="mt-4 text-3xl font-black sm:text-4xl">{event.title}</h1>
            <p className="mt-5 leading-7 text-slate-600">{event.description}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <Info title="Začátek" value={event.start} />
              <Info title="Konec" value={event.end} />
              <Info title="Místo" value={event.venue} />
              <Info title="Adresa" value={event.address} />
              <Info title="Pořadatel" value={event.organizer} />
              <Info title="Vstupné" value={event.price} />
            </div>
          </div>
        </section>

        <aside className="space-y-5">
          <div className={`${cardClass} p-6`}>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-400">Kapacita</p>
            <p className="mt-2 text-3xl font-black">{event.attendees}{event.capacity ? ` / ${event.capacity}` : ''}</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${fill}%` }} /></div>
            <p className="mt-2 text-sm text-slate-500">{event.capacity ? `${Math.max(0, event.capacity - event.attendees)} volných míst` : 'Kapacita není omezena'}</p>
          </div>
          <div className={`${cardClass} space-y-3 p-6`}>
            <button onClick={onRegister} disabled={registered} className={`${buttonPrimary} w-full`}>{registered ? 'Již jste registrován/a' : 'Registrovat se na událost'}</button>
            <button onClick={onCalendar} className={`${buttonSecondary} w-full`}>{inCalendar ? 'Odebrat z kalendáře' : 'Přidat do kalendáře'}</button>
          </div>
          <div className={`${cardClass} p-6`}>
            <h3 className="font-black">Komentáře a hodnocení</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">Po skončení události zde mohou registrovaní účastníci přidat hodnocení a komentář. Moderátor může nevhodné komentáře odstranit.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Info({ title, value }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{title}</p><p className="mt-1 font-semibold text-slate-800">{value}</p></div>;
}

function CalendarPage({ events, onOpen }) {
  return (
    <>
      <SectionHeading eyebrow="Osobní přehled" title="Můj kalendář" text="Události, na které jste se registrovali nebo jste si je ručně přidali." action={null} />
      <div className="grid gap-4">
        {events.map((event) => (
          <button key={event.id} onClick={() => onOpen(event.id)} className={`${cardClass} flex items-center gap-4 p-5 text-left transition hover:border-emerald-300 hover:shadow-md`}>
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-3xl">{event.emoji}</div>
            <div className="min-w-0 flex-1"><h3 className="font-black">{event.title}</h3><p className="mt-1 text-sm text-slate-500">{event.start} · {event.venue}</p></div>
            <span className="hidden font-bold text-emerald-600 sm:inline">Detail →</span>
          </button>
        ))}
        {events.length === 0 && <div className={`${cardClass} p-10 text-center text-slate-500`}>V kalendáři zatím nejsou žádné události.</div>}
      </div>
      <div className="mt-6 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-800">
        <strong>Možné rozšíření:</strong> export nebo synchronizace s Google Calendar.
      </div>
    </>
  );
}

function CreateEventPage({ venues, onCreate }) {
  const [form, setForm] = useState({
    title: '', category: 'Vzdělání', subcategory: 'Seminář', start: '', end: '', venue: venues[0]?.name || '', address: venues[0]?.address || '', capacity: 100, price: 'Zdarma', organizer: 'Přihlášený uživatel', description: '', emoji: '🎫'
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const selectedVenue = venues.find((venue) => venue.name === form.venue);

  return (
    <>
      <SectionHeading eyebrow="Správce události" title="Vytvořit novou událost" text="Po uložení bude událost odeslána moderátorovi ke schválení." action={null} />
      <form onSubmit={(e) => { e.preventDefault(); onCreate({ ...form, address: selectedVenue?.address || form.address, capacity: form.capacity ? Number(form.capacity) : null }); }} className={`${cardClass} p-6 sm:p-8`}>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Název události"><input required value={form.title} onChange={(e) => set('title', e.target.value)} className={inputClass} placeholder="Např. Frontend meetup" /></Field>
          <Field label="Pořadatel"><input value={form.organizer} onChange={(e) => set('organizer', e.target.value)} className={inputClass} /></Field>
          <Field label="Kategorie"><select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>{categoryTree.map((item) => <option key={item.name}>{item.name}</option>)}</select></Field>
          <Field label="Podkategorie"><input value={form.subcategory} onChange={(e) => set('subcategory', e.target.value)} className={inputClass} /></Field>
          <Field label="Datum a čas od"><input type="datetime-local" required value={form.start} onChange={(e) => set('start', e.target.value)} className={inputClass} /></Field>
          <Field label="Datum a čas do"><input type="datetime-local" required value={form.end} onChange={(e) => set('end', e.target.value)} className={inputClass} /></Field>
          <Field label="Místo konání"><select value={form.venue} onChange={(e) => set('venue', e.target.value)} className={inputClass}>{venues.filter((v) => v.status === 'Schváleno').map((venue) => <option key={venue.id}>{venue.name}</option>)}</select></Field>
          <Field label="Kapacita"><input type="number" min="0" value={form.capacity} onChange={(e) => set('capacity', e.target.value)} className={inputClass} placeholder="Nechte prázdné pro neomezenou" /></Field>
          <Field label="Vstupné"><input value={form.price} onChange={(e) => set('price', e.target.value)} className={inputClass} placeholder="Zdarma / 250 Kč / VIP 500 Kč" /></Field>
          <Field label="Ikona"><input value={form.emoji} onChange={(e) => set('emoji', e.target.value)} className={inputClass} /></Field>
          <div className="md:col-span-2"><Field label="Popis"><textarea required value={form.description} onChange={(e) => set('description', e.target.value)} className={`${inputClass} min-h-32`} placeholder="Popište program a důležité informace..." /></Field></div>
        </div>
        <div className="mt-7 flex flex-wrap gap-3"><button className={buttonPrimary}>Uložit a poslat ke schválení</button><button type="button" className={buttonSecondary}>Navrhnout nové místo</button><button type="button" className={buttonSecondary}>Navrhnout kategorii</button></div>
      </form>
    </>
  );
}

function Field({ label, children }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>{children}</label>;
}

function ModerationPage({ events, venues, setVenues, onApprove, flash }) {
  const pendingEvents = events.filter((event) => event.status !== 'Schváleno');
  return (
    <>
      <SectionHeading eyebrow="Moderátor" title="Moderace systému" text="Schvalování událostí a míst konání. Moderátor může také spravovat kategorie a komentáře." action={null} />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${cardClass} p-6`}>
          <h2 className="text-xl font-black">Události ke schválení</h2>
          <div className="mt-4 space-y-3">
            {pendingEvents.map((event) => <div key={event.id} className="rounded-2xl bg-slate-50 p-4"><div className="flex gap-3"><span className="text-3xl">{event.emoji}</span><div className="flex-1"><h3 className="font-black">{event.title}</h3><p className="mt-1 text-sm text-slate-500">{event.organizer} · {event.start}</p></div></div><div className="mt-4 flex gap-2"><button onClick={() => onApprove(event.id)} className={buttonPrimary}>Schválit</button><button onClick={() => flash('Událost byla vrácena pořadateli k úpravě.')} className={buttonSecondary}>Vrátit k úpravě</button></div></div>)}
            {pendingEvents.length === 0 && <p className="mt-4 text-sm text-slate-500">Žádné čekající události.</p>}
          </div>
        </section>

        <section className={`${cardClass} p-6`}>
          <h2 className="text-xl font-black">Místa konání</h2>
          <div className="mt-4 space-y-3">
            {venues.map((venue) => <div key={venue.id} className="rounded-2xl bg-slate-50 p-4"><div className="flex items-start justify-between gap-4"><div><h3 className="font-black">{venue.name}</h3><p className="mt-1 text-sm text-slate-500">{venue.address}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${venue.status === 'Schváleno' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{venue.status}</span></div>{venue.status !== 'Schváleno' && <button onClick={() => { setVenues((prev) => prev.map((v) => v.id === venue.id ? { ...v, status: 'Schváleno' } : v)); flash('Místo bylo schváleno.'); }} className={`${buttonPrimary} mt-4`}>Schválit místo</button>}</div>)}
          </div>
        </section>
      </div>
    </>
  );
}

function CategoriesPage() {
  return (
    <>
      <SectionHeading eyebrow="Moderátor" title="Kategorie událostí" text="Hierarchická struktura usnadňuje uživatelům vyhledávání relevantních akcí." action={<button className={buttonPrimary}>+ Přidat kategorii</button>} />
      <div className="grid gap-5 md:grid-cols-2">
        {categoryTree.map((category) => <div key={category.name} className={`${cardClass} p-6`}><h2 className="text-xl font-black">{category.name}</h2><div className="mt-4 flex flex-wrap gap-2">{category.children.map((child) => <span key={child} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">↳ {child}</span>)}</div><div className="mt-5 flex gap-2"><button className={buttonSecondary}>Upravit</button><button className={buttonSecondary}>Přidat podkategorii</button></div></div>)}
      </div>
    </>
  );
}

function UsersPage({ users, setUsers, flash }) {
  return (
    <>
      <SectionHeading eyebrow="Administrátor" title="Správa uživatelů" text="Administrátor má zároveň všechna oprávnění moderátora a registrovaného uživatele." action={<button className={buttonPrimary}>+ Přidat uživatele</button>} />
      <div className={`${cardClass} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Uživatel</th><th className="px-5 py-4">E-mail</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Stav</th><th className="px-5 py-4">Akce</th></tr></thead>
            <tbody className="divide-y divide-slate-200">{users.map((user) => <tr key={user.id}><td className="px-5 py-4 font-bold">{user.name}</td><td className="px-5 py-4 text-slate-500">{user.email}</td><td className="px-5 py-4"><select value={user.role} onChange={(e) => setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, role: e.target.value } : u))} className="rounded-lg border border-slate-300 px-2 py-1.5"><option>Registrovaný uživatel</option><option>Moderátor</option><option>Administrátor</option></select></td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{user.active ? 'Aktivní' : 'Blokovaný'}</span></td><td className="px-5 py-4"><button onClick={() => { setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, active: !u.active } : u)); flash(user.active ? 'Uživatel byl zablokován.' : 'Uživatel byl aktivován.'); }} className={buttonSecondary}>{user.active ? 'Blokovat' : 'Aktivovat'}</button></td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </>
  );
}