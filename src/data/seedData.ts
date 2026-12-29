import {
  AttendanceRecord,
  AttendanceStatus,
  ERPState,
  MarkRecord,
  StaffAttendanceEntry,
  TimetableEntry,
} from '../types/erp';

export const CAMPUS_HERO_IMAGE = '/src/assets/images/cmr_campus_hero_1798523303289.jpg';
export const AVATAR_PRINCIPAL = '/src/assets/images/avatar_principal_1798523303508.jpg';
export const AVATAR_TEACHER_ONE = '/src/assets/images/avatar_teacher_one_1798523302226.jpg';
export const AVATAR_TEACHER_TWO = '/src/assets/images/avatar_teacher_two_1798523302937.jpg';
export const AVATAR_STUDENT_ONE = '/src/assets/images/avatar_student_one_1798523303057.jpg';
export const AVATAR_STUDENT_TWO = '/src/assets/images/avatar_student_two_1798523302344.jpg';

const TODAY = new Date();
const formatDate = (d: Date) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getRecentSchoolDays = (count: number): string[] => {
  const days: string[] = [];
  const cursor = new Date(TODAY);
  while (days.length < count) {
    if (cursor.getDay() !== 0) {
      days.unshift(formatDate(cursor));
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return days;
};

export const RECENT_SCHOOL_DAYS = getRecentSchoolDays(14);
export const TODAY_STR = formatDate(TODAY);

export const DEMO_DAYS_MAP = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const classes = [
  { id: 'c-8a', grade: '8', section: 'A', label: 'Grade 8 - A', classTeacherId: 't-5', room: 'Block A · 104', capacity: 35 },
  { id: 'c-8b', grade: '8', section: 'B', label: 'Grade 8 - B', classTeacherId: 't-6', room: 'Block A · 105', capacity: 35 },
  { id: 'c-9a', grade: '9', section: 'A', label: 'Grade 9 - A', classTeacherId: 't-3', room: 'Block B · 201', capacity: 35 },
  { id: 'c-9b', grade: '9', section: 'B', label: 'Grade 9 - B', classTeacherId: 't-4', room: 'Block B · 202', capacity: 35 },
  { id: 'c-10a', grade: '10', section: 'A', label: 'Grade 10 - A', classTeacherId: 't-1', room: 'Block C · 301', capacity: 35 },
  { id: 'c-10b', grade: '10', section: 'B', label: 'Grade 10 - B', classTeacherId: 't-2', room: 'Block C · 302', capacity: 35 },
];

const teachers = [
  {
    id: 't-1',
    teacherId: 'CMR-T-101',
    name: 'Ananya Deshmukh',
    roleTitle: 'Senior Mathematics Faculty',
    department: 'Mathematics',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    experienceYears: 11,
    email: 'ananya.deshmukh@cmrhigh.edu',
    phone: '+91 98450 21101',
    joiningDate: '2016-06-01',
    avatarUrl: AVATAR_TEACHER_ONE,
    subjects: ['Mathematics'],
    assignedClassIds: ['c-10a', 'c-10b', 'c-9a'],
    classTeacherOfId: 'c-10a',
    status: 'Active' as const,
  },
  {
    id: 't-2',
    teacherId: 'CMR-T-102',
    name: 'Dr. Rohan Kulkarni',
    roleTitle: 'Head of Science Department',
    department: 'Science',
    qualification: 'Ph.D. Physics, M.Sc., B.Ed.',
    experienceYears: 13,
    email: 'rohan.kulkarni@cmrhigh.edu',
    phone: '+91 98450 21102',
    joiningDate: '2015-05-18',
    avatarUrl: AVATAR_TEACHER_TWO,
    subjects: ['Science'],
    assignedClassIds: ['c-10a', 'c-10b', 'c-9b'],
    classTeacherOfId: 'c-10b',
    status: 'Active' as const,
  },
  {
    id: 't-3',
    teacherId: 'CMR-T-103',
    name: 'Meenakshi Iyer',
    roleTitle: 'English Literature Teacher',
    department: 'Languages',
    qualification: 'M.A. English, B.Ed.',
    experienceYears: 9,
    email: 'meenakshi.iyer@cmrhigh.edu',
    phone: '+91 98450 21103',
    joiningDate: '2018-06-10',
    subjects: ['English'],
    assignedClassIds: ['c-9a', 'c-9b', 'c-10a', 'c-10b'],
    classTeacherOfId: 'c-9a',
    status: 'Active' as const,
  },
  {
    id: 't-4',
    teacherId: 'CMR-T-104',
    name: 'Suresh Nair',
    roleTitle: 'Social Studies Coordinator',
    department: 'Humanities',
    qualification: 'M.A. History, B.Ed.',
    experienceYears: 10,
    email: 'suresh.nair@cmrhigh.edu',
    phone: '+91 98450 21104',
    joiningDate: '2017-07-01',
    subjects: ['Social Studies'],
    assignedClassIds: ['c-8a', 'c-9a', 'c-9b', 'c-10a'],
    classTeacherOfId: 'c-9b',
    status: 'Active' as const,
  },
  {
    id: 't-5',
    teacherId: 'CMR-T-105',
    name: 'Prashanth Reddy',
    roleTitle: 'Computer Science Faculty',
    department: 'Technology',
    qualification: 'M.C.A., B.Ed.',
    experienceYears: 7,
    email: 'prashanth.reddy@cmrhigh.edu',
    phone: '+91 98450 21105',
    joiningDate: '2019-06-05',
    subjects: ['Computer Science'],
    assignedClassIds: ['c-8a', 'c-8b', 'c-9a', 'c-10a', 'c-10b'],
    classTeacherOfId: 'c-8a',
    status: 'Active' as const,
  },
  {
    id: 't-6',
    teacherId: 'CMR-T-106',
    name: 'Sunita Verma',
    roleTitle: 'Hindi Language Faculty',
    department: 'Languages',
    qualification: 'M.A. Hindi, B.Ed.',
    experienceYears: 8,
    email: 'sunita.verma@cmrhigh.edu',
    phone: '+91 98450 21106',
    joiningDate: '2019-08-12',
    subjects: ['Hindi'],
    assignedClassIds: ['c-8a', 'c-8b', 'c-9b', 'c-10a', 'c-10b'],
    classTeacherOfId: 'c-8b',
    status: 'Active' as const,
  },
  {
    id: 't-7',
    teacherId: 'CMR-T-107',
    name: 'Vikramaditya Menon',
    roleTitle: 'Physical Education Director',
    department: 'Sports & Wellness',
    qualification: 'M.P.Ed.',
    experienceYears: 12,
    email: 'vikram.menon@cmrhigh.edu',
    phone: '+91 98450 21107',
    joiningDate: '2014-06-01',
    subjects: ['Mathematics', 'Social Studies'],
    assignedClassIds: ['c-8a', 'c-8b'],
    status: 'Active' as const,
  },
  {
    id: 't-8',
    teacherId: 'CMR-T-108',
    name: 'Deepa Joshi',
    roleTitle: 'Academic Counsellor & Science',
    department: 'Student Support',
    qualification: 'M.Sc. Psychology, B.Ed.',
    experienceYears: 6,
    email: 'deepa.joshi@cmrhigh.edu',
    phone: '+91 98450 21108',
    joiningDate: '2021-06-15',
    subjects: ['Science', 'English'],
    assignedClassIds: ['c-8a', 'c-8b'],
    status: 'On Leave' as const,
  },
];

const students = [
  {
    id: 's-1',
    admissionNo: 'CMR2024001',
    rollNo: 1,
    name: 'Aarav Sharma',
    dob: '2011-04-12',
    gender: 'Male' as const,
    classId: 'c-10a',
    grade: '10',
    section: 'A',
    email: 'aarav.sharma@student.cmrhigh.edu',
    phone: '+91 98801 11001',
    address: '42, 4th Cross, Indiranagar, Bengaluru - 560038',
    admissionDate: '2021-06-02',
    bloodGroup: 'O+',
    avatarUrl: AVATAR_STUDENT_ONE,
    parentName: 'Rajesh Sharma',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33001',
    parentEmail: 'rajesh.sharma@example.com',
    emergencyContact: '+91 98451 33099',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - A', percentage: 91.4, grade: 'A+', remarks: 'Consistently strong in Mathematics and Science.' },
      { academicYear: '2024-25', classLabel: 'Grade 8 - A', percentage: 88.6, grade: 'A', remarks: 'Active participant in the robotics club.' },
    ],
  },
  {
    id: 's-2',
    admissionNo: 'CMR2024002',
    rollNo: 2,
    name: 'Diya Patel',
    dob: '2011-08-23',
    gender: 'Female' as const,
    classId: 'c-10a',
    grade: '10',
    section: 'A',
    email: 'diya.patel@student.cmrhigh.edu',
    phone: '+91 98801 11002',
    address: '18, Palm Meadows, Whitefield, Bengaluru - 560066',
    admissionDate: '2020-06-05',
    bloodGroup: 'A+',
    avatarUrl: AVATAR_STUDENT_TWO,
    parentName: 'Nilesh Patel',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33002',
    parentEmail: 'nilesh.patel@example.com',
    emergencyContact: '+91 98451 33088',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - A', percentage: 94.2, grade: 'A+', remarks: 'School topper in English and Science.' },
      { academicYear: '2024-25', classLabel: 'Grade 8 - A', percentage: 92.8, grade: 'A+', remarks: 'Winner of Inter-School Debate.' },
    ],
  },
  {
    id: 's-3',
    admissionNo: 'CMR2024003',
    rollNo: 3,
    name: 'Kabir Mehta',
    dob: '2011-01-19',
    gender: 'Male' as const,
    classId: 'c-10a',
    grade: '10',
    section: 'A',
    email: 'kabir.mehta@student.cmrhigh.edu',
    phone: '+91 98801 11003',
    address: '7, Green Glen Layout, Bellandur, Bengaluru - 560103',
    admissionDate: '2022-06-01',
    bloodGroup: 'B+',
    parentName: 'Sandeep Mehta',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33003',
    parentEmail: 'sandeep.mehta@example.com',
    emergencyContact: '+91 98451 33077',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - A', percentage: 82.5, grade: 'A', remarks: 'Good improvement in Term 2 examinations.' },
    ],
  },
  {
    id: 's-4',
    admissionNo: 'CMR2024004',
    rollNo: 4,
    name: 'Anika Krishnan',
    dob: '2011-11-05',
    gender: 'Female' as const,
    classId: 'c-10a',
    grade: '10',
    section: 'A',
    email: 'anika.k@student.cmrhigh.edu',
    phone: '+91 98801 11004',
    address: '29, 2nd Main, Koramangala 4th Block, Bengaluru - 560034',
    admissionDate: '2021-06-08',
    bloodGroup: 'AB+',
    parentName: 'Lakshmi Krishnan',
    parentRelation: 'Mother',
    parentPhone: '+91 98451 33004',
    parentEmail: 'lakshmi.k@example.com',
    emergencyContact: '+91 98451 33066',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - A', percentage: 89.8, grade: 'A', remarks: 'Exemplary discipline and leadership.' },
    ],
  },
  {
    id: 's-5',
    admissionNo: 'CMR2024005',
    rollNo: 5,
    name: 'Vihaan Rao',
    dob: '2011-06-30',
    gender: 'Male' as const,
    classId: 'c-10a',
    grade: '10',
    section: 'A',
    email: 'vihaan.rao@student.cmrhigh.edu',
    phone: '+91 98801 11005',
    address: '105, Prestige Shantiniketan, Hoodi, Bengaluru - 560048',
    admissionDate: '2021-06-02',
    bloodGroup: 'O-',
    parentName: 'Sudhir Rao',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33005',
    parentEmail: 'sudhir.rao@example.com',
    emergencyContact: '+91 98451 33055',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - A', percentage: 77.2, grade: 'B+', remarks: 'Needs extra practice in Algebra.' },
    ],
  },
  {
    id: 's-6',
    admissionNo: 'CMR2024006',
    rollNo: 1,
    name: 'Rhea Sengupta',
    dob: '2011-03-14',
    gender: 'Female' as const,
    classId: 'c-10b',
    grade: '10',
    section: 'B',
    email: 'rhea.sengupta@student.cmrhigh.edu',
    phone: '+91 98801 11006',
    address: '12, Kalyan Nagar, HRBR Layout, Bengaluru - 560043',
    admissionDate: '2020-06-11',
    bloodGroup: 'B+',
    parentName: 'Arindam Sengupta',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33006',
    parentEmail: 'arindam.s@example.com',
    emergencyContact: '+91 98451 33044',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - B', percentage: 90.5, grade: 'A+', remarks: 'Outstanding in Computer Science.' },
    ],
  },
  {
    id: 's-7',
    admissionNo: 'CMR2024007',
    rollNo: 2,
    name: 'Arjun Nair',
    dob: '2011-09-28',
    gender: 'Male' as const,
    classId: 'c-10b',
    grade: '10',
    section: 'B',
    email: 'arjun.nair@student.cmrhigh.edu',
    phone: '+91 98801 11007',
    address: '88, HSR Layout Sector 2, Bengaluru - 560102',
    admissionDate: '2022-06-03',
    bloodGroup: 'A-',
    parentName: 'Meera Nair',
    parentRelation: 'Mother',
    parentPhone: '+91 98451 33007',
    parentEmail: 'meera.nair@example.com',
    emergencyContact: '+91 98451 33033',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - B', percentage: 84.1, grade: 'A', remarks: 'Balanced performance across academics and athletics.' },
    ],
  },
  {
    id: 's-8',
    admissionNo: 'CMR2024008',
    rollNo: 3,
    name: 'Ishaan Verma',
    dob: '2011-12-09',
    gender: 'Male' as const,
    classId: 'c-10b',
    grade: '10',
    section: 'B',
    email: 'ishaan.verma@student.cmrhigh.edu',
    phone: '+91 98801 11008',
    address: '56, Banaswadi Main Road, Bengaluru - 560043',
    admissionDate: '2021-06-04',
    bloodGroup: 'O+',
    parentName: 'Alok Verma',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33008',
    parentEmail: 'alok.verma@example.com',
    emergencyContact: '+91 98451 33022',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 9 - B', percentage: 73.4, grade: 'B', remarks: 'Encouraged to submit homework promptly.' },
    ],
  },
  {
    id: 's-9',
    admissionNo: 'CMR2024009',
    rollNo: 1,
    name: 'Meera Iyer',
    dob: '2012-02-17',
    gender: 'Female' as const,
    classId: 'c-9a',
    grade: '9',
    section: 'A',
    email: 'meera.iyer@student.cmrhigh.edu',
    phone: '+91 98801 11009',
    address: '14, Malleshwaram 8th Cross, Bengaluru - 560003',
    admissionDate: '2022-06-01',
    bloodGroup: 'A+',
    parentName: 'Venkatesh Iyer',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33009',
    parentEmail: 'venkatesh.iyer@example.com',
    emergencyContact: '+91 98451 33011',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 8 - A', percentage: 93.0, grade: 'A+', remarks: 'Excellent analytical thinking.' },
    ],
  },
  {
    id: 's-10',
    admissionNo: 'CMR2024010',
    rollNo: 2,
    name: 'Devansh Joshi',
    dob: '2012-05-06',
    gender: 'Male' as const,
    classId: 'c-9a',
    grade: '9',
    section: 'A',
    email: 'devansh.joshi@student.cmrhigh.edu',
    phone: '+91 98801 11010',
    address: '23, Jayanagar 3rd Block, Bengaluru - 560011',
    admissionDate: '2022-06-06',
    bloodGroup: 'B+',
    parentName: 'Prakash Joshi',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33010',
    parentEmail: 'prakash.joshi@example.com',
    emergencyContact: '+91 98451 33012',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 8 - A', percentage: 80.6, grade: 'A', remarks: 'Active member of the quiz team.' },
    ],
  },
  {
    id: 's-11',
    admissionNo: 'CMR2024011',
    rollNo: 3,
    name: 'Saanvi Kapoor',
    dob: '2012-10-21',
    gender: 'Female' as const,
    classId: 'c-9a',
    grade: '9',
    section: 'A',
    email: 'saanvi.kapoor@student.cmrhigh.edu',
    phone: '+91 98801 11011',
    address: '61, RT Nagar 2nd Block, Bengaluru - 560032',
    admissionDate: '2023-06-01',
    bloodGroup: 'O+',
    parentName: 'Ritu Kapoor',
    parentRelation: 'Mother',
    parentPhone: '+91 98451 33011',
    parentEmail: 'ritu.kapoor@example.com',
    emergencyContact: '+91 98451 33013',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 8 - A', percentage: 86.2, grade: 'A', remarks: 'Strong creative writing abilities.' },
    ],
  },
  {
    id: 's-12',
    admissionNo: 'CMR2024012',
    rollNo: 1,
    name: 'Aditya Bansal',
    dob: '2012-07-11',
    gender: 'Male' as const,
    classId: 'c-9b',
    grade: '9',
    section: 'B',
    email: 'aditya.bansal@student.cmrhigh.edu',
    phone: '+91 98801 11012',
    address: '30, Marathahalli Ring Road, Bengaluru - 560037',
    admissionDate: '2023-06-03',
    bloodGroup: 'AB-',
    parentName: 'Manoj Bansal',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33012',
    parentEmail: 'manoj.bansal@example.com',
    emergencyContact: '+91 98451 33014',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 8 - B', percentage: 81.9, grade: 'A', remarks: 'Enthusiastic in Science lab sessions.' },
    ],
  },
  {
    id: 's-13',
    admissionNo: 'CMR2024013',
    rollNo: 2,
    name: 'Kavya Reddy',
    dob: '2012-01-29',
    gender: 'Female' as const,
    classId: 'c-9b',
    grade: '9',
    section: 'B',
    email: 'kavya.reddy@student.cmrhigh.edu',
    phone: '+91 98801 11013',
    address: '19, Hennur Main Road, Bengaluru - 560043',
    admissionDate: '2022-06-02',
    bloodGroup: 'O+',
    parentName: 'Srinivas Reddy',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33013',
    parentEmail: 'srinivas.reddy@example.com',
    emergencyContact: '+91 98451 33015',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 8 - B', percentage: 88.4, grade: 'A', remarks: 'Consistently attentive and punctual.' },
    ],
  },
  {
    id: 's-14',
    admissionNo: 'CMR2024014',
    rollNo: 3,
    name: 'Nikhil Menon',
    dob: '2012-04-03',
    gender: 'Male' as const,
    classId: 'c-9b',
    grade: '9',
    section: 'B',
    email: 'nikhil.menon@student.cmrhigh.edu',
    phone: '+91 98801 11014',
    address: '74, Sarjapur Road, Bengaluru - 560035',
    admissionDate: '2023-06-05',
    bloodGroup: 'B-',
    parentName: 'Shobha Menon',
    parentRelation: 'Mother',
    parentPhone: '+91 98451 33014',
    parentEmail: 'shobha.menon@example.com',
    emergencyContact: '+91 98451 33016',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 8 - B', percentage: 75.8, grade: 'B+', remarks: 'Shows steady progress in Social Studies.' },
    ],
  },
  {
    id: 's-15',
    admissionNo: 'CMR2024015',
    rollNo: 1,
    name: 'Tanvi Deshpande',
    dob: '2013-08-14',
    gender: 'Female' as const,
    classId: 'c-8a',
    grade: '8',
    section: 'A',
    email: 'tanvi.d@student.cmrhigh.edu',
    phone: '+91 98801 11015',
    address: '9, Frazer Town, Bengaluru - 560005',
    admissionDate: '2024-06-01',
    bloodGroup: 'A+',
    parentName: 'Girish Deshpande',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33015',
    parentEmail: 'girish.d@example.com',
    emergencyContact: '+91 98451 33017',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 7 - A', percentage: 90.1, grade: 'A+', remarks: 'Diligent student with neat presentation.' },
    ],
  },
  {
    id: 's-16',
    admissionNo: 'CMR2024016',
    rollNo: 2,
    name: 'Reyansh Gupta',
    dob: '2013-03-27',
    gender: 'Male' as const,
    classId: 'c-8a',
    grade: '8',
    section: 'A',
    email: 'reyansh.gupta@student.cmrhigh.edu',
    phone: '+91 98801 11016',
    address: '45, Hebbal Kempapura, Bengaluru - 560024',
    admissionDate: '2024-06-01',
    bloodGroup: 'O+',
    parentName: 'Sanjay Gupta',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33016',
    parentEmail: 'sanjay.gupta@example.com',
    emergencyContact: '+91 98451 33018',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 7 - A', percentage: 83.7, grade: 'A', remarks: 'Keen interest in Computer Science.' },
    ],
  },
  {
    id: 's-17',
    admissionNo: 'CMR2024017',
    rollNo: 1,
    name: 'Zoya Siddiqui',
    dob: '2013-11-18',
    gender: 'Female' as const,
    classId: 'c-8b',
    grade: '8',
    section: 'B',
    email: 'zoya.siddiqui@student.cmrhigh.edu',
    phone: '+91 98801 11017',
    address: '17, Benson Town, Bengaluru - 560046',
    admissionDate: '2024-06-03',
    bloodGroup: 'B+',
    parentName: 'Farhan Siddiqui',
    parentRelation: 'Father',
    parentPhone: '+91 98451 33017',
    parentEmail: 'farhan.s@example.com',
    emergencyContact: '+91 98451 33019',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 7 - B', percentage: 87.9, grade: 'A', remarks: 'Very active in cultural activities.' },
    ],
  },
  {
    id: 's-18',
    admissionNo: 'CMR2024018',
    rollNo: 2,
    name: 'Siddharth Rao',
    dob: '2013-06-08',
    gender: 'Male' as const,
    classId: 'c-8b',
    grade: '8',
    section: 'B',
    email: 'siddharth.rao@student.cmrhigh.edu',
    phone: '+91 98801 11018',
    address: '63, Yelahanka New Town, Bengaluru - 560064',
    admissionDate: '2024-06-04',
    bloodGroup: 'A+',
    parentName: 'Padma Rao',
    parentRelation: 'Mother',
    parentPhone: '+91 98451 33018',
    parentEmail: 'padma.rao@example.com',
    emergencyContact: '+91 98451 33020',
    status: 'Active' as const,
    previousRecords: [
      { academicYear: '2025-26', classLabel: 'Grade 7 - B', percentage: 79.4, grade: 'B+', remarks: 'Good teamwork in group projects.' },
    ],
  },
];

