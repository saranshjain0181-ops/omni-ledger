// Sovereign Edge & Extension Fabric Engine
// Enforces Data Passports, Jurisdictional Residency, and Capability-Secured Extensions

export type GeographicRegion = 'MUMBAI_INDIA' | 'FRANKFURT_EU' | 'VIRGINIA_US';
export type DataClassification = 'PUBLIC' | 'CONFIDENTIAL' | 'HIGHLY_SENSITIVE_FINANCIAL' | 'PERSONAL_IDENTIFIABLE';

export interface DataPassport {
  passportId: string;
  datasetName: string;
  classification: DataClassification;
  geographicResidency: GeographicRegion;
  crossBorderTransferAllowed: boolean;
  externalAIProcessingPermitted: boolean;
  statutoryRetentionYears: number;
  cryptoShreddingKeyId: string;
  activeEncryptedRecords: number;
}

export type ExtensionCapability =
  | 'READ_CERTIFIED_METRIC'
  | 'PROPOSE_DRAFT_JOURNAL'
  | 'INSPECT_AUDIT_LOG'
  | 'EXECUTE_CALCULATOR_DAG'
  | 'DISPATCH_WEBHOOK';

export interface ExtensionManifest {
  extensionId: string;
  name: string;
  version: string;
  publisher: string;
  description: string;
  requestedCapabilities: ExtensionCapability[];
  forbiddenCapabilities: string[]; // e.g. ["DIRECT_DATABASE_WRITE", "READ_SALARY_DATA"]
  wasmHash: string;
  isSandboxed: boolean;
  installed: boolean;
}

export class SovereignEdgeEngine {
  private passports: DataPassport[] = [];
  private extensions: ExtensionManifest[] = [];

  constructor() {
    this.initDefaultPassports();
    this.initDefaultExtensions();
  }

  private initDefaultPassports() {
    this.passports = [
      {
        passportId: 'dp-in-gst-2026',
        datasetName: 'Indian Entity GST Ledger & Invoices',
        classification: 'HIGHLY_SENSITIVE_FINANCIAL',
        geographicResidency: 'MUMBAI_INDIA',
        crossBorderTransferAllowed: false,
        externalAIProcessingPermitted: true, // Only inside India-compliant Gemini/Claude VPC endpoint
        statutoryRetentionYears: 8,
        cryptoShreddingKeyId: 'kms-mumbai-key-8812',
        activeEncryptedRecords: 24890
      },
      {
        passportId: 'dp-eu-gdpr-hrm',
        datasetName: 'European Workforce & Payroll Ledger',
        classification: 'PERSONAL_IDENTIFIABLE',
        geographicResidency: 'FRANKFURT_EU',
        crossBorderTransferAllowed: false,
        externalAIProcessingPermitted: false, // Strict GDPR: no third-party model transmission
        statutoryRetentionYears: 10,
        cryptoShreddingKeyId: 'kms-frankfurt-key-3391',
        activeEncryptedRecords: 1420
      },
      {
        passportId: 'dp-us-gaap-core',
        datasetName: 'US GAAP Consolidated General Ledger',
        classification: 'CONFIDENTIAL',
        geographicResidency: 'VIRGINIA_US',
        crossBorderTransferAllowed: true,
        externalAIProcessingPermitted: true,
        statutoryRetentionYears: 7,
        cryptoShreddingKeyId: 'kms-virginia-key-9042',
        activeEncryptedRecords: 184500
      }
    ];
  }

  private initDefaultExtensions() {
    this.extensions = [
      {
        extensionId: 'ext-stripe-auto-match',
        name: 'Stripe Settlement Auto-Matcher',
        version: '1.4.0',
        publisher: 'Omni Ecosystem Partners',
        description: 'Auto-reconciles daily Stripe payout batches against merchant bank feeds in seconds.',
        requestedCapabilities: ['READ_CERTIFIED_METRIC', 'PROPOSE_DRAFT_JOURNAL'],
        forbiddenCapabilities: ['DIRECT_DATABASE_WRITE', 'READ_SALARY_DATA'],
        wasmHash: '4a8f9b2c3d1e0f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a',
        isSandboxed: true,
        installed: true
      },
      {
        extensionId: 'ext-tally-bridge',
        name: 'TallyPrime XML Connector',
        version: '2.1.2',
        publisher: 'Bharat Fintech Labs',
        description: 'Bi-directional synchronization for Indian statutory ledgers with e-invoice QR compliance.',
        requestedCapabilities: ['PROPOSE_DRAFT_JOURNAL', 'INSPECT_AUDIT_LOG'],
        forbiddenCapabilities: ['DIRECT_DATABASE_WRITE', 'DISPATCH_ARBITRARY_NETWORK'],
        wasmHash: '9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a4a8f9b2c3d1e0f6a7b8c',
        isSandboxed: true,
        installed: true
      },
      {
        extensionId: 'ext-carbon-direct',
        name: 'CarbonDirect Scope 3 Factor Pull',
        version: '0.9.5',
        publisher: 'Climate Data Trust',
        description: 'Fetches verified supply chain emission factors to enrich purchase invoice ledger lines.',
        requestedCapabilities: ['READ_CERTIFIED_METRIC', 'DISPATCH_WEBHOOK'],
        forbiddenCapabilities: ['PROPOSE_DRAFT_JOURNAL', 'READ_SALARY_DATA'],
        wasmHash: '3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a4a8f9b2c3d1e0f6a7b8c9d0e1f2a',
        isSandboxed: true,
        installed: false
      }
    ];
  }

  public getDataPassports(): DataPassport[] {
    return [...this.passports];
  }

  public getExtensions(): ExtensionManifest[] {
    return [...this.extensions];
  }

  public toggleExtensionInstall(id: string): void {
    const ext = this.extensions.find(e => e.extensionId === id);
    if (ext) {
      ext.installed = !ext.installed;
    }
  }
}
