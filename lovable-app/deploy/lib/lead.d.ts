export interface LeadEnv {
  TURNSTILE_SECRET?: string;
  LOVABLE_LEAD_ENDPOINT?: string;
  LEAD_SHARED_SECRET?: string;
  LEAD_RATE_LIMIT?: string;
}
export interface Lead {
  name: string;
  email: string;
  phone: string;
  company: string;
  markets: string;
  notes: string;
  businessType: string;
  services: string[];
  consent: boolean;
  consentVersion: string;
}
export declare const BUSINESS_TYPES: Record<string, string>;
export declare const SERVICES: Record<string, string>;
export declare function onRequestPost(context: {
  request: Request;
  env: LeadEnv;
}): Promise<Response>;
export declare function validate(
  values: Record<string, unknown>,
  options?: { wizard?: boolean },
): Lead;
export declare function validateAnswers(values: Record<string, unknown>): Record<string, string>;
export declare function proofOf(secret: string, id: string): Promise<string>;
export declare function payload(
  lead: Lead,
  values: Record<string, unknown>,
  request: Request,
  source?: string,
): Record<string, string>;