const subjects = [
  { id: 'sub-math', code: 'MATH101', name: 'Mathematics', maxMarks: 100, passMarks: 35 },
  { id: 'sub-sci', code: 'SCI102', name: 'Science', maxMarks: 100, passMarks: 35 },
  { id: 'sub-eng', code: 'ENG103', name: 'English', maxMarks: 100, passMarks: 35 },
  { id: 'sub-soc', code: 'SOC104', name: 'Social Studies', maxMarks: 100, passMarks: 35 },
  { id: 'sub-cs', code: 'CSC105', name: 'Computer Science', maxMarks: 100, passMarks: 35 },
  { id: 'sub-hin', code: 'HIN106', name: 'Hindi', maxMarks: 100, passMarks: 35 },
];

const examinations = [
  {
    id: 'ex-ut1',
    name: 'Unit Test 1',
    type: 'Unit Test' as const,
    academicYear: '2026-27',
    startDate: '2026-08-10',
    endDate: '2026-08-18',
    status: 'Completed' as const,
    classIds: ['c-8a', 'c-8b', 'c-9a', 'c-9b', 'c-10a', 'c-10b'],
    subjectIds: subjects.map((s) => s.id),
  },
  {
    id: 'ex-mid',
    name: 'Mid-Term Examination',
    type: 'Mid-Term' as const,
    academicYear: '2026-27',
    startDate: '2026-10-12',
    endDate: '2026-10-22',
    status: 'Completed' as const,
    classIds: ['c-8a', 'c-8b', 'c-9a', 'c-9b', 'c-10a', 'c-10b'],
    subjectIds: subjects.map((s) => s.id),
  },
  {
    id: 'ex-final',
    name: 'Final Examination',
    type: 'Final Exam' as const,
    academicYear: '2026-27',
    startDate: '2027-02-15',
    endDate: '2027-02-27',
    status: 'Scheduled' as const,
    classIds: ['c-8a', 'c-8b', 'c-9a', 'c-9b', 'c-10a', 'c-10b'],
    subjectIds: subjects.map((s) => s.id),
  },
];

