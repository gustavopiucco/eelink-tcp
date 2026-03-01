export interface DeviceInfo {
  language: string | null;
  timezone: number | null;
  systemVersion: number | null;
  appVersion: number | null;
  psVersion: number | null;
  psOriginalSize: number | null;
  psCompressedSize: number | null;
  psChecksum: number | null;
}

export interface ConnectionState {
  clientId: string; // UUID v4
  clientAddress: string; // IP:Port for logging
  isAuthenticated: boolean;
  imei: string | null;
  rat: number | null;
  batteryVoltage: number | null;
  deviceInfo: DeviceInfo;
  lastPosition: Position | null;
  lastActivity: Date;
  connectedAt: Date;
}

export interface PacketHeader {
  pid: number;
  size: number;
  sequence: number;
}

export interface Packet {
  header: PacketHeader;
  content: Buffer;
}

export interface LTEServingCell {
  mcc: number;
  mnc: number;
  lac: number;
  tac: number;
  cid: number;
  ta: number;
  pcid: number;
  earfcn: number;
  rsrp: number;
}

export interface LTENeighborCell {
  pcid: number;
  earfcn: number;
  rsrp: number;
}

export interface WiFiCell {
  bssid: string;
  rssi: number;
}

export interface BsidServingCell {
  mcc: number;
  mnc: number;
  lac: number;
  cid: number;
  rxLev: number;
}

export interface BsidNeighborCell {
  lac: number;
  ci: number;
  rxLev: number;
}

export interface BssHotspot {
  bssid: string;
  rssi: number;
}

export interface Position {
  time: number;
  mask: number;
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  speed: number | null;
  course: number | null;
  satellites: number | null;
  bsid0?: BsidServingCell | null;
  bsid1?: BsidNeighborCell | null;
  bsid2?: BsidNeighborCell | null;
  bss0?: BssHotspot | null;
  bss1?: BssHotspot | null;
  bss2?: BssHotspot | null;
  rat: number | null;
  lteServingCell?: LTEServingCell | null;
  lteNeighborCells?: LTENeighborCell[];
  wifiCells?: WiFiCell[];
}

export interface Hardware {
  batteryVoltage: number | null;
}