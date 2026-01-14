export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  linkedinProfile?: string;
  isAdmin: boolean;
  hasApprovedNomination: boolean;
}

export interface Boss {
  id: number;
  firstName: string;
  lastName: string;
  company: string;
  location: string;
  industry: string;
  function: string;
  linkedinProfile?: string | null;
  review?: string | null;
  reviewSnippet?: string | null;
  slug: string;
  approvedAt?: string;
  nominator?: {
    firstName: string;
    lastName: string;
    linkedinProfile: string;
  } | null;
}

export interface Nomination {
  id: number;
  firstName: string;
  lastName: string;
  company: string;
  location: string;
  industry: string;
  function: string;
  email: string;
  linkedinProfile: string;
  review: string;
  slug: string;
  status: 'pending' | 'approved';
  createdAt: string;
  approvedAt?: string;
  nominator: {
    firstName: string;
    lastName: string;
    email: string;
    linkedinProfile: string;
  };
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  linkedinProfile: string;
}

export interface NominationData {
  firstName: string;
  lastName: string;
  company: string;
  location: string;
  industry: string;
  function: string;
  email: string;
  linkedinProfile: string;
  review: string;
}