// Deterministic pseudo-random helper so seed data is consistent
const hashNum = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Generate realistic attendance across recent 14 school days
const attendance: AttendanceRecord[] = [];
RECENT_SCHOOL_DAYS.forEach((date, dayIdx) => {
  students.forEach((stu, stuIdx) => {
    const r = hashNum((dayIdx + 1) * 31 + (stuIdx + 1) * 17);
    let status: AttendanceStatus = 'Present';
    if (stu.id === 's-1') {
      status = r > 0.92 ? 'Late' : 'Present';
    } else if (r > 0.93) {
      status = 'Absent';
    } else if (r > 0.87) {
      status = 'Late';
    }
    attendance.push({
      id: `att-${date}-${stu.id}`,
      studentId: stu.id,
      classId: stu.classId,
      date,
      status,
      markedBy: 'Ananya Deshmukh',
      updatedAt: `${date}T09:15:00`,
    });
  });
});

// Staff attendance for today
const staffAttendance: StaffAttendanceEntry[] = teachers.map((t) => ({
  id: `satt-${TODAY_STR}-${t.id}`,
  teacherId: t.id,
  date: TODAY_STR,
  status: t.status === 'On Leave' ? 'Absent' : t.id === 't-5' ? 'Late' : 'Present',
  note: t.status === 'On Leave' ? 'Approved medical leave' : t.id === 't-5' ? 'Traffic delay (15 min)' : '',
}));

