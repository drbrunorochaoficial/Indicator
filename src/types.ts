export type RepairType = 'TAP' | 'CONDUIT' | 'OTHER';

export interface AppState {
  age: string;
  height: string;
  weight: string;
  repairType: RepairType;
  lvEdv: string;
  lvEsv: string;
  lvMass: string;
  rvEdv: string;
  rvEsv: string;
  rvMass: string;
}
