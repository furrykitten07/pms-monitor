
import { Vessel, VesselCrew } from './types';

export const INITIAL_VESSELS: Vessel[] = [
  { id: 'v1', name: 'Latifah Baruna', type: 'Tug Boat', status: 'Active', location: 'Jakarta Port', lastInspection: '2024-05-10' },
  { id: 'v2', name: 'Kencana Baruna', type: 'Tug Boat', status: 'Active', location: 'Surabaya Port', lastInspection: '2024-05-12' },
  { id: 'v3', name: 'Sartika Baruna', type: 'Tug Boat', status: 'Under Maintenance', location: 'Batam Dock', lastInspection: '2024-04-20' },
  { id: 'v4', name: 'Martha Baruna', type: 'Tug Boat', status: 'Active', location: 'Balikpapan', lastInspection: '2024-05-15' },
  { id: 'v5', name: 'Meutia Baruna', type: 'Tug Boat', status: 'Standby', location: 'Jakarta Port', lastInspection: '2024-05-01' },
  { id: 'v6', name: 'Malahayati Baruna', type: 'Tug Boat', status: 'Active', location: 'Merak', lastInspection: '2024-05-05' },
  { id: 'v7', name: 'Arimbi Baruna', type: 'Tug Boat', status: 'Active', location: 'Belawan', lastInspection: '2024-05-18' },
  { id: 'v8', name: 'Rasuna Baruna', type: 'Tug Boat', status: 'Under Maintenance', location: 'Singapore Dock', lastInspection: '2024-04-30' },
  { id: 'v9', name: 'Intan Baruna', type: 'Tug Boat', status: 'Active', location: 'Jakarta Port', lastInspection: '2024-05-20' },
  { id: 'v10', name: 'Kartini Baruna', type: 'Tug Boat', status: 'Active', location: 'Surabaya Port', lastInspection: '2024-05-22' }
];

export const SUPERINTENDENTS = [
  { name: 'Bambang Irawan', email: 'bambang.si1@baruna.local', ships: ['v1', 'v2', 'v3', 'v4', 'v5'] },
  { name: 'Heri Susanto', email: 'heri.si2@baruna.local', ships: ['v6', 'v7', 'v8', 'v9', 'v10'] }
];

export const PICS = [
  { name: 'Andi Wijaya', email: 'andi.pic1@baruna.local', ships: ['v1', 'v2', 'v3'] },
  { name: 'Budi Santoso', email: 'budi.pic2@baruna.local', ships: ['v4', 'v5', 'v6'] },
  { name: 'Citra Lestari', email: 'citra.pic3@baruna.local', ships: ['v7', 'v8'] },
  { name: 'Dedi Kurniawan', email: 'dedi.pic4@baruna.local', ships: ['v9', 'v10'] }
];

export const INITIAL_CREW: VesselCrew[] = INITIAL_VESSELS.map(v => {
  const si = SUPERINTENDENTS.find(s => s.ships.includes(v.id));
  const pic = PICS.find(p => p.ships.includes(v.id));
  
  return {
    shipId: v.id,
    captain: { 
      role: 'Captain', name: `Capt. ${v.name.split(' ')[0]} User`, email: `captain.${v.id}@baruna.local`, password: 'pass123',
      signOn: '2024-01-15', signOff: '2024-07-15'
    },
    chiefOfficer: { 
      role: 'Chief Officer', name: `C/O ${v.name.split(' ')[0]} User`, email: `co.${v.id}@baruna.local`, password: 'pass123',
      signOn: '2024-02-10', signOff: '2024-08-10'
    },
    chiefEngineer: { 
      role: 'Chief Engineer', name: `C/E ${v.name.split(' ')[0]} User`, email: `ce.${v.id}@baruna.local`, password: 'pass123',
      signOn: '2023-12-01', signOff: '2024-06-01'
    },
    // FIX: Changed pic and superintendent from objects to strings (identifying by name) to match the string type in VesselCrew interface
    pic: pic?.name || '',
    superintendent: si?.name || ''
  };
});

export const DEFAULT_USER = {
  name: 'Fikri Haikal',
  role: 'IT Analyst PMS',
  email: 'fikri@baruna.local',
  password: 'fikri123'
};
