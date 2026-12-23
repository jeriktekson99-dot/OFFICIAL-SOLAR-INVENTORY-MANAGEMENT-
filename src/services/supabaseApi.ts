import type {
  CategoryConfig,
  CustomerRecord,
  DispatchRecord,
  InventoryItem,
  ProjectRecord,
  StockMovement,
  Technician,
  UserAccountRecord,
  WarehouseSettingItem,
} from '../types/inventory';

export interface SupabaseBootstrapData {
  categories: CategoryConfig[];
  unitsOfMeasure: WarehouseSettingItem[];
  warehouseLocations: WarehouseSettingItem[];
  items: InventoryItem[];
  movements: StockMovement[];
  technicians: Technician[];
  customers: CustomerRecord[];
  projects: ProjectRecord[];
  dispatches: DispatchRecord[];
  accounts: UserAccountRecord[];
}

export async function fetchSupabaseBootstrap(): Promise<
  { configured: false } | { configured: true; data: SupabaseBootstrapData }
> {
  const res = await fetch('/api/supabase/bootstrap');
  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!res.ok) {
    let message = `Failed to load data from Supabase (HTTP ${res.status}).`;
    if (isJson) {
      try {
        const body = (await res.json()) as { error?: unknown };
        if (typeof body.error === 'string' && body.error.trim()) {
          message = body.error.trim();
        }
      } catch {
        // Keep fallback message
      }
    } else if (res.status === 404) {
      message = 'API route /api/supabase/bootstrap not found. Ensure the latest deployment includes /api/supabase.ts and vercel.json.';
    }
    throw new Error(message);
  }

  if (!isJson) {
    throw new Error(
      'Received an invalid response from /api/supabase/bootstrap. Ensure the serverless API route is deployed on Vercel.',
    );
  }
  return res.json();
}

export async function sendSupabaseRequest(
  path: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<boolean> {
  const res = await fetch(`/api/supabase${path}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return res.ok;
}
