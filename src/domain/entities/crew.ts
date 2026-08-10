export interface CrewInput {
  name: string;
  phone: string;
  email?: string;
  title: string;
  active: boolean;
  notes?: string;
}

export interface CrewRecord extends CrewInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}
