export type LocationId =
  | 'overview'
  | 'school_sign'
  | 'entrance_gate'
  | 'exit_gate'
  | 'flagpole'
  | 'festive_plaza'
  | 'nx1'
  | 'nx2'
  | 'nx3'
  | 'auditorium'
  | 'garage'
  | 'canteen'
  | 'agriculture'
  | 'football_field'
  | 'basketball_court'
  | 'volleyball_court'
  | 'takraw_court';

export interface CampusLocation {
  id: LocationId;
  nameTh: string;
  subtitle: string;
  zone: string;
  description: string;
  accentColor: string;
  /** World coordinate where the floating 3D label anchors */
  labelPosition: [number, number, number];
  /** World coordinate where OrbitControls focuses */
  targetPosition: [number, number, number];
  /** Ideal camera position when inspecting this location */
  cameraPosition: [number, number, number];
  /** Whether to show a floating 3D label above the building */
  showFloatingLabel: boolean;
}

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: 'overview',
    nameTh: 'ภาพรวมโรงเรียน',
    subtitle: 'โรงเรียนสาธิตเน็กโซรา',
    zone: 'มุมมองทั้งหมด',
    description:
      'แผนที่จำลอง 3 มิติโรงเรียนสาธิตเน็กโซรา ครบทุกอาคารเรียน ลานเข้าแถวหน้าเสาธง โซนสนามกีฬา และแปลงเกษตร',
    accentColor: '#eab308',
    labelPosition: [10, 26, -14],
    targetPosition: [10, 2, -16],
    cameraPosition: [12, 92, 134],
    showFloatingLabel: false,
  },
  {
    id: 'school_sign',
    nameTh: 'ป้ายโรงเรียนสาธิตเน็กโซรา',
    subtitle: 'ด้านหน้า · ทิศตะวันตก',
    zone: 'ด้านหน้าโรงเรียน',
    description:
      'ป้ายหินโค้งสลักชื่อโรงเรียนสีทองบนพื้นน้ำเงิน พร้อมแปลงดอกไม้ต้อนรับและทางม้าลายหน้าโรงเรียน',
    accentColor: '#1d4ed8',
    labelPosition: [0, 7.5, 44],
    targetPosition: [0, 2.5, 44],
    cameraPosition: [0, 14, 70],
    showFloatingLabel: true,
  },
  {
    id: 'entrance_gate',
    nameTh: 'ประตูทางเข้า',
    subtitle: 'ด้านหน้า · ฝั่งซ้าย',
    zone: 'ด้านหน้าโรงเรียน',
    description:
      'ประตูทางเข้าหลักด้านทิศตะวันตก เชื่อมต่อถนนใหญ่เข้าสู่ถนนภายในโรงเรียน ลานจอดรถ และโซนอาคารเรียน',
    accentColor: '#2563eb',
    labelPosition: [-20, 7.5, 44],
    targetPosition: [-20, 2, 41],
    cameraPosition: [-27, 15, 68],
    showFloatingLabel: true,
  },
  {
    id: 'exit_gate',
    nameTh: 'ประตูทางออก',
    subtitle: 'ด้านหน้า · ฝั่งขวา',
    zone: 'ด้านหน้าโรงเรียน',
    description:
      'ประตูทางออกสู่ถนนใหญ่ด้านทิศตะวันตก พร้อมป้อมรักษาความปลอดภัยและจุดรับ-ส่งนักเรียน',
    accentColor: '#0284c7',
    labelPosition: [20, 7.5, 44],
    targetPosition: [20, 2, 41],
    cameraPosition: [27, 15, 68],
    showFloatingLabel: true,
  },
  {
    id: 'flagpole',
    nameTh: 'ลานเสาธงชาติ & ที่เข้าแถว',
    subtitle: 'โซนกลาง · สนามหญ้าเข้าแถวนักเรียน',
    zone: 'โซนกลาง',
    description:
      'สนามหญ้าสีเขียวพร้อมแท่นเสาธงชาติไทย เวทีประกาศหน้าเสาธง และลานเข้าแถวหน้าเสาธงของนักเรียน',
    accentColor: '#dc2626',
    labelPosition: [0, 19.5, 6.5],
    targetPosition: [0, 4.5, 9],
    cameraPosition: [20, 24, 38],
    showFloatingLabel: true,
  },
  {
    id: 'festive_plaza',
    nameTh: 'ลานคริสต์มาส 2569 & ปีใหม่ 2570',
    subtitle: 'โซนกลาง · ต้นคริสต์มาสดิจิทัล',
    zone: 'โซนกลาง',
    description:
      'ลานเฉลิมฉลองเทศกาลคริสต์มาส 2569 และวันขึ้นปีใหม่ 2570 สไตล์ดิจิทัล พร้อมต้นคริสต์มาสโฮโลแกรม ซุ้มไฟ และพลุฉลอง',
    accentColor: '#0ea5e9',
    labelPosition: [0, 14.5, -2.5],
    targetPosition: [0, 4.5, 4],
    cameraPosition: [18, 18, 30],
    showFloatingLabel: true,
  },
  {
    id: 'nx1',
    nameTh: 'อาคารเรียน NX1',
    subtitle: '3 ชั้น · หลังคาสีทอง',
    zone: 'โซนซ้าย',
    description:
      'อาคารเรียน 3 ชั้นโทนสีครีมอบอุ่น หลังคาสีทองอร่าม สำหรับห้องเรียนระดับประถมศึกษาและห้องสมุด',
    accentColor: '#eab308',
    labelPosition: [-36.5, 14.5, 19.5],
    targetPosition: [-36.5, 4.5, 19.5],
    cameraPosition: [-12, 19, 39],
    showFloatingLabel: true,
  },
  {
    id: 'nx2',
    nameTh: 'อาคารเรียน NX2',
    subtitle: '3 ชั้น · หลังคาสีน้ำเงิน',
    zone: 'โซนซ้าย',
    description:
      'อาคารเรียน 3 ชั้นโทนสีครีม หลังคาสีน้ำเงินสดใส พร้อมถนนหน้าอาคารที่เชื่อมต่อทุกโซนอย่างสะดวก',
    accentColor: '#2563eb',
    labelPosition: [-36.5, 14.5, 1],
    targetPosition: [-36.5, 4.5, 1],
    cameraPosition: [-12, 19, 20],
    showFloatingLabel: true,
  },
  {
    id: 'nx3',
    nameTh: 'อาคารเรียน NX3',
    subtitle: '3 ชั้น · หลังคาสีเงิน',
    zone: 'โซนซ้าย',
    description:
      'อาคารเรียน 3 ชั้นโทนสีครีม หลังคาสีเงินเมทัลลิก สำหรับห้องเรียนวิทยาศาสตร์ คอมพิวเตอร์ และศิลปะ',
    accentColor: '#94a3b8',
    labelPosition: [-36.5, 14.5, -17.5],
    targetPosition: [-36.5, 4.5, -17.5],
    cameraPosition: [-12, 19, 2],
    showFloatingLabel: true,
  },
  {
    id: 'auditorium',
    nameTh: 'หอประชุมเน็กโซราประกายทอง',
    subtitle: 'อาคารครีม · หลังคาสีทอง',
    zone: 'โซนกลาง-หลัง',
    description:
      'หอประชุมใหญ่ประจำโรงเรียน โดดเด่นด้วยหลังคาทรงไทยประยุกต์สีทองประกาย โถงกระจกสูง และลานกว้างหน้าหอประชุม',
    accentColor: '#f59e0b',
    labelPosition: [0, 18.8, -40],
    targetPosition: [0, 6, -38],
    cameraPosition: [16, 23, -10],
    showFloatingLabel: true,
  },
  {
    id: 'garage',
    nameTh: 'โรงจอดรถเน็กโซรา',
    subtitle: 'ข้างหอประชุม · หลังคาโค้งสีเงิน',
    zone: 'โซนหลัง-ขวา',
    description:
      'โรงจอดรถมีหลังคาคลุมข้างหอประชุมเน็กโซรา รองรับรถยนต์บุคลากรและผู้ปกครอง เชื่อมต่อถนนรอบอาคาร',
    accentColor: '#0284c7',
    labelPosition: [28.5, 8.2, -39.5],
    targetPosition: [28.5, 2.5, -39.5],
    cameraPosition: [24, 15, -14],
    showFloatingLabel: true,
  },
  {
    id: 'canteen',
    nameTh: 'โรงอาหารเน็กโซรา',
    subtitle: 'อาคารโปร่ง · หลังคาสีเงิน',
    zone: 'โซนขวา',
    description:
      'โรงอาหารหลังคาโค้งสีเงินโปร่งสบาย อากาศถ่ายเทดี พร้อมโต๊ะรับประทานอาหารไม้และแสงไฟอบอุ่นยามค่ำ',
    accentColor: '#64748b',
    labelPosition: [40, 12.5, -7.5],
    targetPosition: [40, 3.5, -7.5],
    cameraPosition: [18, 17, 12],
    showFloatingLabel: true,
  },
  {
    id: 'agriculture',
    nameTh: 'แปลงเกษตร',
    subtitle: 'แปลงผัก & โรงเรือนเพาะชำ',
    zone: 'โซนขวา',
    description:
      'พื้นที่เรียนรู้เกษตรพอเพียง ล้อมรั้วขาวน่ารัก ประกอบด้วยแปลงผักปลอดสารพิษและโรงเรือนเพาะชำ 2 หลัง',
    accentColor: '#16a34a',
    labelPosition: [41, 8.5, 16.5],
    targetPosition: [41, 1.5, 16.5],
    cameraPosition: [22, 16, 38],
    showFloatingLabel: true,
  },
  {
    id: 'football_field',
    nameTh: 'สนามฟุตบอล & อัฒจันทร์',
    subtitle: 'โซนหลัง · ลู่วิ่งและที่นั่งเชียร์',
    zone: 'โซนกีฬา',
    description:
      'สนามฟุตบอลหญ้าเขียวพร้อมลู่วิ่งมาตรฐาน โกลตาข่าย ไฟส่องสว่าง และอัฒจันทร์ที่นั่งเชียร์กีฬารอบสนาม',
    accentColor: '#15803d',
    labelPosition: [0, 14.0, -70.0],
    targetPosition: [0, 2.5, -70.0],
    cameraPosition: [0, 34, -22],
    showFloatingLabel: true,
  },
  {
    id: 'basketball_court',
    nameTh: 'สนามบาสเกตบอล',
    subtitle: 'โซนกีฬาขวา · แป้นบาส & อัฒจันทร์',
    zone: 'โซนกีฬา',
    description:
      'สนามบาสเกตบอลกลางแจ้งพื้นสีส้ม-น้ำเงินพร้อมแป้นบาสคู่มาตรฐานและที่นั่งเชียร์ข้างสนาม',
    accentColor: '#ea580c',
    labelPosition: [77.5, 9.0, -21.0],
    targetPosition: [77.5, 2.0, -21.0],
    cameraPosition: [52, 20, 2],
    showFloatingLabel: true,
  },
  {
    id: 'volleyball_court',
    nameTh: 'สนามวอลเลย์บอล',
    subtitle: 'โซนกีฬาขวา · ตาข่าย & ที่นั่งเชียร์',
    zone: 'โซนกีฬา',
    description:
      'สนามวอลเลย์บอลมาตรฐานพร้อมเสาตาข่ายและอัฒจันทร์ที่นั่งเชียร์สำหรับผู้ชมทั้งสองฝั่ง',
    accentColor: '#0d9488',
    labelPosition: [77.5, 8.5, 5.0],
    targetPosition: [77.5, 1.8, 5.0],
    cameraPosition: [52, 19, 24],
    showFloatingLabel: true,
  },
  {
    id: 'takraw_court',
    nameTh: 'สนามตะกร้อ',
    subtitle: 'โซนกีฬาขวา · ตาข่าย & ที่นั่งเชียร์',
    zone: 'โซนกีฬา',
    description:
      'สนามเซปักตะกร้อสีเขียวสดใสพร้อมเส้นวงกลมเสิร์ฟ ตาข่ายมาตรฐาน และอัฒจันทร์เชียร์ข้างสนาม',
    accentColor: '#16a34a',
    labelPosition: [77.5, 8.5, 26.5],
    targetPosition: [77.5, 1.8, 26.5],
    cameraPosition: [54, 18, 45],
    showFloatingLabel: true,
  },
];
