export type EventType = 'Meeting' | 'Social' | 'Workshop'
export type AttendeeStatus = 'accepted' | 'pending' | 'declined'
export type RsvpState = 'going' | 'maybe' | 'none'

export interface EventAttendee {
  id: string
  name: string
  email: string
  avatarColor: string
  status: AttendeeStatus
}

export interface EventAgendaItem {
  time: string
  title: string
  description: string
}

export interface ViperEvent {
  id: string
  title: string
  type: EventType
  description: string
  dateLabel: string
  monthShort: string
  dayNumber: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  timeRange: string
  location: string
  isVirtual: boolean
  virtualLink?: string
  maxAttendees?: number | null
  organizer: string
  notes?: string
  status: 'Confirmed' | 'Cancelled'
  rsvp: RsvpState
  starred: boolean
  agenda: EventAgendaItem[]
  attendees: EventAttendee[]
}

const AVATAR_COLORS = ['#10b981', '#8b5cf6', '#f97316', '#3b82f6', '#ec4899', '#14b8a6', '#6366f1']

function makeInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function createInitialEvents(): ViperEvent[] {
  return [
    {
      id: 'q3-planning-workshop',
      title: 'Q3 Planning Workshop',
      type: 'Workshop',
      description:
        'Quarterly planning session to review goals, set OKRs, and align on priorities for Q3.',
      dateLabel: 'August 20, 2026',
      monthShort: 'AUG',
      dayNumber: '20',
      startDate: '2026-08-20',
      endDate: '2026-08-20',
      startTime: '14:00',
      endTime: '17:00',
      timeRange: '2:00 PM - 5:00 PM',
      location: 'Conference Room A, 3rd Floor',
      isVirtual: false,
      virtualLink: 'For hybrid attendees — link will be shared 1 hour before the event.',
      maxAttendees: null,
      organizer: 'events@company.com',
      notes: "Please come prepared with your team's progress reports and proposals.",
      status: 'Confirmed',
      rsvp: 'going',
      starred: false,
      agenda: [
        {
          time: '1:30 PM',
          title: 'Arrival & coffee',
          description: 'Grab a coffee and settle in, materials are on the tables.',
        },
        {
          time: '2:00 PM',
          title: 'Welcome & recap',
          description: "Kickoff, last quarter recap, and what's changed since.",
        },
        {
          time: '2:30 PM',
          title: 'OKR deep dive',
          description: 'Review the proposed OKRs for each team in breakout groups.',
        },
        {
          time: '3:30 PM',
          title: 'Prioritization exercise',
          description: 'Vote and align on top priorities for the quarter.',
        },
        {
          time: '4:30 PM',
          title: 'Wrap-up & next steps',
          description: 'Summarize decisions and assign owners and deadlines.',
        },
      ],
      attendees: [
        {
          id: 'att-1',
          name: 'Sarah Chen',
          email: 'sarah@company.com',
          avatarColor: '#10b981',
          status: 'accepted',
        },
        {
          id: 'att-2',
          name: 'Mike Johnson',
          email: 'mike@company.com',
          avatarColor: '#8b5cf6',
          status: 'accepted',
        },
        {
          id: 'att-3',
          name: 'Emma Davis',
          email: 'emma@company.com',
          avatarColor: '#f97316',
          status: 'accepted',
        },
        {
          id: 'att-4',
          name: 'James Wilson',
          email: 'james@company.com',
          avatarColor: '#3b82f6',
          status: 'pending',
        },
        {
          id: 'att-5',
          name: 'Lisa Park',
          email: 'lisa@company.com',
          avatarColor: '#ec4899',
          status: 'pending',
        },
        {
          id: 'att-6',
          name: 'David Kim',
          email: 'david@company.com',
          avatarColor: '#14b8a6',
          status: 'declined',
        },
        {
          id: 'att-7',
          name: 'Nina Gupta',
          email: 'nina@company.com',
          avatarColor: '#6366f1',
          status: 'declined',
        },
      ],
    },
    {
      id: 'product-launch-party',
      title: 'Product Launch Party',
      type: 'Social',
      description:
        'Celebrate the launch of our latest product with the full team. Drinks and refreshments provided.',
      dateLabel: 'August 25, 2026',
      monthShort: 'AUG',
      dayNumber: '25',
      startDate: '2026-08-25',
      endDate: '2026-08-25',
      startTime: '18:00',
      endTime: '21:00',
      timeRange: '6:00 PM - 9:00 PM',
      location: 'Main Hall, 1st Floor',
      isVirtual: false,
      maxAttendees: 80,
      organizer: 'events@company.com',
      notes: 'Plus-ones are welcome. Check in at the reception desk.',
      status: 'Confirmed',
      rsvp: 'none',
      starred: true,
      agenda: [
        {
          time: '6:00 PM',
          title: 'Doors open & cocktails',
          description: 'Welcome drinks and music.',
        },
        {
          time: '7:00 PM',
          title: 'Launch toast',
          description: 'Short remarks from the product team.',
        },
        {
          time: '7:30 PM',
          title: 'Dinner & networking',
          description: 'Buffet and live demo booths.',
        },
      ],
      attendees: [
        {
          id: 'att-8',
          name: 'Sarah Chen',
          email: 'sarah@company.com',
          avatarColor: '#10b981',
          status: 'accepted',
        },
        {
          id: 'att-9',
          name: 'Mike Johnson',
          email: 'mike@company.com',
          avatarColor: '#8b5cf6',
          status: 'accepted',
        },
        {
          id: 'att-10',
          name: 'Emma Davis',
          email: 'emma@company.com',
          avatarColor: '#f97316',
          status: 'accepted',
        },
        {
          id: 'att-11',
          name: 'James Wilson',
          email: 'james@company.com',
          avatarColor: '#3b82f6',
          status: 'pending',
        },
      ],
    },
    {
      id: 'tech-talk-ai-in-production',
      title: 'Tech Talk: AI in Production',
      type: 'Workshop',
      description:
        'Engineering deep-dive on running LLMs in production at scale, with live demos and Q&A.',
      dateLabel: 'August 28, 2026',
      monthShort: 'AUG',
      dayNumber: '28',
      startDate: '2026-08-28',
      endDate: '2026-08-28',
      startTime: '11:00',
      endTime: '12:30',
      timeRange: '11:00 AM - 12:30 PM',
      location: 'Auditorium',
      isVirtual: false,
      maxAttendees: 120,
      organizer: 'engineering@company.com',
      notes: 'Recording will be shared in the #eng-talks channel.',
      status: 'Confirmed',
      rsvp: 'going',
      starred: false,
      agenda: [
        {
          time: '11:00 AM',
          title: 'Architecture overview',
          description: 'Latency budgets, caching, and routing.',
        },
        {
          time: '11:45 AM',
          title: 'Live evaluation demo',
          description: 'Automated eval pipelines in CI.',
        },
        { time: '12:15 PM', title: 'Q&A', description: 'Open floor questions.' },
      ],
      attendees: [
        {
          id: 'att-12',
          name: 'David Kim',
          email: 'david@company.com',
          avatarColor: '#14b8a6',
          status: 'accepted',
        },
        {
          id: 'att-13',
          name: 'Nina Gupta',
          email: 'nina@company.com',
          avatarColor: '#6366f1',
          status: 'accepted',
        },
        {
          id: 'att-14',
          name: 'Sarah Chen',
          email: 'sarah@company.com',
          avatarColor: '#10b981',
          status: 'accepted',
        },
        {
          id: 'att-15',
          name: 'Lisa Park',
          email: 'lisa@company.com',
          avatarColor: '#ec4899',
          status: 'accepted',
        },
      ],
    },
    {
      id: 'team-building-activity',
      title: 'Team Building Activity',
      type: 'Social',
      description:
        'Outdoor games, lunch, and a friendly competition to close out the sprint. Family friendly.',
      dateLabel: 'September 02, 2026',
      monthShort: 'SEP',
      dayNumber: '02',
      startDate: '2026-09-02',
      endDate: '2026-09-02',
      startTime: '10:00',
      endTime: '13:00',
      timeRange: '10:00 AM - 1:00 PM',
      location: 'Outdoor Area, Roof Garden',
      isVirtual: false,
      maxAttendees: null,
      organizer: 'people@company.com',
      status: 'Confirmed',
      rsvp: 'none',
      starred: false,
      agenda: [
        { time: '10:00 AM', title: 'Team bracket draw', description: 'Form mixed squads.' },
        { time: '10:30 AM', title: 'Lawn games', description: 'Trivia, relay, and table tennis.' },
        { time: '12:00 PM', title: 'Rooftop lunch', description: 'Catered tacos and cold drinks.' },
      ],
      attendees: [
        {
          id: 'att-16',
          name: 'Emma Davis',
          email: 'emma@company.com',
          avatarColor: '#f97316',
          status: 'accepted',
        },
        {
          id: 'att-17',
          name: 'Mike Johnson',
          email: 'mike@company.com',
          avatarColor: '#8b5cf6',
          status: 'accepted',
        },
        {
          id: 'att-18',
          name: 'James Wilson',
          email: 'james@company.com',
          avatarColor: '#3b82f6',
          status: 'accepted',
        },
      ],
    },
    {
      id: 'sprint-review-and-demo',
      title: 'Sprint Review & Demo',
      type: 'Meeting',
      description:
        'Walk through everything shipped this sprint, review the roadmap, and gather feedback.',
      dateLabel: 'September 05, 2026',
      monthShort: 'SEP',
      dayNumber: '05',
      startDate: '2026-09-05',
      endDate: '2026-09-05',
      startTime: '14:00',
      endTime: '16:00',
      timeRange: '2:00 PM - 4:00 PM',
      location: 'Virtual - Google Meet',
      isVirtual: true,
      virtualLink: 'https://meet.google.com/viper-sprint-demo',
      maxAttendees: null,
      organizer: 'product@company.com',
      status: 'Confirmed',
      rsvp: 'none',
      starred: false,
      agenda: [
        { time: '2:00 PM', title: 'Sprint metrics', description: 'Velocity and release health.' },
        {
          time: '2:20 PM',
          title: 'Feature demos',
          description: 'Live walkthroughs from each squad.',
        },
        { time: '3:30 PM', title: 'Roadmap alignment', description: 'Upcoming sprint priorities.' },
      ],
      attendees: [
        {
          id: 'att-19',
          name: 'Sarah Chen',
          email: 'sarah@company.com',
          avatarColor: '#10b981',
          status: 'accepted',
        },
        {
          id: 'att-20',
          name: 'David Kim',
          email: 'david@company.com',
          avatarColor: '#14b8a6',
          status: 'accepted',
        },
        {
          id: 'att-21',
          name: 'Nina Gupta',
          email: 'nina@company.com',
          avatarColor: '#6366f1',
          status: 'accepted',
        },
      ],
    },
    {
      id: 'design-system-workshop',
      title: 'Design System Workshop',
      type: 'Workshop',
      description:
        'Hands-on session to refresh tokens, components, and documentation for the design system.',
      dateLabel: 'September 10, 2026',
      monthShort: 'SEP',
      dayNumber: '10',
      startDate: '2026-09-10',
      endDate: '2026-09-10',
      startTime: '13:00',
      endTime: '16:00',
      timeRange: '1:00 PM - 4:00 PM',
      location: 'Design Lab, 2nd Floor',
      isVirtual: false,
      maxAttendees: 24,
      organizer: 'design@company.com',
      status: 'Confirmed',
      rsvp: 'none',
      starred: false,
      agenda: [
        {
          time: '1:00 PM',
          title: 'Token audit',
          description: 'Review color, radius, and spacing scales.',
        },
        {
          time: '2:15 PM',
          title: 'Component pairing',
          description: 'Align Figma variants with Vue props.',
        },
        {
          time: '3:30 PM',
          title: 'Docs & handoff',
          description: 'Publish updated usage guidelines.',
        },
      ],
      attendees: [
        {
          id: 'att-22',
          name: 'Lisa Park',
          email: 'lisa@company.com',
          avatarColor: '#ec4899',
          status: 'accepted',
        },
        {
          id: 'att-23',
          name: 'Emma Davis',
          email: 'emma@company.com',
          avatarColor: '#f97316',
          status: 'accepted',
        },
        {
          id: 'att-24',
          name: 'Mike Johnson',
          email: 'mike@company.com',
          avatarColor: '#8b5cf6',
          status: 'accepted',
        },
        {
          id: 'att-25',
          name: 'Sarah Chen',
          email: 'sarah@company.com',
          avatarColor: '#10b981',
          status: 'accepted',
        },
      ],
    },
  ]
}