// Generate realistic marks for Unit Test 1 and Mid-Term Examination
const marks: MarkRecord[] = [];
const studentBaseScore: Record<string, number> = {
  's-1': 89, 's-2': 94, 's-3': 78, 's-4': 87, 's-5': 72,
  's-6': 91, 's-7': 83, 's-8': 68,
  's-9': 92, 's-10': 79, 's-11': 85,
  's-12': 80, 's-13': 88, 's-14': 74,
  's-15': 89, 's-16': 81,
  's-17': 86, 's-18': 76,
};

['ex-ut1', 'ex-mid'].forEach((examId, eIdx) => {
  students.forEach((stu, sIdx) => {
    subjects.forEach((sub, subIdx) => {
      const base = studentBaseScore[stu.id] ?? 78;
      const variance = Math.round((hashNum(eIdx * 100 + sIdx * 13 + subIdx * 7) - 0.42) * 18);
      const bump = eIdx === 1 ? 2 : 0;
      const score = Math.max(42, Math.min(99, base + variance + bump));
      marks.push({
        id: `mk-${examId}-${stu.id}-${sub.id}`,
        examId,
        studentId: stu.id,
        classId: stu.classId,
        subjectId: sub.id,
        marksObtained: score,
        maxMarks: sub.maxMarks,
        remarks: score >= 90 ? 'Outstanding' : score >= 80 ? 'Very Good' : score >= 65 ? 'Good' : 'Can improve',
        updatedBy: 'Ananya Deshmukh',
        updatedAt: eIdx === 0 ? '2026-08-22T14:20:00' : '2026-10-28T16:10:00',
      });
    });
  });
});

