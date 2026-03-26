import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from "react";

export interface UserProfile {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  domains: string[];
  subDomains: string[];
  skills: string[];
  expertise: "Student" | "Junior" | "Mid-Level" | "Senior" | "Expert";
  skillCredits: number;
  onboardingComplete: boolean;
  bio: string;
  connections: number;
  projectsCompleted: number;
  rating: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  color: string;
  earnedAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  domain: string;
  subDomain: string;
  tags: string[];
  teamSize: number;
  currentTeam: number;
  rolesNeeded: string[];
  status: "active" | "paused" | "completed" | "forked";
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string;
  isForked: boolean;
  originalProjectId?: string;
  skillCreditsRequired: number;
  isFeatured: boolean;
  matchScore?: number;
  createdAt: string;
  likeCount: number;
  isLiked?: boolean;
  applicants: number;
  isPaid: boolean;
  salary?: string;
  governmentBacked: boolean;
  ipTimestamp: string;
}

export interface IdeaTankItem {
  id: string;
  title: string;
  description: string;
  organization: string;
  organizationType: "government" | "private" | "ngo";
  domain: string;
  deadline: string;
  pitchCount: number;
  reward: string;
  status: "open" | "pitching" | "assigned";
  pitchArenaActive: boolean;
  pitchDeadline?: string;
  tags: string[];
}

export interface SkillCredit {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  offerSkill: string;
  wantSkill: string;
  credits: number;
  description: string;
  rating: number;
  completedTrades: number;
  category: string;
}

export interface Notification {
  id: string;
  type: "match" | "application" | "credit" | "achievement" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionId?: string;
}

