// ══════════════════════════════════════════════════════════════════
// SEED DATA — Users, Workspaces, Initial App State
// ══════════════════════════════════════════════════════════════════

const now      = () => new Date().toISOString();
const daysAgo  = (n) => new Date(Date.now() - n * 86400000).toISOString();
const daysFrom = (n) => new Date(Date.now() + n * 86400000).toISOString();

export const USERS_SEED = [
  { id:"user_001", name:"Alex Chen",    email:"alex@ops.io",    avatar:"AC", role:"admin",  title:"Founder & CEO"    },
  { id:"user_002", name:"Sarah Kim",    email:"sarah@ops.io",   avatar:"SK", role:"member", title:"Head of Design"   },
  { id:"user_003", name:"Marcus Lee",   email:"marcus@ops.io",  avatar:"ML", role:"member", title:"Lead Engineer"    },
  { id:"user_004", name:"Jin Park",     email:"jin@ops.io",     avatar:"JP", role:"member", title:"Backend Engineer" },
  { id:"user_005", name:"Priya Sharma", email:"priya@ops.io",   avatar:"PS", role:"member", title:"Growth Lead"      },
];

export const WS_SEED = [
  {
    id:"ws_001", name:"StartupFoundry", color:"cyan",
    description:"Main startup ops", ownerId:"user_001",
    members:["user_001","user_002","user_003","user_004","user_005"],
    createdAt: new Date().toISOString(),
  },
];

// Mutable global reference — mutated at runtime when user/workspace changes
export const ME = {
  id: "user_001", name: "Alex Chen", email: "alex@ops.io",
  avatar: "AC", role: "Founder & CEO", workspace: "StartupFoundry",
  workspaces: ["StartupFoundry"],
};