const timetablePeriods = [
  { periodNo: 1, label: 'Period 1', startTime: '08:30', endTime: '09:15' },
  { periodNo: 2, label: 'Period 2', startTime: '09:15', endTime: '10:00' },
  { periodNo: 0, label: 'Short Break', startTime: '10:00', endTime: '10:20', isBreak: true },
  { periodNo: 3, label: 'Period 3', startTime: '10:20', endTime: '11:05' },
  { periodNo: 4, label: 'Period 4', startTime: '11:05', endTime: '11:50' },
  { periodNo: 5, label: 'Period 5', startTime: '11:50', endTime: '12:35' },
  { periodNo: -1, label: 'Lunch Break', startTime: '12:35', endTime: '13:15', isBreak: true },
  { periodNo: 6, label: 'Period 6', startTime: '13:15', endTime: '14:00' },
  { periodNo: 7, label: 'Period 7', startTime: '14:00', endTime: '14:45' },
];

const subjectTeacherPairs = [
  { subject: 'Mathematics', teacherId: 't-1' },
  { subject: 'Science', teacherId: 't-2' },
  { subject: 'English', teacherId: 't-3' },
  { subject: 'Social Studies', teacherId: 't-4' },
  { subject: 'Computer Science', teacherId: 't-5' },
  { subject: 'Hindi', teacherId: 't-6' },
];