interface AppContextValue {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
  projects: Project[];
  recommendations: Project[];
  ideaTank: IdeaTankItem[];
  skillCredits: SkillCredit[];
  notifications: Notification[];
  likedProjects: Set<string>;
  appliedProjects: Set<string>;
  toggleLike: (projectId: string) => void;
  applyToProject: (projectId: string) => void;
  markNotificationRead: (id: string) => void;
  unreadCount: number;
  isLoading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const PROFILE_KEY = "cobuild_profile";
const LIKED_KEY = "cobuild_liked";
const APPLIED_KEY = "cobuild_applied";

const MOCK_PROJECTS: Project[] = [
  {
    id: "p1",
    title: "AI-Powered Carbon Tracker",
    description:
      "Build an enterprise SaaS platform to track and offset corporate carbon footprints using AI-driven analytics and real-time satellite data.",
    domain: "Technology",
    subDomain: "AI/ML",
    tags: ["React", "Python", "ML", "Climate Tech"],
    teamSize: 6,
    currentTeam: 3,
    rolesNeeded: ["Backend Dev", "ML Engineer", "UI/UX Designer"],
    status: "active",
    creatorId: "u1",
    creatorName: "Arjun Mehta",
    isForked: false,
    skillCreditsRequired: 50,
    isFeatured: true,
    matchScore: 94,
    createdAt: "2026-02-10",
    likeCount: 127,
    applicants: 34,
    isPaid: true,
    salary: "₹80K–₹1.2L/mo",
    governmentBacked: true,
    ipTimestamp: "2026-02-10T08:23:44Z",
  },
  {
    id: "p2",
    title: "HealthStack — Rural Telemedicine",
    description:
      "A low-bandwidth telemedicine platform for Tier-3 cities. Offline-first design with AI symptom checker and doctor appointment system.",
    domain: "Healthcare",
    subDomain: "MedTech",
    tags: ["React Native", "Node.js", "PostgreSQL"],
    teamSize: 5,
    currentTeam: 2,
    rolesNeeded: ["Mobile Dev", "Backend Dev", "Healthcare Consultant"],
    status: "active",
    creatorId: "u2",
    creatorName: "Priya Singh",
    isForked: false,
    skillCreditsRequired: 30,
    isFeatured: false,
    matchScore: 88,
    createdAt: "2026-01-28",
    likeCount: 89,
    applicants: 21,
    isPaid: false,
    governmentBacked: true,
    ipTimestamp: "2026-01-28T11:00:00Z",
  },
  {
    id: "p3",
    title: "DeFi Yield Optimizer",
    description:
      "Smart contract-based auto-compounding yield aggregator across 5 chains. Audited protocol with DAO governance.",
    domain: "Finance",
    subDomain: "DeFi / Web3",
    tags: ["Solidity", "Hardhat", "TypeScript", "React"],
    teamSize: 4,
    currentTeam: 2,
    rolesNeeded: ["Solidity Dev", "Frontend Dev"],
    status: "active",
    creatorId: "u3",
    creatorName: "Kavitha Rajan",
    isForked: false,
    skillCreditsRequired: 80,
    isFeatured: false,
    matchScore: 76,
    createdAt: "2026-03-01",
    likeCount: 203,
    applicants: 67,
    isPaid: true,
    salary: "$3K–$5K/mo",
    governmentBacked: false,
    ipTimestamp: "2026-03-01T09:12:00Z",
  },
  {
    id: "p4",
    title: "EduForge — Adaptive Learning OS",
    description:
      "An adaptive learning management system that personalizes curriculum based on student performance. Targeting K-12 and competitive exam prep.",
    domain: "Education",
    subDomain: "EdTech",
    tags: ["Vue.js", "Django", "ML", "PostgreSQL"],
    teamSize: 7,
    currentTeam: 4,
    rolesNeeded: ["Content Designer", "Backend Dev"],
    status: "active",
    creatorId: "u4",
    creatorName: "Rohan Sharma",
    isForked: true,
    originalProjectId: "p0",
    skillCreditsRequired: 20,
    isFeatured: true,
    matchScore: 82,
    createdAt: "2026-02-20",
    likeCount: 156,
    applicants: 45,
    isPaid: false,
    governmentBacked: true,
    ipTimestamp: "2026-02-20T14:30:00Z",
  },
  {
    id: "p5",
    title: "AgriBot — Precision Farming AI",
    description:
      "Drone + AI system for crop disease detection, yield prediction, and automated irrigation. Startup looking for co-founders.",
    domain: "Agriculture",
    subDomain: "AgriTech",
    tags: ["Computer Vision", "IoT", "Python", "React"],
    teamSize: 5,
    currentTeam: 2,
    rolesNeeded: ["Computer Vision Engineer", "IoT Dev", "Business Analyst"],
    status: "active",
    creatorId: "u5",
    creatorName: "Sneha Patel",
    isForked: false,
    skillCreditsRequired: 60,
    isFeatured: false,
    matchScore: 71,
    createdAt: "2026-03-10",
    likeCount: 94,
    applicants: 18,
    isPaid: true,
    salary: "Equity + ₹50K/mo",
    governmentBacked: true,
    ipTimestamp: "2026-03-10T10:00:00Z",
  },
  {
    id: "p6",
    title: "NeuralArt — Generative Design Studio",
    description:
      "A browser-based generative art tool using Stable Diffusion + custom LoRA models. Subscription SaaS with marketplace.",
    domain: "Design",
    subDomain: "Creative AI",
    tags: ["Python", "React", "Stable Diffusion", "FastAPI"],
    teamSize: 4,
    currentTeam: 3,
    rolesNeeded: ["ML Engineer"],
    status: "active",
    creatorId: "u6",
    creatorName: "Aarav Kumar",
    isForked: false,
    skillCreditsRequired: 40,
    isFeatured: false,
    matchScore: 68,
    createdAt: "2026-01-15",
    likeCount: 312,
    applicants: 89,
    isPaid: true,
    salary: "$2K–$4K/mo",
    governmentBacked: false,
    ipTimestamp: "2026-01-15T16:45:00Z",
  },
];

const MOCK_IDEA_TANK: IdeaTankItem[] = [
  {
    id: "i1",
    title: "Smart Waste Management System for Municipal Corporations",
    description:
      "Design an IoT-based real-time waste monitoring system for Indian cities to optimize collection routes and reduce overflow.",
    organization: "Ministry of Housing & Urban Affairs",
    organizationType: "government",
    domain: "Smart Cities",
    deadline: "2026-05-01",
    pitchCount: 23,
    reward: "₹25L grant + Pilot deployment",
    status: "pitching",
    pitchArenaActive: true,
    pitchDeadline: "2026-04-15",
    tags: ["IoT", "Smart Cities", "Government"],
  },
  {
    id: "i2",
    title: "AI Fraud Detection for MSME Lending",
    description:
      "Create a real-time AI system to detect fraudulent loan applications and reduce NPA for MSME lenders.",
    organization: "SIDBI",
    organizationType: "government",
    domain: "FinTech",
    deadline: "2026-04-20",
    pitchCount: 45,
    reward: "₹50L + Partnership",
    status: "open",
    pitchArenaActive: false,
    tags: ["AI", "FinTech", "Government"],
  },
  {
    id: "i3",
    title: "Vernacular Language Legal Aid Platform",
    description:
      "Build a platform providing free legal advice in 10+ Indian languages using AI chatbots and volunteer lawyer network.",
    organization: "Tata Trusts",
    organizationType: "ngo",
    domain: "LegalTech",
    deadline: "2026-06-01",
    pitchCount: 12,
    reward: "₹15L + Incubation support",
    status: "open",
    pitchArenaActive: false,
    tags: ["NLP", "Legal", "Social Impact"],
  },
  {
    id: "i4",
    title: "Supply Chain Transparency for Organic Farming",
    description:
      "Blockchain-based traceability system for organic produce from farm to consumer. Target: 10,000 farmers in 6 months.",
    organization: "Reliance Retail",
    organizationType: "private",
    domain: "AgriTech",
    deadline: "2026-05-15",
    pitchCount: 31,
    reward: "₹1Cr contract + Equity",
    status: "pitching",
    pitchArenaActive: true,
    pitchDeadline: "2026-04-20",
    tags: ["Blockchain", "AgriTech", "Enterprise"],
  },
];

const MOCK_SKILL_CREDITS: SkillCredit[] = [
  {
    id: "s1",
    userId: "u7",
    userName: "Divya Nair",
    offerSkill: "UI/UX Design",
    wantSkill: "Backend Development",
    credits: 30,
    description:
      "I can design complete app flows, wireframes, and Figma prototypes. Looking for help with Node.js API.",
    rating: 4.9,
    completedTrades: 12,
    category: "Design",
  },
  {
    id: "s2",
    userId: "u8",
    userName: "Sanjay Gupta",
    offerSkill: "Machine Learning",
    wantSkill: "Mobile Development",
    credits: 50,
    description:
      "ML engineer specializing in NLP and computer vision. Need React Native dev for my startup MVP.",
    rating: 4.7,
    completedTrades: 8,
    category: "AI/ML",
  },
  {
    id: "s3",
    userId: "u9",
    userName: "Meera Krishnan",
    offerSkill: "Financial Modeling",
    wantSkill: "Marketing Strategy",
    credits: 25,
    description:
      "CFA with 5 years of experience. Can build DCF models, pitch decks, and investor presentations.",
    rating: 4.8,
    completedTrades: 15,
    category: "Finance",
  },
  {
    id: "s4",
    userId: "u10",
    userName: "Abhishek Rao",
    offerSkill: "DevOps / Cloud",
    wantSkill: "Frontend Development",
    credits: 40,
    description:
      "AWS Solutions Architect. Can set up CI/CD, Kubernetes clusters, and infrastructure. Want React help.",
    rating: 4.6,
    completedTrades: 20,
    category: "Technology",
  },
  {
    id: "s5",
    userId: "u11",
    userName: "Pooja Sharma",
    offerSkill: "Content & Copywriting",
    wantSkill: "Graphic Design",
    credits: 15,
    description:
      "SEO content writer and brand storyteller. Need logo + brand identity design for my edtech startup.",
    rating: 4.5,
    completedTrades: 25,
    category: "Marketing",
  },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "match",
    title: "New Match Found!",
    message:
      'Your profile matches 94% with "AI-Powered Carbon Tracker". The team is looking for a Frontend Dev.',
    read: false,
    createdAt: "2026-03-26T10:00:00Z",
    actionId: "p1",
  },
  {
    id: "n2",
    type: "achievement",
    title: "Badge Earned: Early Innovator",
    message:
      "You've joined Cobuild in the first 1000 users. Your certificate is ready!",
    read: false,
    createdAt: "2026-03-25T14:30:00Z",
  },
  {
    id: "n3",
    type: "credit",
    title: "Skill Credit Received",
    message: "Divya Nair sent you 30 Skill Credits for your React Native work.",
    read: true,
    createdAt: "2026-03-24T09:00:00Z",
  },
  {
    id: "n4",
    type: "match",
    title: "Pitch Arena Opening Soon",
    message:
      '"Smart Waste Management" pitch arena opens in 48 hours. Prepare your pitch!',
    read: true,
    createdAt: "2026-03-23T16:00:00Z",
    actionId: "i1",
  },
  {
    id: "n5",
    type: "system",
    title: "Startup India Opportunity",
    message:
      "3 new government-backed projects are open for applications this week.",
    read: false,
    createdAt: "2026-03-22T08:00:00Z",
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [likedProjects, setLikedProjects] = useState<Set<string>>(new Set());
  const [appliedProjects, setAppliedProjects] = useState<Set<string>>(
    new Set()
  );
  const [notifications, setNotifications] =
    useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileData, likedData, appliedData] = await Promise.all([
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(LIKED_KEY),
          AsyncStorage.getItem(APPLIED_KEY),
        ]);
        if (profileData) setProfileState(JSON.parse(profileData));
        if (likedData) setLikedProjects(new Set(JSON.parse(likedData)));
        if (appliedData) setAppliedProjects(new Set(JSON.parse(appliedData)));
      } catch (e) {
        // ignore
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const setProfile = async (p: UserProfile | null) => {
    setProfileState(p);
    if (p) {
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    } else {
      await AsyncStorage.removeItem(PROFILE_KEY);
    }
  };

  const toggleLike = async (projectId: string) => {
    setLikedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) next.delete(projectId);
      else next.add(projectId);
      AsyncStorage.setItem(LIKED_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  const applyToProject = async (projectId: string) => {
    setAppliedProjects((prev) => {
      const next = new Set(prev);
      next.add(projectId);
      AsyncStorage.setItem(APPLIED_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const recommendations = useMemo(
    () =>
      MOCK_PROJECTS.filter((p) => p.matchScore && p.matchScore > 75).sort(
        (a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)
      ),
    []
  );

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      projects: MOCK_PROJECTS,
      recommendations,
      ideaTank: MOCK_IDEA_TANK,
      skillCredits: MOCK_SKILL_CREDITS,
      notifications,
      likedProjects,
      appliedProjects,
      toggleLike,
      applyToProject,
      markNotificationRead,
      unreadCount,
      isLoading,
    }),
    [profile, likedProjects, appliedProjects, notifications, isLoading]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
