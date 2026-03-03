
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Vessel, MaintenanceTask, Permit, ActivityLog, User, Account, VesselCrew, MonitoringRecord, RequestOrder, LinkItem, TeamPMS, Note, NoteComment, NoteApproval } from '../types';
import { INITIAL_VESSELS, INITIAL_CREW, PICS, SUPERINTENDENTS } from '../constants';
import { supabase } from '../lib/supabase';
import { uploadFile, getFileUrl } from '../lib/storage';

const toSnakeCase = (obj: any) => {
  const snakeObj: any = {};
  for (const key in obj) {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    snakeObj[snakeKey] = obj[key];
  }
  return snakeObj;
};

interface AppContextType {
  vessels: Vessel[];
  addVessel: (v: Omit<Vessel, 'id'>) => Promise<void>;
  updateVessel: (v: Vessel) => Promise<void>;
  deleteVessel: (id: string) => Promise<void>;
  
  maintenance: MaintenanceTask[];
  addMaintenance: (task: Omit<MaintenanceTask, 'id'>) => Promise<void>;
  updateMaintenance: (task: MaintenanceTask) => Promise<void>;
  deleteMaintenance: (id: string) => Promise<void>;

  monitoringRecords: MonitoringRecord[];
  addMonitoring: (rec: Omit<MonitoringRecord, 'id' | 'timestamp'>) => Promise<void>;
  
  requestOrders: RequestOrder[];
  addRequestOrder: (ro: Omit<RequestOrder, 'id' | 'timestamp' | 'status'> & { status?: RequestOrder['status'] }) => Promise<void>;
  updateROStatus: (id: string, status: RequestOrder['status']) => Promise<void>;
  
  permits: Permit[];
  addPermit: (permit: Omit<Permit, 'id' | 'permitNo'>) => Promise<void>;
  updatePermit: (permit: Permit) => Promise<void>;
  deletePermit: (id: string) => Promise<void>;
  
  accounts: Account[];
  addAccount: (acc: Omit<Account, 'id' | 'assignedShips'>) => Promise<void>;
  updateAccount: (acc: Account) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  
  crewData: VesselCrew[];
  updateVesselCrew: (shipId: string, role: string, data: any) => Promise<void>;
  
  logs: ActivityLog[];
  addLog: (action: string, module: string, details: string) => Promise<void>;
  
  links: LinkItem[];
  addLink: (link: Omit<LinkItem, 'id' | 'timestamp'>) => Promise<void>;
  updateLink: (link: LinkItem) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;

