export type Contact = {
  id: string;
  apollo_id?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  title?: string | null;
  seniority?: string | null;
  department?: string | null;
  email?: string | null;
  email_status?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  linkedin_url?: string | null;
  photo_url?: string | null;
  location?: string | null;
  city?: string | null;
  country?: string | null;
  company_id?: string | null;
  company_name?: string | null;
  company_domain?: string | null;
  industry?: string | null;
  status?: string | null;
  source?: string | null;
  tags?: string[];
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type Company = {
  id: string;
  apollo_id?: string | null;
  name: string;
  domain?: string | null;
  website?: string | null;
  industry?: string | null;
  size?: string | null;
  employee_count?: number | null;
  location?: string | null;
  city?: string | null;
  country?: string | null;
  linkedin_url?: string | null;
  logo_url?: string | null;
  description?: string | null;
  tech_stack?: string[];
  created_at?: string;
};

export type Sequence = {
  id: string;
  name: string;
  status: string;
  steps: { type: string; subject?: string; body?: string; delay_days?: number }[];
  created_at?: string;
};

export type Filters = {
  title?: string;
  seniority?: string[];
  industry?: string[];
  companySize?: string[];
  location?: string;
  q?: string;
};
