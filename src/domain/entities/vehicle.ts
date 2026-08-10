export interface VehicleInput {
  name: string;
  registration: string;
  type: string;
  capacity?: string;
  active: boolean;
  notes?: string;
}

export interface VehicleRecord extends VehicleInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}
