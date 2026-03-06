export type Role = 'Admin' | 'Department' | 'Citizen';
export type DepartmentType = 'Ambulance' | 'Fire' | 'Police' | 'Disaster';

export interface User {
  id: number;
  email: string;
  role: Role;
  department?: DepartmentType;
}

export interface Incident {
  id: number;
  type: string;
  location: string;
  lat: number;
  lng: number;
  description: string;
  injured_count: number;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Pending' | 'Assigned' | 'In Progress' | 'Resolved';
  reporter_type: string;
  contact?: string;
  instruction?: string;
  timestamp: string;
}

export interface Assignment {
  id: number;
  incident_id: number;
  department: DepartmentType;
  instruction: string;
  timestamp: string;
}
