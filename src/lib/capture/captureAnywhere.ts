// Feature 10: Capture Anywhere Pipeline Engine
// Multi-Channel Intake, Bounding Box Pixel Provenance, Perceptual Hash Duplicate Detection, UPI / WhatsApp / Invoice Parsing

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface ExtractedField<T> {
  value: T;
  confidencePct: number;
  bbox: BoundingBox;
}

export interface CapturedDocument {
  id: string;
  source: 'MOBILE_CAMERA' | 'WHATSAPP_UPI' | 'EMAIL_DROPZONE' | 'DESKTOP_SCAN';
  fileName: string;
  receivedAt: string;
  perceptualHash: string;
  isDuplicate: boolean;
  status: 'EXTRACTED' | 'REVIEWED' | 'POSTED_TO_LEDGER';
  vendorName: ExtractedField<string>;
  taxId: ExtractedField<string>; // GSTIN or US EIN
  invoiceNumber: ExtractedField<string>;
  date: ExtractedField<string>;
  totalAmount: ExtractedField<number>;
  taxAmount: ExtractedField<number>;
  lineItemsCount: number;
  journalEntryRef?: string;
}

export class CaptureAnywhereEngine {
  private documents: CapturedDocument[] = [];

  constructor() {
    this.initDefaultDocuments();
  }

  private initDefaultDocuments() {
    this.documents = [
      {
        id: 'CAP-DOC-001',
        source: 'WHATSAPP_UPI',
        fileName: 'WhatsApp_Image_UPI_Dinner_Nov26.jpg',
        receivedAt: '2026-11-04 14:22:10',
        perceptualHash: 'e7a4b1c8f39021da',
        isDuplicate: false,
        status: 'EXTRACTED',
        vendorName: {
          value: 'Trattoria Bella Vista & Bar',
          confidencePct: 98.4,
          bbox: { ymin: 12, xmin: 15, ymax: 22, xmax: 65 }
        },
        taxId: {
          value: '29AABCT1332M1ZG',
          confidencePct: 99.1,
          bbox: { ymin: 24, xmin: 15, ymax: 30, xmax: 52 }
        },
        invoiceNumber: {
          value: 'TBV-2026-9041',
          confidencePct: 97.2,
          bbox: { ymin: 32, xmin: 15, ymax: 38, xmax: 48 }
        },
        date: {
          value: '2026-11-04',
          confidencePct: 99.5,
          bbox: { ymin: 32, xmin: 60, ymax: 38, xmax: 88 }
        },
        totalAmount: {
          value: 185.50,
          confidencePct: 99.8,
          bbox: { ymin: 82, xmin: 55, ymax: 92, xmax: 88 }
        },
        taxAmount: {
          value: 24.20,
          confidencePct: 96.5,
          bbox: { ymin: 74, xmin: 55, ymax: 80, xmax: 88 }
        },
        lineItemsCount: 4
      },
      {
        id: 'CAP-DOC-002',
        source: 'MOBILE_CAMERA',
        fileName: 'SFO_Airport_Taxi_Uber_Receipt.pdf',
        receivedAt: '2026-11-03 21:05:44',
        perceptualHash: 'a1b2c3d4e5f67890',
        isDuplicate: false,
        status: 'POSTED_TO_LEDGER',
        vendorName: {
          value: 'Uber Technologies Inc.',
          confidencePct: 99.9,
          bbox: { ymin: 10, xmin: 10, ymax: 18, xmax: 50 }
        },
        taxId: {
          value: 'EIN-45-2859918',
          confidencePct: 98.7,
          bbox: { ymin: 20, xmin: 10, ymax: 26, xmax: 42 }
        },
        invoiceNumber: {
          value: 'UBR-SFO-88192',
          confidencePct: 99.0,
          bbox: { ymin: 28, xmin: 10, ymax: 34, xmax: 45 }
        },
        date: {
          value: '2026-11-03',
          confidencePct: 99.8,
          bbox: { ymin: 28, xmin: 65, ymax: 34, xmax: 90 }
        },
        totalAmount: {
          value: 64.20,
          confidencePct: 99.9,
          bbox: { ymin: 80, xmin: 60, ymax: 88, xmax: 90 }
        },
        taxAmount: {
          value: 5.40,
          confidencePct: 98.1,
          bbox: { ymin: 72, xmin: 60, ymax: 78, xmax: 90 }
        },
        lineItemsCount: 1,
        journalEntryRef: 'JE-2026-11-0082'
      },
      {
        id: 'CAP-DOC-003',
        source: 'EMAIL_DROPZONE',
        fileName: 'Duplicate_Expense_Scan_Nov02.jpg',
        receivedAt: '2026-11-04 11:15:00',
        perceptualHash: 'e7a4b1c8f39021da', // MATCHES CAP-DOC-001 (Simulated duplicate receipt attempt)
        isDuplicate: true,
        status: 'EXTRACTED',
        vendorName: {
          value: 'Trattoria Bella Vista & Bar',
          confidencePct: 98.4,
          bbox: { ymin: 12, xmin: 15, ymax: 22, xmax: 65 }
        },
        taxId: {
          value: '29AABCT1332M1ZG',
          confidencePct: 99.1,
          bbox: { ymin: 24, xmin: 15, ymax: 30, xmax: 52 }
        },
        invoiceNumber: {
          value: 'TBV-2026-9041',
          confidencePct: 97.2,
          bbox: { ymin: 32, xmin: 15, ymax: 38, xmax: 48 }
        },
        date: {
          value: '2026-11-04',
          confidencePct: 99.5,
          bbox: { ymin: 32, xmin: 60, ymax: 38, xmax: 88 }
        },
        totalAmount: {
          value: 185.50,
          confidencePct: 99.8,
          bbox: { ymin: 82, xmin: 55, ymax: 92, xmax: 88 }
        },
        taxAmount: {
          value: 24.20,
          confidencePct: 96.5,
          bbox: { ymin: 74, xmin: 55, ymax: 80, xmax: 88 }
        },
        lineItemsCount: 4
      }
    ];
  }

