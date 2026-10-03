export interface ClinicConfig {
  id: string
  name: string
  tagline: string
  location: string
  leadDoctor: {
    name: string
    title: string
    qualification: string
    experience: string
    avatar: string
  }
  concerns: {
    id: string
    title: string
    subtitle: string
    duration: string
    chair: string
    icon: string
  }[]
  chairs: string[]
}

export const defaultClinic: ClinicConfig = {
  id: 'garix',
  name: 'Garix Dental Studio',
  tagline: 'Modern Digital Dentistry & Gentle Oral Care',
  location: 'Koregaon Park, Pune',
  leadDoctor: {
    name: 'Dr. Alex Morgan',
    title: 'Senior Dental Surgeon & Specialist',
    qualification: 'BDS, MDS (Oral & Maxillofacial)',
    experience: '12+ Years Clinical Practice',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80',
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
      title: 'Cleaning & Yellow Stains',
      subtitle: 'Routine plaque removal, tartar cleaning, and fresh breath',
      duration: '30 min',
      chair: 'Operatory 2 (Aesthetic)',
      icon: 'Sparkles',
    },
    {
      id: 'braces',
      title: 'Crooked Teeth & Alignment',
      subtitle: 'Gaps, crowding, metal braces or invisible clear aligners',
      duration: '30 min',
      chair: 'Operatory 1',
      icon: 'Smile',
    },
    {
      id: 'missing',
      title: 'Missing Tooth / Replacement',
      subtitle: 'Need a new artificial tooth, dental crown, or permanent implant',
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
      title: 'Routine Checkup & Consultation',
      subtitle: 'General oral checkup, doctor consultation, or second opinion',
      duration: '20 min',
      chair: 'Operatory 1',
      icon: 'ScanFace',
    }
  ],
  chairs: ['Operatory 1 (Diagnostic)', 'Operatory 2 (Aesthetic)', 'Operatory 3 (Surgical)']
}

export const clinicPresets: Record<string, Partial<ClinicConfig>> = {
  mankar: {
    id: 'mankar',
    name: 'Mankar Dental Hospital & Laser Center',
    tagline: 'Pune’s Pioneer in Painless Family & Laser Dentistry',
    location: 'Shivajinagar, Pune',
    leadDoctor: {
      name: 'Dr. Sanjay Mankar',
      title: 'Senior Dental Surgeon & Specialist',
      qualification: 'BDS, MDS, FICD',
      experience: '22+ Years Serving Pune',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
    }
  },
  smilecraft: {
    id: 'smilecraft',
    name: 'SmileCraft Dental Clinic',
    tagline: 'Artisanal Cosmetic Dentistry & Veneers',
    location: 'Baner, Pune',
    leadDoctor: {
      name: 'Dr. Ananya Patil',
      title: 'Cosmetic Dentist & Specialist',
      qualification: 'MDS (Orthodontics & Dentofacial Orthopedics)',
      experience: '10+ Years Experience',
      avatar: 'https://images.unsplash.com/photo-1594824813586-7a4c49872e42?w=400&q=80',
    }
  }
}

export function getClinicConfig(): ClinicConfig {
  if (typeof window === 'undefined') return defaultClinic
  const params = new URLSearchParams(window.location.search)
  const clinicKey = params.get('clinic')?.toLowerCase()
  if (clinicKey && clinicPresets[clinicKey]) {
    return {
      ...defaultClinic,
      ...clinicPresets[clinicKey],
      leadDoctor: {
        ...defaultClinic.leadDoctor,
        ...(clinicPresets[clinicKey].leadDoctor || {})
      }
    }
  }
  return defaultClinic
}