const timetable: TimetableEntry[] = [];
classes.forEach((cls, cIdx) => {
  DEMO_DAYS_MAP.forEach((day, dIdx) => {
    const periodsCount = day === 'Saturday' ? 4 : 7;
    for (let p = 1; p <= periodsCount; p++) {
      const idx = (cIdx + dIdx * 2 + p) % subjectTeacherPairs.length;
      const pair = subjectTeacherPairs[idx];
      timetable.push({
        id: `tt-${cls.id}-${day}-${p}`,
        classId: cls.id,
        day,
        periodNo: p,
        subjectName: pair.subject,
        teacherId: pair.teacherId,
        room: pair.subject === 'Computer Science' ? 'CS Lab 1' : pair.subject === 'Science' ? 'Sci Lab' : cls.room.split('·')[1]?.trim() || cls.room,
      });
    }
  });
});

const feeRecords = students.map((stu, idx) => {
  const tuition = stu.grade === '10' ? 48000 : stu.grade === '9' ? 44000 : 40000;
  const transport = idx % 3 === 0 ? 12000 : 8000;
  const examFee = 2500;
  const other = 1500;
  const totalAmount = tuition + transport + examFee + other;

  let paidAmount = totalAmount;
  let status: 'Paid' | 'Pending' | 'Overdue' = 'Paid';
  if (idx % 5 === 1) {
    paidAmount = Math.round(totalAmount * 0.6);
    status = 'Pending';
  } else if (idx % 5 === 3) {
    paidAmount = Math.round(totalAmount * 0.4);
    status = 'Overdue';
  } else if (stu.id === 's-1') {
    paidAmount = totalAmount - 10500;
    status = 'Pending';
  }

  return {
    id: `fee-${stu.id}`,
    studentId: stu.id,
    classId: stu.classId,
    academicYear: '2026-27',
    termLabel: 'Annual Fee 2026-27',
    dueDate: status === 'Overdue' ? '2026-10-31' : '2027-01-15',
    categories: [
      { category: 'Tuition' as const, amount: tuition },
      { category: 'Transport' as const, amount: transport },
      { category: 'Examination' as const, amount: examFee },
      { category: 'Other' as const, amount: other },
    ],
    totalAmount,
    paidAmount,
    status,
  };
});

