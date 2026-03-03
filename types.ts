
export interface User {
  name: string;
  role: string;
  email: string;
}

export interface Vessel {
  id: string;
  name: string;
  type: string;
  imo_no?: string;
  flag?: string;
  status: 'Active' | 'Under Maintenance' | 'Standby';
  location?: string;
  lastInspection?: string;
}

export interface Officer {
  role: string;
  name: string;
  email: string;
  password?: string;
  signOn?: string;
  signOff?: string;
}

export interface VesselCrew {
  shipId: string;
  captain: Officer;
  chiefOfficer: Officer;
  chiefEngineer: Officer;
  pic?: string;
  superintendent?: string;
}

export interface Account {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'PIC' | 'Superintendent' | 'IT Analyst PMS';
  assignedShips: string[];
}

export interface NoteComment {
  id: string;
  noteId: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
  replyToId?: string; // For WhatsApp-style reply/forward
}

export interface NoteApproval {
  id: string;
  noteId: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  priority: 'High' | 'Medium' | 'Low';
  tags: string[];
  deadline?: string;
  createdBy: string;
  createdByName: string;
  timestamp: string;
  comments: NoteComment[];
}

export interface MaintenanceTask {
  id: string;
  shipId: string;
  taskName: string;
  type: 'Preventive' | 'Corrective';
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate: string;
  pic: string;
}

export interface MonitoringRecord {
  id: string;
  shipId: string;
  date: string;
  prevOngoing: number;
  prevDone: number;
  corrOngoing: number;
  corrDone: number;
  requestOrderIds: string[]; // Linked ROs for this specific monitoring date
  timestamp: string;
}

export interface RequestOrder {
  id: string;
  shipId: string;
  orderNo: string;
  maintenanceDate: string;
  orderDate: string;
  pdfFileName?: string;
  // FIX: Added 'On Progress' to the status union to match code usage
  status: 'Draft' | 'Sent' | 'Completed' | 'On Progress';
  timestamp: string;
}

export interface Visitor {
  id: string;
  fullName: string;
  nik: string;
}

export interface Permit {
  id: string;
  permitNo: string;
  shipId: string;
  purpose: string;
  date: string;
  picApproval: string;
  currentLocation: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
  visitors: Visitor[];
  pobOfficeFile?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  details: string;
}

export interface LinkItem {
  id: string;
  url: string;
  category: 'Urgent' | 'Normal';
  notes: string;
  tags: string[];
  timestamp: string;
}

export interface TeamPMS {
  id: string;
  name: string;
  nik: string;
}
