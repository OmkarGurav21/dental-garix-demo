export interface ClinicConcern {
  id: string
  title: string
  subtitle: string
  duration: string
  chair: string
  icon: string
}

export interface DrugPreset {
  name: string
  dosage: string
  timing: string
  days: number
  category: string
}

export interface ClinicConfig {
  id: string
  name: string
  shortName: string
  tagline: string
  heroDescription: string
  bookingTitle: string
  bookingCta: string
  location: string
  fullAddress: string
  phone: string
  whatsappNumber: string
  upiId: string
  regNumber: string
  uhidPrefix: string
  timings: string
  timingsSub: string
  carePromiseTitle: string
  carePromiseSub: string
  emergencyBanner: {
    title: string
    subtitle: string
  }
  leadDoctor: {
    name: string
    title: string
    qualification: string
    regLabel: string
    signoffTitle: string
    experience: string
    avatar: string
  }
  concerns: ClinicConcern[]
  chairs: string[]
  commonProcedures: string[]
  drugPresets: DrugPreset[]
  defaultRxNotes: string
}

export const defaultClinic: ClinicConfig = {
  id: 'garix-clinic',
  name: 'Garix Care Clinic',
  shortName: 'Garix Care',
  tagline: 'Smart Digital Healthcare & Zero-Wait Clinic Care',
  heroDescription: 'Modern, digital-first clinical care. Live queue tracker eliminates waiting room anxiety.',
  bookingTitle: 'Book Clinic Consultation',
  bookingCta: 'Schedule Clinic Appointment',
  location: 'Koregaon Park, Pune',
  fullAddress: 'Garix Care Clinic, 3rd Floor, Metro Vista, Fergusson College Road, Shivajinagar, Pune 411005',
  phone: '+91 83296 50472',
  whatsappNumber: '918329650472',
  upiId: 'garixcare@icici',
  regNumber: 'MH-CLN-2024-884',
  uhidPrefix: 'CLN-PT',
  timings: '10:00 AM – 8:30 PM',
  timingsSub: 'Mon – Sat • Sunday by Appt',
  carePromiseTitle: 'Zero-Wait Care',
  carePromiseSub: 'Live Token & e-Rx Sync',
  emergencyBanner: {
    title: 'Urgent Symptoms or Medical Emergency?',
    subtitle: 'Direct priority line to duty doctor',
  },
  leadDoctor: {
    name: 'Dr. Alex Morgan',
    title: 'Senior Consultant Physician',
    qualification: 'MBBS, MD (General Medicine)',
    regLabel: 'M.C.I. Reg: #48921-A',
    signoffTitle: 'Consulting Physician',
    experience: '12+ Years Clinical Practice',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80',
  },
  concerns: [
    {
      id: 'consultation',
      title: 'General Consultation & Checkup',
      subtitle: 'Fever, fatigue, cough, routine health checkup, or second opinion',
      duration: '20 min',
      chair: 'Room 1 (Consultation)',
      icon: 'Stethoscope',
    },
    {
      id: 'acute',
      title: 'Acute Pain or Sudden Symptoms',
      subtitle: 'Migraine, infection, allergies, stomach pain, or urgent discomfort',
      duration: '30 min',
      chair: 'Room 1 (Consultation)',
      icon: 'Activity',
    },
    {
      id: 'followup',
      title: 'Follow-up & Report Review',
      subtitle: 'Lab report discussion, prescription renewal, or recovery check',
      duration: '15 min',
      chair: 'Room 1 (Consultation)',
      icon: 'FileText',
    },
    {
      id: 'procedure',
      title: 'Outpatient Procedure & Care',
      subtitle: 'Minor procedure, dressing, injections, or specialized session',
      duration: '30 min',
      chair: 'Procedure Suite 2',
      icon: 'Sparkles',
    },
    {
      id: 'preventive',
      title: 'Preventive Screening & Vitals',
      subtitle: 'BP, diabetes monitoring, annual wellness check, or diagnostics',
      duration: '25 min',
      chair: 'Diagnostics Suite 3',
      icon: 'ShieldCheck',
    },
    {
      id: 'specialist',
      title: 'Specialist Evaluation & Care Plan',
      subtitle: 'Long-term condition management or personalized treatment roadmap',
      duration: '45 min',
      chair: 'Procedure Suite 2',
      icon: 'HeartPulse',
    }
  ],
  chairs: ['Room 1 (Consultation)', 'Procedure Suite 2', 'Diagnostics Suite 3'],
  commonProcedures: [
    'General Consultation & Assessment',
    'Follow-up & Lab Report Review',
    'Acute Infection Management',
    'Chronic Care Review (BP / Diabetes)',
    'Minor Outpatient Procedure',
    'Preventive Health Screening',
    'Allergy & Immunity Evaluation',
    'Wound Dressing & Post-Op Care',
    'Specialist Second Opinion'
  ],
  drugPresets: [
    { name: 'Paracetamol 650mg (Dolo 650)', dosage: '650mg', timing: '1-1-1 (SOS Fever/Pain)', days: 3, category: 'Analgesic' },
    { name: 'Augmentin 625mg', dosage: '625mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibiotic' },
    { name: 'Azithromycin 500mg', dosage: '500mg', timing: '1-0-0 (Before Food)', days: 3, category: 'Antibiotic' },
    { name: 'Pantoprazole 40mg (Pan 40)', dosage: '40mg', timing: '1-0-0 (Before Breakfast)', days: 5, category: 'Antacid' },
    { name: 'Cetirizine 10mg', dosage: '10mg', timing: '0-0-1 (Bedtime)', days: 5, category: 'Antihistamine' },
    { name: 'Montelukast + Levocetirizine', dosage: '1 Tab', timing: '0-0-1 (After Dinner)', days: 7, category: 'Allergy' },
    { name: 'Aceclofenac + Paracetamol (Zerodol-P)', dosage: '1 Tab', timing: '1-0-1 (After Food)', days: 3, category: 'Pain & Swelling' },
    { name: 'Ibuprofen 400mg', dosage: '400mg', timing: '1-0-1 (After Food)', days: 3, category: 'Pain Relief' },
    { name: 'Amoxicillin 500mg', dosage: '500mg', timing: '1-0-1 (After Food)', days: 5, category: 'Antibiotic' },
    { name: 'Omeprazole 20mg (Omez)', dosage: '20mg', timing: '1-0-0 (Before Food)', days: 5, category: 'Antacid' },
    { name: 'Chymoral Forte (Trypsin)', dosage: '1 Tab', timing: '1-1-1 (Empty Stomach)', days: 5, category: 'Anti-edema' },
    { name: 'Multivitamin & B-Complex', dosage: '1 Cap', timing: '0-1-0 (After Lunch)', days: 15, category: 'Supplement' },
    { name: 'ORS Electrolyte Sachet', dosage: '1 Sachet in 1L', timing: 'Sip throughout day', days: 3, category: 'Hydration' },
    { name: 'Betadine Antiseptic Solution', dosage: 'Topical', timing: 'Twice daily application', days: 5, category: 'Topical Care' },
  ],
  defaultRxNotes: 'Take prescribed medications after meals as directed. Stay hydrated and follow up if symptoms persist.',
}