  public getDocuments(): CapturedDocument[] {
    return [...this.documents];
  }

  public approveAndPost(docId: string): { success: boolean; journalRef: string } {
    const doc = this.documents.find(d => d.id === docId);
    if (!doc) return { success: false, journalRef: '' };

    if (doc.isDuplicate) {
      throw new Error(`Cannot post duplicate receipt: matches perceptual hash of ${doc.perceptualHash}`);
    }

    doc.status = 'POSTED_TO_LEDGER';
    doc.journalEntryRef = `JE-2026-11-${Math.floor(1000 + Math.random() * 9000)}`;
    return { success: true, journalRef: doc.journalEntryRef };
  }

  public simulateIntake(params: {
    source: CapturedDocument['source'];
    vendor: string;
    amount: number;
    tax: number;
  }): CapturedDocument {
    const newDoc: CapturedDocument = {
      id: `CAP-DOC-00${this.documents.length + 1}`,
      source: params.source,
      fileName: `Intake_${params.vendor.replace(/\s+/g, '_')}_${Date.now()}.png`,
      receivedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      perceptualHash: Math.random().toString(16).slice(2, 18),
      isDuplicate: false,
      status: 'EXTRACTED',
      vendorName: {
        value: params.vendor,
        confidencePct: 99.2,
        bbox: { ymin: 14, xmin: 15, ymax: 24, xmax: 60 }
      },
      taxId: {
        value: 'EIN-84-9182374',
        confidencePct: 98.0,
        bbox: { ymin: 26, xmin: 15, ymax: 32, xmax: 45 }
      },
      invoiceNumber: {
        value: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
        confidencePct: 98.9,
        bbox: { ymin: 34, xmin: 15, ymax: 40, xmax: 40 }
      },
      date: {
        value: new Date().toISOString().slice(0, 10),
        confidencePct: 99.8,
        bbox: { ymin: 34, xmin: 65, ymax: 40, xmax: 88 }
      },
      totalAmount: {
        value: params.amount,
        confidencePct: 99.7,
        bbox: { ymin: 80, xmin: 60, ymax: 88, xmax: 88 }
      },
      taxAmount: {
        value: params.tax,
        confidencePct: 97.4,
        bbox: { ymin: 72, xmin: 60, ymax: 78, xmax: 88 }
      },
      lineItemsCount: 2
    };

    this.documents.unshift(newDoc);
    return newDoc;
  }
}