const feePayments = feeRecords.map((rec, idx) => ({
  id: `pay-${idx + 1}`,
  receiptNo: `CMR-REC-26${String(idx + 101).padStart(4, '0')}`,
  feeRecordId: rec.id,
  studentId: rec.studentId,
  amount: rec.paidAmount,
  category: 'Multiple' as const,
  method: (['UPI (Simulated)', 'Bank Transfer', 'Card (Simulated)', 'Cash'] as const)[idx % 4],
  date: idx % 2 === 0 ? '2026-07-12' : '2026-09-05',
  reference: `TXN${741200 + idx * 319}`,
  collectedBy: 'Accounts Office',
}));

const assignments = [
  {
    id: 'asg-1',
    title: 'Quadratic Equations Practice Set',
    description: 'Solve exercises 4.2 (Questions 1 to 10) using both factorization and the quadratic formula. Show all intermediate steps clearly.',
    classId: 'c-10a',
    subjectName: 'Mathematics',
    teacherId: 't-1',
    createdAt: '2026-12-20',
    dueDate: '2027-01-04',
  },
  {
    id: 'asg-2',
    title: 'Carbon & Its Compounds Lab Summary',
    description: 'Write a concise summary covering covalent bonding, homologous series, and observations from last week’s esterification demonstration.',
    classId: 'c-10a',
    subjectName: 'Science',
    teacherId: 't-2',
    createdAt: '2026-12-22',
    dueDate: '2027-01-06',
  },
  {
    id: 'asg-3',
    title: 'Analytical Essay: Sustainable Urban Mobility',
    description: 'Draft a 400-word essay evaluating public transit and green corridors in modern Indian cities. Include an introduction, two arguments, and a conclusion.',
    classId: 'c-10a',
    subjectName: 'English',
    teacherId: 't-3',
    createdAt: '2026-12-18',
    dueDate: '2026-12-31',
  },
  {
    id: 'asg-4',
    title: 'Python File Handling Worksheet',
    description: 'Write short pseudo-code or Python snippets demonstrating reading a CSV file and calculating average student marks.',
    classId: 'c-10b',
    subjectName: 'Computer Science',
    teacherId: 't-5',
    createdAt: '2026-12-21',
    dueDate: '2027-01-08',
  },
  {
    id: 'asg-5',
    title: 'Linear Equations Word Problems',
    description: 'Complete Chapter 4 worksheet problems involving age and distance equations.',
    classId: 'c-9a',
    subjectName: 'Mathematics',
    teacherId: 't-1',
    createdAt: '2026-12-23',
    dueDate: '2027-01-05',
  },
];

const submissions = [
  {
    id: 'sub-1',
    assignmentId: 'asg-3',
    studentId: 's-1',
    responseText: 'Sustainable urban mobility relies on integrating electric bus fleets with safe pedestrian and cycling corridors. Cities that prioritize metro rail connectivity reduce peak-hour congestion and carbon emissions while lowering commute costs for families and students.',
    submittedAt: '2026-12-26T17:40:00',
    status: 'Reviewed' as const,
    teacherRemarks: 'Well structured and persuasive. Great use of concrete examples.',
    reviewedAt: '2026-12-27T11:15:00',
  },
  {
    id: 'sub-2',
    assignmentId: 'asg-1',
    studentId: 's-2',
    responseText: 'Completed all 10 problems from Exercise 4.2. Verified discriminant values for questions 6 through 10 and plotted vertex coordinates for Q8.',
    submittedAt: '2026-12-27T18:10:00',
    status: 'Submitted' as const,
  },
  {
    id: 'sub-3',
    assignmentId: 'asg-2',
    studentId: 's-2',
    responseText: 'Attached summary of saturated vs unsaturated hydrocarbons along with functional group table and lab safety observations.',
    submittedAt: '2026-12-27T19:05:00',
    status: 'Reviewed' as const,
    teacherRemarks: 'Thorough lab notes. Excellent clarity on covalent bond diagrams.',
    reviewedAt: '2026-12-28T09:40:00',
  },
  {
    id: 'sub-4',
    assignmentId: 'asg-1',
    studentId: 's-4',
    responseText: 'All factorization and quadratic formula solutions are verified. Had a small doubt in Q9 word problem setup.',
    submittedAt: '2026-12-28T08:15:00',
    status: 'Submitted' as const,
  },
];

