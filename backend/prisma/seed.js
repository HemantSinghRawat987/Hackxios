"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database...\n');
    // Clear existing data
    await prisma.auditLog.deleteMany();
    await prisma.burnoutScore.deleteMany();
    await prisma.doctorCheckin.deleteMany();
    await prisma.doctorActivity.deleteMany();
    await prisma.fhirTransfer.deleteMany();
    await prisma.fhirResource.deleteMany();
    await prisma.doctorConsent.deleteMany();
    await prisma.patientConsent.deleteMany();
    await prisma.user.deleteMany();
    console.log('✓ Cleared existing data\n');
    // Create demo users
    const hashedPassword = await bcrypt_1.default.hash('demo123', 10);
    const patient = await prisma.user.create({
        data: {
            email: 'pooja@gmail.com',
            password: hashedPassword,
            role: 'PATIENT',
            name: 'Pooja Sharma'
        }
    });
    console.log(`✓ Created patient: ${patient.email}`);
    const doctor = await prisma.user.create({
        data: {
            email: 'sarah@apollo.org',
            password: hashedPassword,
            role: 'DOCTOR',
            name: 'Dr. Sarah Verma',
            department: 'Cardiology',
            hospitalId: 'apollo_spectra'
        }
    });
    console.log(`✓ Created doctor: ${doctor.email}`);
    const doctor2 = await prisma.user.create({
        data: {
            email: 'arjun@apollo.org',
            password: hashedPassword,
            role: 'DOCTOR',
            name: 'Dr. Arjun Patel',
            department: 'Emergency',
            hospitalId: 'apollo_spectra'
        }
    });
    console.log(`✓ Created doctor: ${doctor2.email}`);
    const admin = await prisma.user.create({
        data: {
            email: 'admin@hospital.org',
            password: hashedPassword,
            role: 'ADMIN',
            name: 'Ms. Rao',
            hospitalId: 'apollo_spectra'
        }
    });
    console.log(`✓ Created admin: ${admin.email}\n`);
    // Create FHIR resources for patient
    const fhirResources = await prisma.fhirResource.createMany({
        data: [
            {
                resourceType: 'DiagnosticReport',
                resourceId: 'CBC_001',
                patientId: patient.id,
                provider: 'Apollo Labs',
                title: 'Complete Blood Count',
                description: 'Routine CBC panel',
                data: {
                    resourceType: 'DiagnosticReport',
                    status: 'final',
                    code: { text: 'Complete Blood Count' },
                    effectiveDateTime: '2025-12-20T10:00:00Z',
                    result: [
                        { display: 'Hemoglobin', value: 13.5, unit: 'g/dL' },
                        { display: 'WBC', value: 7200, unit: '/μL' },
                        { display: 'Platelets', value: 250000, unit: '/μL' }
                    ]
                }
            },
            {
                resourceType: 'DiagnosticReport',
                resourceId: 'Lipid_002',
                patientId: patient.id,
                provider: 'Apollo Labs',
                title: 'Lipid Profile',
                description: 'Cholesterol and triglycerides panel',
                data: {
                    resourceType: 'DiagnosticReport',
                    status: 'final',
                    code: { text: 'Lipid Profile' },
                    effectiveDateTime: '2025-12-19T09:00:00Z',
                    result: [
                        { display: 'Total Cholesterol', value: 185, unit: 'mg/dL' },
                        { display: 'LDL', value: 110, unit: 'mg/dL' },
                        { display: 'HDL', value: 55, unit: 'mg/dL' }
                    ]
                }
            },
            {
                resourceType: 'MedicationRequest',
                resourceId: 'Med_001',
                patientId: patient.id,
                provider: 'Dr. Sarah Verma',
                title: 'Atorvastatin 10mg',
                description: 'Cholesterol management',
                data: {
                    resourceType: 'MedicationRequest',
                    status: 'active',
                    medicationCodeableConcept: { text: 'Atorvastatin 10mg' },
                    dosageInstruction: [{ text: 'Once daily at bedtime' }]
                }
            }
        ]
    });
    console.log(`✓ Created ${fhirResources.count} FHIR resources\n`);
    // Create doctor consent (to share with admin)
    await prisma.doctorConsent.create({
        data: {
            doctorId: doctor.id,
            consentType: 'aggregate_risk',
            shareWith: 'department',
            granularity: 'department_level',
            isEnabled: true,
            validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        }
    });
    console.log('✓ Created doctor consent for burnout sharing\n');
    // Create doctor activity (last 14 days)
    const today = new Date();
    for (let i = 0; i < 14; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        // Vary the values to create realistic patterns
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const baseWorkHours = isWeekend ? 35 : 45;
        await prisma.doctorActivity.create({
            data: {
                doctorId: doctor.id,
                date,
                workHours: baseWorkHours + Math.random() * 15,
                nightShiftsLast7d: Math.floor(Math.random() * 4),
                consecutiveWorkingDays: Math.min(i + 1, 6),
                patientEncounters: 100 + Math.floor(Math.random() * 60),
                notesWritten: 80 + Math.floor(Math.random() * 50),
                lastNoteTime: `${20 + Math.floor(Math.random() * 4)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
            }
        });
    }
    console.log('✓ Created 14 days of doctor activity\n');
    // Create doctor check-ins
    const checkInTexts = [
        { text: 'Feeling good today, manageable workload', mood: 'good', polarity: 0.5 },
        { text: 'Long shift but got through it', mood: 'neutral', polarity: 0 },
        { text: 'Exhausted after multiple code blues', mood: 'bad', polarity: -0.6 },
        { text: 'Good collaboration with nurses today', mood: 'good', polarity: 0.4 },
        { text: 'Stressed about documentation backlog', mood: 'bad', polarity: -0.4 }
    ];
    for (let i = 0; i < 5; i++) {
        const timestamp = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const checkin = checkInTexts[i];
        await prisma.doctorCheckin.create({
            data: {
                doctorId: doctor.id,
                timestamp,
                text: checkin.text,
                mood: checkin.mood,
                sentimentScore: checkin.polarity,
                sentiment: checkin.polarity > 0.2 ? 'Positive' : checkin.polarity < -0.2 ? 'Negative' : 'Neutral',
                keywords: [],
                emotionTags: checkin.polarity < -0.2 ? ['stress', 'fatigue'] : []
            }
        });
    }
    console.log('✓ Created 5 doctor check-ins\n');
    // Create burnout scores
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const totalScore = 35 + Math.floor(Math.random() * 40);
        const band = totalScore < 40 ? 'Low' : totalScore < 70 ? 'Medium' : 'High';
        await prisma.burnoutScore.create({
            data: {
                doctorId: doctor.id,
                date,
                totalScore,
                band,
                overworkScore: Math.floor(totalScore * 0.4),
                loadScore: Math.floor(totalScore * 0.3),
                emotionScore: Math.floor(totalScore * 0.3),
                drivers: band === 'High'
                    ? ['↑ Working hours above baseline', '↑ Night shifts elevated']
                    : ['Workload within normal range']
            }
        });
    }
    console.log('✓ Created 7 days of burnout scores\n');
    // Create pending consent request
    await prisma.patientConsent.create({
        data: {
            patientId: patient.id,
            requesterId: doctor.id,
            requesterName: 'Dr. Shah (Cardiologist)',
            requesterType: 'specialist',
            resources: ['DiagnosticReport/CBC_001', 'DiagnosticReport/Lipid_002'],
            status: 'PENDING',
            validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            purpose: 'Second opinion for cardiac assessment'
        }
    });
    console.log('✓ Created pending consent request\n');
    // Create FHIR transfers
    await prisma.fhirTransfer.createMany({
        data: [
            {
                patientId: patient.id,
                hiuId: doctor.id,
                hiuName: 'Apollo Labs',
                resourceType: 'DiagnosticReport',
                resourceId: 'CBC_001',
                status: 'completed'
            },
            {
                patientId: patient.id,
                hiuId: doctor.id,
                hiuName: 'Fortis Cardiology',
                resourceType: 'DiagnosticReport',
                resourceId: 'ECG_003',
                status: 'pending'
            }
        ]
    });
    console.log('✓ Created FHIR transfers\n');
    console.log('========================================');
    console.log('🎉 Seeding complete!\n');
    console.log('Demo accounts:');
    console.log('  Patient: pooja@gmail.com / demo123');
    console.log('  Doctor:  sarah@apollo.org / demo123');
    console.log('  Admin:   admin@hospital.org / demo123');
    console.log('========================================\n');
}
main()
    .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map