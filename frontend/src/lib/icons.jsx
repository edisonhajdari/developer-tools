import {
  Activity,
  ChartColumn,
  Cloud,
  Database,
  FileCode,
  LifeBuoy,
  Rocket,
  Server,
  Settings,
  Terminal,
  TriangleAlert,
  Workflow
} from 'lucide-react';

export const ICONS = {
  settings: Settings,
  database: Database,
  rocket: Rocket,
  triangleAlert: TriangleAlert,
  chartColumn: ChartColumn,
  fileCode: FileCode,
  workflow: Workflow,
  lifeBuoy: LifeBuoy,
  server: Server,
  activity: Activity,
  terminal: Terminal,
  cloud: Cloud
};

export const ICON_NAMES = Object.keys(ICONS);

export function resolveIcon(name) {
  return ICONS[name] || Settings;
}