function formatDateParts(dateStr: string) {
  if (!dateStr) {
    return {
      dateLabel: 'TBD',
      monthShort: 'TBD',
      dayNumber: '--',
    }
  }
  const date = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(date.getTime())) {
    return { dateLabel: dateStr, monthShort: 'EVT', dayNumber: '--' }
  }
  return {
    dateLabel: date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    monthShort: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    dayNumber: String(date.getDate()).padStart(2, '0'),
  }
}

function formatTime12h(timeStr: string): string {
  if (!timeStr) return ''
  const [hStr, mStr] = timeStr.split(':')
  const h = Number(hStr)
  const m = Number(mStr ?? 0)
  if (Number.isNaN(h)) return timeStr
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

export function useEvents() {
  const events = useState<ViperEvent[]>('viper-events', createInitialEvents)

  function getEventById(id: string): ViperEvent | undefined {
    return events.value.find((e) => e.id === id) ?? events.value[0]
  }

  function toggleStar(id: string) {
    const ev = events.value.find((e) => e.id === id)
    if (ev) ev.starred = !ev.starred
  }

  function setRsvp(id: string, state: RsvpState) {
    const ev = events.value.find((e) => e.id === id)
    if (ev) ev.rsvp = ev.rsvp === state ? 'none' : state
  }

  function cancelEvent(id: string) {
    const ev = events.value.find((e) => e.id === id)
    if (ev) ev.status = ev.status === 'Cancelled' ? 'Confirmed' : 'Cancelled'
  }

  function inviteAttendee(id: string, email: string) {
    const ev = events.value.find((e) => e.id === id)
    const trimmed = email.trim().toLowerCase()
    if (!ev || !trimmed) return false
    if (ev.attendees.some((a) => a.email.toLowerCase() === trimmed)) return false

    const rawName = trimmed.split('@')[0] ?? 'Guest'
    const name = rawName
      .split(/[._-]/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ')

    ev.attendees.push({
      id: `att-${Date.now()}`,
      name: name || trimmed,
      email: trimmed,
      avatarColor: AVATAR_COLORS[ev.attendees.length % AVATAR_COLORS.length]!,
      status: 'pending',
    })
    return true
  }

  function createEvent(payload: {
    title: string
    type: EventType
    startDate: string
    endDate: string
    startTime: string
    endTime: string
    location: string
    isVirtual: boolean
    maxAttendees?: number | null
    description: string
    guests: string[]
  }): ViperEvent {
    const slugBase = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const id = `${slugBase || 'event'}-${Date.now().toString().slice(-4)}`
    const { dateLabel, monthShort, dayNumber } = formatDateParts(payload.startDate)
    const startFmt = formatTime12h(payload.startTime)
    const endFmt = formatTime12h(payload.endTime)
    const timeRange =
      startFmt && endFmt ? `${startFmt} - ${endFmt}` : startFmt || endFmt || 'All day'

    const attendees: EventAttendee[] = payload.guests.map((email, idx) => {
      const rawName = email.split('@')[0] ?? 'Guest'
      const name = rawName
        .split(/[._-]/)
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ')
      return {
        id: `att-${Date.now()}-${idx}`,
        name: name || email,
        email,
        avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length]!,
        status: 'pending',
      }
    })

    const newEvent: ViperEvent = {
      id,
      title: payload.title.trim(),
      type: payload.type,
      description: payload.description.trim() || 'No description provided.',
      dateLabel,
      monthShort,
      dayNumber,
      startDate: payload.startDate,
      endDate: payload.endDate || payload.startDate,
      startTime: payload.startTime,
      endTime: payload.endTime,
      timeRange,
      location: payload.location.trim() || (payload.isVirtual ? 'Virtual - Video Link' : 'TBD'),
      isVirtual: payload.isVirtual,
      virtualLink: payload.isVirtual ? 'https://meet.google.com/new' : undefined,
      maxAttendees: payload.maxAttendees ?? null,
      organizer: 'events@company.com',
      status: 'Confirmed',
      rsvp: 'going',
      starred: false,
      agenda: [],
      attendees,
    }

    events.value.unshift(newEvent)
    return newEvent
  }

  return {
    events,
    getEventById,
    toggleStar,
    setRsvp,
    cancelEvent,
    inviteAttendee,
    createEvent,
    makeInitials,
  }
}