export const SEED = {
  meetings: [
    { id:"m1", title:"Product Roadmap Q2",  date:daysFrom(0.04), link:"https://meet.google.com/abc-defg-hij", participants:["Alex Chen","Sarah Kim","Marcus Lee"],  status:"upcoming",  transcript:"", summary:"", actionItems:[], memo:null, personalNotes:[] },
    { id:"m2", title:"Investor Sync",        date:daysFrom(1),    link:"https://zoom.us/j/123456789",         participants:["Alex Chen","Priya Sharma"],            status:"upcoming",  transcript:"", summary:"", actionItems:[], memo:null, personalNotes:[] },
    { id:"m3", title:"Engineering Standup",  date:daysAgo(1),     link:"https://meet.google.com/xyz-uvwx-yz",  participants:["Alex Chen","Marcus Lee","Jin Park"],   status:"completed",
      transcript:"Alex: Good morning everyone. Updates please. Marcus: Auth module is done, pushed to staging yesterday. Found a token refresh issue on mobile — failing on background re-auth. Jin: I hit the same bug last sprint. I can pair with Marcus today. Alex: Perfect. Jin: Notification service is 80% done, targeting Thursday for PR. Alex: Nice. Any blockers? Marcus: Need design sign-off on the onboarding flow redesign. Alex: I'll get Sarah to review today. Jin: All good on my end. Alex: Great standup — let's ship it.",
      summary:"Auth module done, mobile token refresh bug identified, notification service on track.", actionItems:[{id:"ai1",text:"Marcus & Jin pair on token refresh",assignee:"Marcus Lee",priority:"high",done:false},{id:"ai2",text:"Get design sign-off from Sarah",assignee:"Alex Chen",priority:"medium",done:true}], memo:null, personalNotes:[] },
  ],

  tasks: [
    { id:"t1", title:"Review Q2 roadmap deck",      project:"Product",     assignee:"Alex Chen",  priority:"high",   status:"in_progress", due:daysFrom(2),  tags:["product"],      source:"manual", createdAt:daysAgo(1) },
    { id:"t2", title:"Fix mobile token refresh bug", project:"Engineering", assignee:"Marcus Lee", priority:"high",   status:"in_progress", due:daysFrom(1),  tags:["bug","auth"],   source:"ai",     createdAt:daysAgo(1) },
    { id:"t3", title:"Notification service impl",    project:"Engineering", assignee:"Jin Park",   priority:"medium", status:"todo",         due:daysFrom(3),  tags:["feature"],      source:"manual", createdAt:daysAgo(2) },
    { id:"t4", title:"Update investor deck",         project:"Growth",      assignee:"Alex Chen",  priority:"high",   status:"todo",         due:daysFrom(5),  tags:["fundraising"],  source:"manual", createdAt:daysAgo(0.5) },
    { id:"t5", title:"Design onboarding flow v2",    project:"Design",      assignee:"Sarah Kim",  priority:"medium", status:"review",       due:daysFrom(1),  tags:["design","ux"],  source:"manual", createdAt:daysAgo(1) },
  ],

  todos: {
    personal: [
      { id:"td1", title:"Prepare Series A pitch narrative",  desc:"Growth story and burn rate",      priority:"high",   due:daysFrom(2),  completed:false, completedAt:null, source:"manual", createdAt:daysAgo(0.5), tags:["fundraising"] },
      { id:"td2", title:"Review product analytics dashboard", desc:"Check weekly retention metrics", priority:"medium", due:daysFrom(1),  completed:false, completedAt:null, source:"manual", createdAt:daysAgo(1),   tags:["product"]     },
      { id:"td3", title:"Call with lawyer re: IP clauses",    desc:"",                               priority:"high",   due:daysFrom(3),  completed:false, completedAt:null, source:"manual", createdAt:daysAgo(2),   tags:["legal"]       },
    ],
    assigned: [
      { id:"td4", title:"Complete onboarding design v2", desc:"New flow — max 3 steps",   assignee:"Sarah Kim",    priority:"high",   due:daysFrom(1), completed:false, completedAt:null, source:"manual", createdAt:daysAgo(0.5), tags:["design"]      },
      { id:"td5", title:"Implement WebSocket reconnect", desc:"Handle dropped connections", assignee:"Marcus Lee",  priority:"high",   due:daysFrom(2), completed:false, completedAt:null, source:"manual", createdAt:daysAgo(1),   tags:["engineering"] },
      { id:"td6", title:"Write Q2 growth report",        desc:"Funnel metrics + CAC",      assignee:"Priya Sharma", priority:"medium", due:daysFrom(5), completed:false, completedAt:null, source:"manual", createdAt:daysAgo(2),   tags:["growth"]      },
    ],
  },

  taskHistory: [
    { id:"h1", title:"Set up CI/CD pipeline",            project:"Engineering", assignee:"Jin Park",   priority:"low",    archivedFrom:"tasks",    archivedAt:daysAgo(1),  completedAt:daysAgo(1),  source:"manual", tags:["devops"]    },
    { id:"h2", title:"Draft initial landing page copy",  project:"Marketing",   assignee:"Alex Chen",  priority:"medium", archivedFrom:"personal", archivedAt:daysAgo(2),  completedAt:daysAgo(2),  source:"manual", tags:["marketing"] },
    { id:"h3", title:"Set up error monitoring (Sentry)", project:"Engineering", assignee:"Marcus Lee", priority:"high",   archivedFrom:"assigned", archivedAt:daysAgo(3),  completedAt:daysAgo(3),  source:"manual", tags:["devops"]    },
    { id:"h4", title:"Q1 sprint planning & kickoff",     project:"Product",     assignee:"Alex Chen",  priority:"high",   archivedFrom:"personal", archivedAt:daysAgo(8),  completedAt:daysAgo(8),  source:"ai",     tags:["planning"]  },
    { id:"h5", title:"Configure staging environment",    project:"Engineering", assignee:"Jin Park",   priority:"medium", archivedFrom:"tasks",    archivedAt:daysAgo(10), completedAt:daysAgo(10), source:"manual", tags:["devops"]    },
  ],

  notes: [
    { id:"n1", title:"Product Vision 2025",       content:"AI-first tools for distributed startup teams. Differentiators: speed, simplicity, integrations. Goal: 50k MAU by Q4.", createdAt:daysAgo(2), tags:["product","vision"],      meetingId:null },
    { id:"n2", title:"Engineering Standup Notes", content:"Auth module done. Token refresh bug on mobile. Notification service on track for Thursday.",                            createdAt:daysAgo(1), tags:["engineering","standup"], meetingId:"m3"  },
    { id:"n3", title:"Investor Questions Prep",   content:"Moat: network effects + data flywheel. Profitability timeline: 18 months at current burn.",                            createdAt:daysAgo(0.5), tags:["fundraising"],         meetingId:null },
  ],

  team: [
    { id:"tm1", name:"Alex Chen",    role:"Founder & CEO",    avatar:"AC", productivity:88 },
    { id:"tm2", name:"Sarah Kim",    role:"Head of Design",   avatar:"SK", productivity:92 },
    { id:"tm3", name:"Marcus Lee",   role:"Lead Engineer",    avatar:"ML", productivity:78 },
    { id:"tm4", name:"Jin Park",     role:"Backend Engineer", avatar:"JP", productivity:85 },
    { id:"tm5", name:"Priya Sharma", role:"Growth Lead",      avatar:"PS", productivity:70 },
  ],

  automations: [
    { id:"a1", name:"Post-Meeting Summary", trigger:"After meeting ends",     action:"Generate summary → Email team", active:true,  runs:14 },
    { id:"a2", name:"Deadline Reminder",    trigger:"1 day before deadline",  action:"Send in-app + email reminder",  active:true,  runs:31 },
    { id:"a3", name:"Auto Task Extract",    trigger:"After transcript saved", action:"Extract tasks → Add to board",  active:false, runs:8  },
    { id:"a4", name:"Weekly Report",        trigger:"Every Friday 5pm",       action:"Generate report → Email me",    active:true,  runs:6  },
  ],

  personalAnalytics: {
    weeklyMeetingHours:[2.5,4,1.5,5,3,0.5,0], weeklyFocusHours:[5,3,6,2,4,2,1],
    weeklyTasksDone:[3,5,2,7,4,1,0], meetingEffectiveness:74, burnoutScore:38,
    wellbeingScore:85, peakHours:"10:00 AM – 1:00 PM",
  },

  calendarEvents: [
    { id:"ce1", title:"Product Roadmap Q2",  date:daysFrom(0.04).slice(0,10), time:"10:00", color:"cyan",    desc:"Review Q2 milestones with team" },
    { id:"ce2", title:"Investor Sync",        date:daysFrom(1).slice(0,10),    time:"14:00", color:"violet",  desc:"Monthly investor update call" },
    { id:"ce3", title:"Design Review",        date:daysFrom(3).slice(0,10),    time:"11:00", color:"pink",    desc:"Onboarding flow v2 review" },
    { id:"ce4", title:"Sprint Planning",      date:daysFrom(5).slice(0,10),    time:"09:00", color:"amber",   desc:"Q2 sprint kickoff" },
    { id:"ce5", title:"Engineering Standup",  date:daysFrom(7).slice(0,10),    time:"09:30", color:"emerald", desc:"Weekly eng standup" },
  ],

  activeMeetingId: null,
};