const announcements = [
  {
    id: 'ann-1',
    title: 'Final Examination Timetable Released (2026-27)',
    content: 'The Final Examination schedule for Grades 8, 9, and 10 is now published. Examinations commence on February 15, 2027. Students are advised to complete all practical records and revision worksheets before January 28.',
    category: 'Exam' as const,
    audience: 'All' as const,
    eventDate: '2027-02-15',
    authorName: 'Dr. Kavitha Rao',
    authorRole: 'admin' as const,
    createdAt: '2026-12-27T10:30:00',
    pinned: true,
  },
  {
    id: 'ann-2',
    title: 'Annual Science & Innovation Exhibition',
    content: 'CMR School(kundanpally) warmly invites parents and guardians to our Annual Science & Innovation Exhibition on January 18, 2027 from 9:30 AM to 2:30 PM in the Main Auditorium courtyard.',
    category: 'Event' as const,
    audience: 'Parents' as const,
    eventDate: '2027-01-18',
    authorName: 'Dr. Kavitha Rao',
    authorRole: 'admin' as const,
    createdAt: '2026-12-26T15:00:00',
    pinned: true,
  },
  {
    id: 'ann-3',
    title: 'Winter Break & Republic Day Rehearsal Notice',
    content: 'Classes will remain closed for Winter Break on January 1, 2027. Regular academic sessions resume on January 2, 2027. House captains must report at 8:00 AM for Republic Day parade planning.',
    category: 'Holiday' as const,
    audience: 'All' as const,
    eventDate: '2027-01-01',
    authorName: 'Dr. Kavitha Rao',
    authorRole: 'admin' as const,
    createdAt: '2026-12-24T12:15:00',
  },
  {
    id: 'ann-4',
    title: 'Grade 10-A Mathematics Revision Session',
    content: 'An optional doubt-clearing session on Trigonometry and Quadratic Equations will be held in Room 301 this Saturday after Period 4.',
    category: 'Class Update' as const,
    audience: 'Students' as const,
    classId: 'c-10a',
    eventDate: '2027-01-02',
    authorName: 'Ananya Deshmukh',
    authorRole: 'teacher' as const,
    createdAt: '2026-12-28T09:10:00',
  },
  {
    id: 'ann-5',
    title: 'Faculty Academic Review Meeting',
    content: 'All department heads and class teachers are requested to attend the term review meeting in the Conference Hall on January 5, 2027 at 3:00 PM to finalize pre-board readiness plans.',
    category: 'Notice' as const,
    audience: 'Teachers' as const,
    eventDate: '2027-01-05',
    authorName: 'Dr. Kavitha Rao',
    authorRole: 'admin' as const,
    createdAt: '2026-12-25T16:45:00',
  },
];

export const createInitialState = (): ERPState => ({
  settings: {
    name: 'CMR School(kundanpally)',
    shortName: 'CMR',
    motto: 'Explore to Invent',
    academicYear: '2026-27',
    address: 'No. 14, Knowledge Park Avenue, HRBR Layout, Bengaluru - 560043',
    phone: '+91 80 2544 1900',
    email: 'office@cmrhigh.edu',
    website: 'www.cmrhigh.edu',
    affiliation: 'CBSE Affiliation No. 830412',
    principalName: 'Dr. Kavitha Rao',
  },
  users: [
    {
      id: 'u-admin',
      username: 'admin',
      email: 'principal@cmrhigh.edu',
      password: 'demo',
      name: 'Dr. Kavitha Rao',
      role: 'admin',
      title: 'Principal & Administrator',
      avatarUrl: AVATAR_PRINCIPAL,
    },
    {
      id: 'u-teacher',
      username: 'teacher',
      email: 'ananya.deshmukh@cmrhigh.edu',
      password: 'demo',
      name: 'Ananya Deshmukh',
      role: 'teacher',
      linkedTeacherId: 't-1',
      title: 'Senior Mathematics Faculty · Grade 10-A',
      avatarUrl: AVATAR_TEACHER_ONE,
    },
    {
      id: 'u-student',
      username: 'student',
      email: 'aarav.sharma@student.cmrhigh.edu',
      password: 'demo',
      name: 'Aarav Sharma',
      role: 'student',
      linkedStudentId: 's-1',
      title: 'Grade 10 - A · Roll No. 1',
      avatarUrl: AVATAR_STUDENT_ONE,
    },
    {
      id: 'u-parent',
      username: 'parent',
      email: 'rajesh.sharma@example.com',
      password: 'demo',
      name: 'Rajesh Sharma',
      role: 'parent',
      linkedStudentId: 's-1',
      childName: 'Aarav Sharma',
      title: 'Parent of Aarav Sharma (10-A)',
    },
  ],
  classes,
  students,
  teachers,
  staffAttendance,
  attendance,
  subjects,
  examinations,
  marks,
  timetablePeriods,
  timetable,
  substitutions: [
    {
      id: 'subt-1',
      date: TODAY_STR,
      classId: 'c-8b',
      periodNo: 2,
      originalTeacherId: 't-8',
      substituteTeacherId: 't-2',
      subjectName: 'Science',
      reason: 'Scheduled medical leave',
    },
  ],
  feeRecords,
  feePayments,
  assignments,
  submissions,
  announcements,
  activities: [
    {
      id: 'act-1',
      action: 'Published Final Examination Timetable notice',
      actor: 'Dr. Kavitha Rao',
      role: 'admin',
      module: 'Announcements',
      timestamp: '2026-12-27T10:30:00',
    },
    {
      id: 'act-2',
      action: 'Reviewed science lab summary for Diya Patel (10-A)',
      actor: 'Dr. Rohan Kulkarni',
      role: 'teacher',
      module: 'Assignments',
      timestamp: '2026-12-28T09:40:00',
    },
    {
      id: 'act-3',
      action: 'Posted Grade 10-A Mathematics revision session update',
      actor: 'Ananya Deshmukh',
      role: 'teacher',
      module: 'Announcements',
      timestamp: '2026-12-28T09:10:00',
    },
    {
      id: 'act-4',
      action: 'Marked morning attendance for Grade 10-A',
      actor: 'Ananya Deshmukh',
      role: 'teacher',
      module: 'Attendance',
      timestamp: `${TODAY_STR}T09:15:00`,
    },
  ],
});
