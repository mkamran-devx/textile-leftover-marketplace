import { mockPendingSellers } from './mockData';

export const MANUAL_CHECKS = [
  'NTN certificate verified against FBR records',
  'CNIC image is legible and matches the applicant',
  'Business address and contact details are consistent',
];

export const REJECTION_REASONS = [
  'Documents are unreadable or incomplete',
  'NTN could not be verified',
  'CNIC does not match the NTN holder',
  'Business is not eligible for this marketplace',
  'Other',
];

const docs = (slug) => [
  { id: `${slug}-ntn`, kind: 'ntn', label: 'NTN registration certificate', file: `${slug}-ntn.pdf`, size: '412 KB' },
  { id: `${slug}-cnic`, kind: 'cnic', label: 'Owner CNIC (front and back)', file: `${slug}-cnic.jpg`, size: '1.2 MB' },
  { id: `${slug}-biz`, kind: 'business', label: 'Business proof (utility bill)', file: `${slug}-utility-bill.pdf`, size: '688 KB' },
];

const emailCheck = { label: 'Email is not linked to another account', ok: true };

export const applicationDetails = {
  'V-201': {
    owner: 'Rana Tahir Mehmood',
    phone: '+92 52 4561230',
    city: 'Sialkot',
    address: 'Plot 31, Small Industrial Estate, Sialkot',
    documents: docs('sialkot-sports'),
    extraChecks: [emailCheck, { label: 'Business name found on the FBR active taxpayer list', ok: true }],
  },
  'V-202': {
    owner: 'Chaudhry Bilal Ahmed',
    phone: '+92 61 7788120',
    city: 'Multan',
    address: 'Warehouse 4, Vehari Road, Multan',
    documents: docs('multan-cotton'),
    extraChecks: [emailCheck, { label: 'Business name found on the FBR active taxpayer list', ok: true }],
  },
  'V-203': {
    owner: 'Hafiz Usman Ghani',
    phone: '+92 55 3345098',
    city: 'Gujranwala',
    address: 'Block C, Industrial Area, Gujranwala',
    documents: docs('gujranwala-fabrics'),
    extraChecks: [
      emailCheck,
      {
        label: 'Business name found on the FBR active taxpayer list',
        ok: false,
        hint: 'No exact match. Confirm the registered name on the certificate before approving.',
      },
    ],
  },
  'V-198': {
    owner: 'Sheikh Adnan Iqbal',
    phone: '+92 41 2630045',
    city: 'Faisalabad',
    address: 'Plot 12, Millat Chowk, Faisalabad',
    documents: docs('faisalabad-weavers'),
    extraChecks: [emailCheck, { label: 'Business name found on the FBR active taxpayer list', ok: true }],
  },
  'V-199': {
    owner: 'Mirza Farhan Baig',
    phone: '+92 21 3567788',
    city: 'Karachi',
    address: 'Unit 8, SITE Industrial Area, Karachi',
    documents: docs('karachi-silks'),
    extraChecks: [emailCheck, { label: 'Business name found on the FBR active taxpayer list', ok: true }],
  },
  'V-200': {
    owner: 'Zahid Mahmood',
    phone: '+92 42 3541209',
    city: 'Lahore',
    address: 'Shop 5, Azam Cloth Market, Lahore',
    documents: docs('lahore-garment'),
    extraChecks: [
      emailCheck,
      {
        label: 'Business name found on the FBR active taxpayer list',
        ok: false,
        hint: 'No exact match. Confirm the registered name on the certificate before approving.',
      },
    ],
  },
};

const reviewedSellers = [
  {
    id: 'V-198',
    name: 'Faisalabad Weavers',
    email: 'accounts@faisalabadweavers.pk',
    ntn: '4412398-1',
    cnic: '33100-4412398-1',
    appliedOn: '2026-11-20',
    businessType: 'FACTORY',
    status: 'APPROVED',
    reviewedOn: '2026-11-21',
  },
  {
    id: 'V-199',
    name: 'Karachi Silks',
    email: 'trade@karachisilks.pk',
    ntn: '7781203-5',
    cnic: '42101-7781203-5',
    appliedOn: '2026-11-22',
    businessType: 'WHOLESALER',
    status: 'APPROVED',
    reviewedOn: '2026-11-23',
  },
  {
    id: 'V-200',
    name: 'Lahore Garment Traders',
    email: 'info@lahoregarment.pk',
    ntn: '2209981-3',
    cnic: '35202-2209981-4',
    appliedOn: '2026-11-24',
    businessType: 'WHOLESALER',
    status: 'REJECTED',
    reviewedOn: '2026-11-25',
    reason: 'CNIC does not match the NTN holder',
    note: 'The CNIC on file belongs to a different person than the NTN certificate. Please resubmit matching documents.',
  },
];

export const initialApplications = [
  ...mockPendingSellers.map((seller) => ({ ...seller, status: 'PENDING' })),
  ...reviewedSellers,
];