  teamPMS: TeamPMS[];
  addTeamPMS: (member: Omit<TeamPMS, 'id'>) => Promise<void>;
  updateTeamPMS: (member: TeamPMS) => Promise<void>;
  deleteTeamPMS: (id: string) => Promise<void>;

  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'timestamp' | 'createdBy' | 'createdByName'>) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  addNoteComment: (comment: Omit<NoteComment, 'id' | 'timestamp' | 'userId' | 'userName'>) => Promise<void>;
  
  user: User | null;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
  loading: boolean;
  isConfigured: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceTask[]>([]);
  const [monitoringRecords, setMonitoringRecords] = useState<MonitoringRecord[]>([]);
  const [requestOrders, setRequestOrders] = useState<RequestOrder[]>([]);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [crewData, setCrewData] = useState<VesselCrew[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [teamPMS, setTeamPMS] = useState<TeamPMS[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Fetch data from Supabase on mount
  useEffect(() => {
    const fetchData = async () => {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        setIsConfigured(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [
          { data: vesselsData },
          { data: maintenanceData },
          { data: monitoringData },
          { data: roData },
          { data: permitsData },
          { data: accountsData },
          { data: crewDataRes },
          { data: logsData },
          { data: linksData },
          { data: teamPMSData },
          { data: notesData },
          { data: commentsData }
        ] = await Promise.all([
          supabase.from('vessels').select('*'),
          supabase.from('maintenance_tasks').select('*'),
          supabase.from('monitoring_records').select('*').order('timestamp', { ascending: false }),
          supabase.from('request_orders').select('*').order('timestamp', { ascending: false }),
          supabase.from('permits').select('*').order('date', { ascending: false }),
          supabase.from('accounts').select('*'),
          supabase.from('crew_data').select('*'),
          supabase.from('activity_logs').select('*').order('timestamp', { ascending: false }).limit(100),
          supabase.from('links').select('*').order('timestamp', { ascending: false }),
          supabase.from('team_pms').select('*'),
          supabase.from('notes').select('*').order('timestamp', { ascending: false }),
          supabase.from('note_comments').select('*').order('timestamp', { ascending: true })
        ]);

        if (vesselsData) {
          setVessels(vesselsData.map((v: any) => ({
            id: v.id,
            name: v.name,
            type: v.type,
            imo_no: v.imo_no,
            flag: v.flag,
            status: v.status,
            location: v.location,
            lastInspection: v.last_inspection
          })));
        }
        if (maintenanceData) {
          setMaintenance(maintenanceData.map((m: any) => ({
            id: m.id.toString(),
            shipId: m.ship_id,
            taskName: m.task_name,
            type: m.type,
            status: m.status,
            dueDate: m.due_date,
            pic: m.pic
          })));
        }
        if (monitoringData) {
          setMonitoringRecords(monitoringData.map((m: any) => ({
            id: m.id.toString(),
            shipId: m.ship_id,
            date: m.date,
            prevOngoing: m.prev_ongoing,
            prevDone: m.prev_done,
            corrOngoing: m.corr_ongoing,
            corrDone: m.corr_done,
            requestOrderIds: m.request_order_ids,
            timestamp: m.timestamp
          })));
        }
        if (roData) {
          setRequestOrders(roData.map((r: any) => ({
            id: r.id.toString(),
            shipId: r.ship_id,
            orderNo: r.order_no,
            maintenanceDate: r.maintenance_date,
            orderDate: r.order_date,
            pdfFileName: r.pdf_file_name,
            status: r.status,
            timestamp: r.timestamp
          })));
        }
        if (permitsData) {
          setPermits(permitsData.map((p: any) => ({
            id: p.id.toString(),
            permitNo: p.permit_no,
            shipId: p.ship_id,
            purpose: p.purpose,
            date: p.date,
            picApproval: p.pic_approval,
            currentLocation: p.current_location,
            status: p.status,
            visitors: p.visitors,
            pobOfficeFile: p.pob_office_file
          })));
        }
        if (accountsData) {
          setAccounts(accountsData.map((a: any) => ({
            id: a.id,
            name: a.name,
            email: a.email,
            password: a.password,
            role: a.role,
            assignedShips: a.assigned_ships || []
          })));
        }
        if (linksData) {
          setLinks(linksData.map((l: any) => ({
            id: l.id.toString(),
            url: l.url,
            category: l.category,
            notes: l.notes,
            tags: l.tags || [],
            timestamp: l.timestamp
          })));
        }
        if (teamPMSData) {
          setTeamPMS(teamPMSData.map((t: any) => ({
            id: t.id.toString(),
            name: t.name,
            nik: t.nik
          })));
        }

        if (notesData) {
          setNotes(notesData.map((n: any) => ({
            id: n.id.toString(),
            title: n.title,
            content: n.content,
            priority: n.priority,
            tags: n.tags || [],
            deadline: n.deadline,
            createdBy: n.created_by,
            createdByName: n.created_by_name,
            timestamp: n.timestamp,
            comments: (commentsData || [])
              .filter((c: any) => c.note_id.toString() === n.id.toString())
              .map((c: any) => ({
                id: c.id.toString(),
                noteId: c.note_id.toString(),
                userId: c.user_id,
                userName: c.user_name,
                content: c.content,
                timestamp: c.timestamp,
                replyToId: c.reply_to_id
              }))
          })));
        }
        
        // Initialize crew data for all vessels if not in DB
        if (crewDataRes && vesselsData) {
          const mergedCrew = vesselsData.map(v => {
            const dbCrew = crewDataRes.find(c => c.ship_id === v.id);
            if (dbCrew) {
              return {
                shipId: dbCrew.ship_id,
                captain: dbCrew.captain,
                chiefOfficer: dbCrew.chief_officer,
                chiefEngineer: dbCrew.chief_engineer,
                pic: dbCrew.pic,
                superintendent: dbCrew.superintendent
              } as VesselCrew;
            }
            // Fallback to template from constants
            const template = INITIAL_CREW.find(c => c.shipId === v.id) || INITIAL_CREW[0];
            return { ...template, shipId: v.id };
          });
          setCrewData(mergedCrew);
        }
        
        if (logsData) setLogs(logsData);
      } catch (error) {
        console.error('Error fetching data from Supabase:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => localStorage.setItem('user', JSON.stringify(user)), [user]);

  const addLog = useCallback(async (action: string, module: string, details: string) => {
    const newLog: Omit<ActivityLog, 'id'> = {
      timestamp: new Date().toISOString(),
      user: user?.name || 'System',
      action,
      module,
      details
    };
    
    const { data, error } = await supabase
      .from('activity_logs')
      .insert([toSnakeCase(newLog)])
      .select();

    if (data) {
      setLogs(prev => [data[0] as ActivityLog, ...prev]);
    }
  }, [user]);

  const login = (email: string, pass: string) => {
    // Check hardcoded first
    if (email === 'abim@pmsbag.id' && pass === 'abim123') {
      const newUser = { name: 'Abimanyu', role: 'IT Analyst PMS', email };
      setUser(newUser);
      addLog('Login', 'Auth', 'Successful login - Abimanyu');
      return true;
    }
    if (email === 'fikri@pmsbag.id' && pass === 'fikri123') {
      const newUser = { name: 'Fikri Haikal', role: 'IT Analyst PMS', email };
      setUser(newUser);
      addLog('Login', 'Auth', 'Successful login - Fikri Haikal');
      return true;
    }

    // Check dynamic accounts
    const acc = accounts.find(a => a.email === email && a.password === pass);
    if (acc) {
      const newUser = { name: acc.name, role: acc.role, email: acc.email };
      setUser(newUser);
      addLog('Login', 'Auth', `Successful login - ${acc.name}`);
      return true;
    }

    return false;
  };

  const logout = () => {
    addLog('Logout', 'Auth', 'User logged out');
    setUser(null);
  };

  const addVessel = async (v: Omit<Vessel, 'id'>) => {
    const { data, error } = await supabase.from('vessels').insert([toSnakeCase(v)]).select();
    if (error) {
      console.error('Error adding vessel:', error);
      return;
    }
    if (data) {
      const newVessel = data[0] as Vessel;
      setVessels(prev => [...prev, newVessel]);
      
      // Initialize crew for new vessel
      const template = INITIAL_CREW[0];
      const newCrew = { ...template, shipId: newVessel.id };
      const { shipId, ...crewRest } = newCrew;
      await supabase.from('crew_data').insert([{ ship_id: newVessel.id, ...toSnakeCase(crewRest) }]);
      setCrewData(prev => [...prev, newCrew]);
      
      addLog('Create Vessel', 'Settings', `Ship ${v.name} added to fleet`);
    }
  };

  const updateVessel = async (v: Vessel) => {
    const { id, ...rest } = v;
    const { error } = await supabase.from('vessels').update(toSnakeCase(rest)).eq('id', id);
    if (!error) {
      setVessels(prev => prev.map(ship => ship.id === v.id ? v : ship));
      addLog('Update Vessel', 'Settings', `Ship ${v.name} details updated`);
    }
  };

  const deleteVessel = async (id: string) => {
    const { error } = await supabase.from('vessels').delete().eq('id', id);
    if (!error) {
      setVessels(prev => prev.filter(v => v.id !== id));
      addLog('Delete Vessel', 'Settings', `Ship ID ${id} removed from fleet`);
    }
  };

  const addAccount = async (acc: Omit<Account, 'id' | 'assignedShips'>) => {
    const newAcc = { ...acc, assignedShips: [] };
    // Ensure we don't pass an empty id string if it exists in the source
    const { data, error } = await supabase.from('accounts').insert([toSnakeCase(newAcc)]).select();
    if (error) {
      console.error('Error adding account:', error);
      return;
    }
    if (data) {
      setAccounts(prev => [...prev, data[0] as Account]);
      addLog('Create Account', 'Settings', `Account for ${acc.name} created`);
    }
  };

  const updateAccount = async (acc: Account) => {
    const { id, ...rest } = acc;
    const { error } = await supabase.from('accounts').update(toSnakeCase(rest)).eq('id', id);
    if (!error) {
      setAccounts(prev => prev.map(a => a.id === acc.id ? acc : a));
      addLog('Update Account', 'Settings', `Account for ${acc.name} updated`);
    }
  };

  const deleteAccount = async (id: string) => {
    const acc = accounts.find(a => a.id === id);
    const { error } = await supabase.from('accounts').delete().eq('id', id);
    if (!error) {
      setAccounts(prev => prev.filter(a => a.id !== id));
      addLog('Delete Account', 'Settings', `Account ${acc?.name} deleted`);
    }
  };

  const updateVesselCrew = async (shipId: string, role: string, data: any) => {
    const currentCrew = crewData.find(c => c.shipId === shipId);
    if (currentCrew) {
      const currentRoleData = currentCrew[role as keyof VesselCrew];
      const updatedRoleData = (currentRoleData && typeof currentRoleData === 'object') 
        ? { ...currentRoleData, ...data } 
        : data;
      
      const updatedCrew = { ...currentCrew, [role]: updatedRoleData };
      const { shipId: sId, ...rest } = updatedCrew;
      const { error } = await supabase.from('crew_data').update(toSnakeCase(rest)).eq('ship_id', shipId);
      
      if (!error) {
        setCrewData(prev => prev.map(c => c.shipId === shipId ? updatedCrew : c));
        addLog('Update Crew', 'Crew', `Officer ${role} on ship ${shipId} updated`);
      }
    } else {
      // Create new crew record if it doesn't exist
      const newCrew = { ship_id: shipId, [role]: data };
      const { data: inserted, error } = await supabase.from('crew_data').insert([newCrew]).select();
      if (inserted) {
        const mapped = {
          shipId: inserted[0].ship_id,
          captain: inserted[0].captain,
          chiefOfficer: inserted[0].chief_officer,
          chiefEngineer: inserted[0].chief_engineer,
          pic: inserted[0].pic,
          superintendent: inserted[0].superintendent
        } as VesselCrew;
        setCrewData(prev => [...prev, mapped]);
        addLog('Update Crew', 'Crew', `Officer ${role} on ship ${shipId} updated`);
      }
    }
  };

  const addMaintenance = async (task: Omit<MaintenanceTask, 'id'>) => {
    const { data, error } = await supabase.from('maintenance_tasks').insert([toSnakeCase(task)]).select();
    if (error) {
      console.error('Error adding task:', error);
      return;
    }
    if (data) {
      setMaintenance(prev => [...prev, data[0] as MaintenanceTask]);
      addLog('Create Task', 'Maintenance', `Task ${task.taskName} added`);
    }
  };

  const addMonitoring = async (rec: Omit<MonitoringRecord, 'id' | 'timestamp'>) => {
    const newRec = { ...rec, timestamp: new Date().toISOString() };
    const { data, error } = await supabase.from('monitoring_records').insert([toSnakeCase(newRec)]).select();
    if (error) {
      console.error('Error adding monitoring:', error);
      alert(`Error saving monitoring: ${error.message}`);
      return;
    }
    if (data) {
      const mapped = {
        id: data[0].id.toString(),
        shipId: data[0].ship_id,
        date: data[0].date,
        prevOngoing: data[0].prev_ongoing,
        prevDone: data[0].prev_done,
        corrOngoing: data[0].corr_ongoing,
        corrDone: data[0].corr_done,
        requestOrderIds: data[0].request_order_ids,
        timestamp: data[0].timestamp
      } as MonitoringRecord;
      setMonitoringRecords(prev => [mapped, ...prev]);
      addLog('Monitoring Input', 'Maintenance', `Input recorded for ship ${rec.shipId}`);
    }
  };

  const addRequestOrder = async (ro: Omit<RequestOrder, 'id' | 'timestamp' | 'status'> & { status?: RequestOrder['status'] }) => {
    const newRO = { 
      status: ro.status || 'On Progress', 
      ...ro, 
      timestamp: new Date().toISOString() 
    };
    const { data, error } = await supabase.from('request_orders').insert([toSnakeCase(newRO)]).select();
    if (error) {
      console.error('Error adding RO:', error);
      alert(`Error saving Request Order: ${error.message}`);
      return;
    }
    if (data) {
      const mapped = {
        id: data[0].id.toString(),
        shipId: data[0].ship_id,
        orderNo: data[0].order_no,
        maintenanceDate: data[0].maintenance_date,
        orderDate: data[0].order_date,
        pdfFileName: data[0].pdf_file_name,
        status: data[0].status,
        timestamp: data[0].timestamp
      } as RequestOrder;
      setRequestOrders(prev => [mapped, ...prev]);
      addLog('Request Order', 'Maintenance', `RO ${ro.orderNo} created for ship ${ro.shipId}`);
    }
  };

  const updateROStatus = async (id: string, status: RequestOrder['status']) => {
    const { error } = await supabase.from('request_orders').update({ status }).eq('id', id);
    if (!error) {
      setRequestOrders(prev => prev.map(ro => ro.id === id ? { ...ro, status } : ro));
      addLog('Update RO Status', 'Maintenance', `RO ID ${id} status updated to ${status}`);
    }
  };

  const updateMaintenance = async (task: MaintenanceTask) => {
    const { id, ...rest } = task;
    const { error } = await supabase.from('maintenance_tasks').update(toSnakeCase(rest)).eq('id', id);
    if (!error) {
      setMaintenance(prev => prev.map(t => t.id === task.id ? task : t));
      addLog('Update Task', 'Maintenance', `Task ${task.taskName} updated`);
    }
  };

  const deleteMaintenance = async (id: string) => {
    const { error } = await supabase.from('maintenance_tasks').delete().eq('id', id);
    if (!error) {
      setMaintenance(prev => prev.filter(t => t.id !== id));
      addLog('Delete Task', 'Maintenance', `Task ${id} deleted`);
    }
  };

  const addPermit = async (permit: Omit<Permit, 'id' | 'permitNo'>) => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    
    // Explicitly remove id if it was passed in (e.g. from a form state with id: '')
    const { id, ...permitData } = permit as any;
    
    const newPermit = { 
      ...permitData, 
      permitNo: `POB-${year}-${day}${month}-${random}` 
    };
    
    const { data, error } = await supabase.from('permits').insert([toSnakeCase(newPermit)]).select();
    if (error) {
      console.error('Error adding permit:', error);
      alert(`Error saving Permit: ${error.message}`);
      return;
    }
    if (data) {
      const mapped = {
        id: data[0].id.toString(),
        permitNo: data[0].permit_no,
        shipId: data[0].ship_id,
        purpose: data[0].purpose,
        date: data[0].date,
        picApproval: data[0].pic_approval,
        currentLocation: data[0].current_location,
        status: data[0].status,
        visitors: data[0].visitors,
        pobOfficeFile: data[0].pob_office_file
      } as Permit;
      setPermits(prev => [...prev, mapped]);
      addLog('Create Permit', 'Permit On Board', `Permit ${mapped.permitNo} created`);
    }
  };

  const updatePermit = async (permit: Permit) => {
    const { id, ...rest } = permit;
    const { error } = await supabase.from('permits').update(toSnakeCase(rest)).eq('id', id);
    if (error) {
      console.error('Error updating permit:', error);
      throw error;
    }
    setPermits(prev => prev.map(p => p.id === permit.id ? permit : p));
    addLog('Update Permit', 'Permit On Board', `Permit ${permit.permitNo} updated`);
  };

  const deletePermit = async (id: string) => {
    const permit = permits.find(p => p.id === id);
    const { error } = await supabase.from('permits').delete().eq('id', id);
    if (!error) {
      setPermits(prev => prev.filter(p => p.id !== id));
      addLog('Delete Permit', 'Permit On Board', `Permit ${permit?.permitNo} deleted`);
    }
  };

  const addLink = async (link: Omit<LinkItem, 'id' | 'timestamp'>) => {
    const { data, error } = await supabase.from('links').insert([toSnakeCase(link)]).select();
    if (data) {
      const mapped = {
        id: data[0].id.toString(),
        url: data[0].url,
        category: data[0].category,
        notes: data[0].notes,
        tags: data[0].tags || [],
        timestamp: data[0].timestamp
      } as LinkItem;
      setLinks(prev => [mapped, ...prev]);
      addLog('Create Link', 'Links', `Link ${link.url} added`);
    }
  };

  const updateLink = async (link: LinkItem) => {
    const { id, ...rest } = link;
    const { error } = await supabase.from('links').update(toSnakeCase(rest)).eq('id', id);
    if (!error) {
      setLinks(prev => prev.map(l => l.id === link.id ? link : l));
      addLog('Update Link', 'Links', `Link ${link.url} updated`);
    }
  };

  const deleteLink = async (id: string) => {
    const link = links.find(l => l.id === id);
    const { error } = await supabase.from('links').delete().eq('id', id);
    if (!error) {
      setLinks(prev => prev.filter(l => l.id !== id));
      addLog('Delete Link', 'Links', `Link ${link?.url} deleted`);
    }
  };

  const addTeamPMS = async (member: Omit<TeamPMS, 'id'>) => {
    const { data, error } = await supabase.from('team_pms').insert([toSnakeCase(member)]).select();
    if (data) {
      const mapped = {
        id: data[0].id.toString(),
        name: data[0].name,
        nik: data[0].nik
      } as TeamPMS;
      setTeamPMS(prev => [...prev, mapped]);
      addLog('Add Team Member', 'Settings', `Member ${member.name} added to Team PMS`);
    }
  };

  const updateTeamPMS = async (member: TeamPMS) => {
    const { id, ...rest } = member;
    const { error } = await supabase.from('team_pms').update(toSnakeCase(rest)).eq('id', id);
    if (!error) {
      setTeamPMS(prev => prev.map(m => m.id === member.id ? member : m));
      addLog('Update Team Member', 'Settings', `Member ${member.name} updated`);
    }
  };

  const deleteTeamPMS = async (id: string) => {
    const member = teamPMS.find(m => m.id === id);
    const { error } = await supabase.from('team_pms').delete().eq('id', id);
    if (!error) {
      setTeamPMS(prev => prev.filter(m => m.id !== id));
      addLog('Delete Team Member', 'Settings', `Member ${member?.name} removed`);
    }
  };

  const addNote = async (note: Omit<Note, 'id' | 'timestamp' | 'createdBy' | 'createdByName' | 'comments'>) => {
    const newNote = {
      ...note,
      created_by: user?.email || 'System',
      created_by_name: user?.name || 'System',
      timestamp: new Date().toISOString()
    };
    const { data, error } = await supabase.from('notes').insert([newNote]).select();
    if (data) {
      const mapped: Note = {
        id: data[0].id.toString(),
        title: data[0].title,
        content: data[0].content,
        priority: data[0].priority,
        tags: data[0].tags || [],
        deadline: data[0].deadline,
        createdBy: data[0].created_by,
        createdByName: data[0].created_by_name,
        timestamp: data[0].timestamp,
        comments: []
      };
      setNotes(prev => [mapped, ...prev]);
      addLog('Create Note', 'Resources', `Note "${note.title}" created`);
    }
  };

  const updateNote = async (note: Note) => {
    const { id, ...rest } = note;
    const { error } = await supabase.from('notes').update(toSnakeCase(rest)).eq('id', id);
    if (!error) {
      setNotes(prev => prev.map(n => n.id === note.id ? note : n));
      addLog('Update Note', 'Resources', `Note "${note.title}" updated`);
    }
  };

  const deleteNote = async (id: string) => {
    const note = notes.find(n => n.id === id);
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (!error) {
      setNotes(prev => prev.filter(n => n.id !== id));
      addLog('Delete Note', 'Resources', `Note "${note?.title}" deleted`);
    }
  };

  const addNoteComment = async (comment: Omit<NoteComment, 'id' | 'timestamp' | 'userId' | 'userName'>) => {
    const newComment = {
      ...toSnakeCase(comment),
      user_id: user?.email || 'System',
      user_name: user?.name || 'System',
      timestamp: new Date().toISOString()
    };
    const { data, error } = await supabase.from('note_comments').insert([newComment]).select();
    if (data) {
      const mappedComment: NoteComment = {
        id: data[0].id.toString(),
        noteId: data[0].note_id.toString(),
        userId: data[0].user_id,
        userName: data[0].user_name,
        content: data[0].content,
        timestamp: data[0].timestamp,
        replyToId: data[0].reply_to_id
      };
      
      setNotes(prev => prev.map(n => 
        n.id === comment.noteId 
          ? { ...n, comments: [...(n.comments || []), mappedComment] } 
          : n
      ));
      
      addLog('Add Comment', 'Resources', `Comment added to note ID ${comment.noteId}`);
    }
  };

  const approveNote = async (noteId: string) => {
    // Function removed as per user request
  };

  return (
    <AppContext.Provider value={{
      vessels, addVessel, updateVessel, deleteVessel,
      maintenance, addMaintenance, updateMaintenance, deleteMaintenance,
      monitoringRecords, addMonitoring,
      requestOrders, addRequestOrder, updateROStatus,
      permits, addPermit, updatePermit, deletePermit,
      accounts, addAccount, updateAccount, deleteAccount,
      crewData, updateVesselCrew,
      logs, addLog,
      links, addLink, updateLink, deleteLink,
      teamPMS, addTeamPMS, updateTeamPMS, deleteTeamPMS,
      notes, addNote, updateNote, deleteNote, addNoteComment,
      user, login, logout,
      loading,
      isConfigured
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