export const clinicPresets: Record<string, Partial<ClinicConfig>> = {
  derma: {
    id: 'derma-clinic',
    name: 'Radiant Skin & Hair Clinic',
    shortName: 'Radiant Skin',
    tagline: 'Clinical Dermatology, Laser & Hair Restoration',
    heroDescription: 'Specialized skin, hair, and aesthetic dermatology with zero-wait digital booking.',
    bookingTitle: 'Book Skin & Hair Consultation',
    bookingCta: 'Schedule Dermatology Visit',
    location: 'Sinhgad Road, Pune',
    fullAddress: 'Radiant Skin & Hair Clinic, 2nd Floor, Anant Arcade, Sinhgad Road, Pune 411051',
    regNumber: 'MH-DRM-2024-412',
    uhidPrefix: 'SKN-PT',
    carePromiseTitle: 'Specialist Care',
    carePromiseSub: 'US-FDA Approved Lasers',
    emergencyBanner: {
      title: 'Severe Skin Flare-up or Allergy?',
      subtitle: 'Priority consultation line to dermatology desk',
    },
    leadDoctor: {
      name: 'Dr. Aarav Kulkarni',
      title: 'Consultant Dermatologist & Trichologist',
      qualification: 'MBBS, MD (Dermatology & Venereology)',
      regLabel: 'M.C.I. Reg: #51290-D',
      signoffTitle: 'Consultant Dermatologist',
      experience: '15+ Years Clinical Practice',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
    },
    concerns: [
      {
        id: 'acne',
        title: 'Acne, Scars & Pigmentation',
        subtitle: 'Active breakouts, melasma, dark spots, or scar revision',
        duration: '20 min',
        chair: 'Room 1 (Consultation)',
        icon: 'Sparkles',
      },
      {
        id: 'hair',
        title: 'Hair Fall, PRP & Transplant',
        subtitle: 'Thinning hair, dandruff, PRP therapy, or hair restoration',
        duration: '30 min',
        chair: 'Procedure Suite 2',
        icon: 'Activity',
      },
      {
        id: 'laser',
        title: 'Laser & Aesthetic Procedures',
        subtitle: 'Laser hair reduction, chemical peel, or anti-aging session',
        duration: '45 min',
        chair: 'Laser Suite 3',
        icon: 'ShieldCheck',
      },
      {
        id: 'clinical',
        title: 'Eczema, Psoriasis & Allergies',
        subtitle: 'Chronic rashes, fungal infections, vitiligo, or nail care',
        duration: '20 min',
        chair: 'Room 1 (Consultation)',
        icon: 'Stethoscope',
      },
      {
        id: 'dermatosurgery',
        title: 'Mole, Wart & Tag Removal',
        subtitle: 'Minor dermatosurgery, radiofrequency, or cryotherapy',
        duration: '30 min',
        chair: 'Procedure Suite 2',
        icon: 'HeartPulse',
      },
      {
        id: 'followup',
        title: 'Treatment Follow-up & Review',
        subtitle: 'Progress assessment or skincare regimen renewal',
        duration: '15 min',
        chair: 'Room 1 (Consultation)',
        icon: 'FileText',
      },
    ],
    chairs: ['Room 1 (Consultation)', 'Procedure Suite 2', 'Laser Suite 3'],
    commonProcedures: [
      'Dermatology Consultation',
      'Chemical Peel Session',
      'PRP Hair Therapy',
      'Laser Hair Reduction',
      'Acne Scar Microneedling',
      'Radiofrequency Wart Removal',
      'Vitiligo Follow-up',
      'Hair Transplant Assessment',
    ],
    drugPresets: [
      { name: 'Adapalene + Clindamycin Gel', dosage: 'Pea-sized', timing: '0-0-1 (Night topical)', days: 30, category: 'Topical Acne' },
      { name: 'Azelaic Acid 15% Cream', dosage: 'Thin layer', timing: '0-0-1 (Night)', days: 30, category: 'Pigmentation' },
      { name: 'Doxycycline 100mg', dosage: '100mg', timing: '1-0-1 (After Food)', days: 10, category: 'Antibiotic' },
      { name: 'Levocetirizine 5mg', dosage: '5mg', timing: '0-0-1 (Bedtime)', days: 7, category: 'Antihistamine' },
      { name: 'Itraconazole 200mg', dosage: '200mg', timing: '1-0-0 (After Breakfast)', days: 14, category: 'Antifungal' },
      { name: 'Biotin + Amino Hair Supplement', dosage: '1 Tab', timing: '0-1-0 (After Lunch)', days: 30, category: 'Trichology' },
      { name: 'Broad-Spectrum Sunscreen SPF 50', dosage: '2-finger rule', timing: 'Morning & Noon', days: 30, category: 'Photoprotection' },
    ],
    defaultRxNotes: 'Apply broad-spectrum SPF 50 sunscreen every morning. Avoid harsh scrubs and follow up in 2 weeks.',
  },
  dental: {
    id: 'dental-studio',
    name: 'Garix Dental Studio',
    shortName: 'Garix Dental',
    tagline: 'Modern Digital Dentistry & Gentle Oral Care',
    heroDescription: 'Gentle, digital-first dental care. Live queue tracker eliminates waiting room anxiety.',
    bookingTitle: 'Book Dental Consultation',
    bookingCta: 'Schedule Dental Appointment',
    location: 'Koregaon Park, Pune',
    regNumber: 'MH-DEN-2024-884',
    uhidPrefix: 'DEN-PT',
    carePromiseTitle: 'Zero-Anxiety Care',
    carePromiseSub: 'Computerized Numbing',
    emergencyBanner: {
      title: 'Severe Toothache or Trauma?',
      subtitle: 'Direct emergency line to duty dentist',
    },
    leadDoctor: {
      name: 'Dr. Ananya Patil',
      title: 'Senior Dental Surgeon & Specialist',
      qualification: 'BDS, MDS (Prosthodontics & Implantology)',
      regLabel: 'D.C.I. Reg: #48921-A',
      signoffTitle: 'Treating Dental Surgeon',
      experience: '12+ Years Clinical Practice',
      avatar: 'https://images.unsplash.com/photo-1594824813586-7a4c49872e42?w=400&q=80',
    },
    concerns: [
      {
        id: 'toothache',
        title: 'Toothache & Sensitivity',
        subtitle: 'Sharp pain, sensitivity to hot/cold, or pain while biting',
        duration: '30 min',
        chair: 'Operatory 1',
        icon: 'Activity',
      },
      {
        id: 'cleaning',
        title: 'Cleaning & Whitening',
        subtitle: 'Routine plaque removal, tartar cleaning, and fresh breath',
        duration: '30 min',
        chair: 'Operatory 2 (Aesthetic)',
        icon: 'Sparkles',
      },
      {
        id: 'braces',
        title: 'Alignment & Clear Aligners',
        subtitle: 'Gaps, crowding, metal braces or invisible clear aligners',
        duration: '30 min',
        chair: 'Operatory 1',
        icon: 'Smile',
      },
      {
        id: 'missing',
        title: 'Implants & Crowns',
        subtitle: 'Artificial tooth replacement, dental crown, or permanent implant',
        duration: '45 min',
        chair: 'Operatory 3 (Surgical)',
        icon: 'ShieldCheck',
      },
      {
        id: 'emergency',
        title: 'Swelling & Bleeding Gums',
        subtitle: 'Swollen face/gums, bleeding while brushing, or chipped tooth',
        duration: '20 min',
        chair: 'Operatory 3 (Surgical)',
        icon: 'AlertCircle',
      },
      {
        id: 'checkup',
        title: 'Routine Dental Checkup',
        subtitle: 'General oral checkup, X-ray evaluation, or second opinion',
        duration: '20 min',
        chair: 'Operatory 1',
        icon: 'ScanFace',
      }
    ],
    chairs: ['Operatory 1', 'Operatory 2 (Aesthetic)', 'Operatory 3 (Surgical)'],
    commonProcedures: [
      'Routine Dental Checkup',
      'Root Canal Treatment (Sitting 1)',
      'Crown Prep & Digital Scan',
      'Ultrasonic Scaling & Polishing',
      'Composite Filling',
      'Surgical Extraction',
      'Orthodontic Checkup',
    ],
    defaultRxNotes: 'Warm saline gargles 3 times daily. Avoid hard chewing on treated side.',
  },
}

export function getClinicConfig(): ClinicConfig {
  if (typeof window === 'undefined') return defaultClinic
  const params = new URLSearchParams(window.location.search)
  const clinicKey = params.get('clinic')?.toLowerCase()
  if (clinicKey && clinicPresets[clinicKey]) {
    const preset = clinicPresets[clinicKey]
    return {
      ...defaultClinic,
      ...preset,
      emergencyBanner: {
        ...defaultClinic.emergencyBanner,
        ...(preset.emergencyBanner || {}),
      },
      leadDoctor: {
        ...defaultClinic.leadDoctor,
        ...(preset.leadDoctor || {}),
      },
    }
  }
  return defaultClinic
}
