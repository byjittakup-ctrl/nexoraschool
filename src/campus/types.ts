export type LocationId =
  | 'overview'
  | 'school_sign'
  | 'entrance_gate'
  | 'exit_gate'
  | 'flagpole'
  | 'nexora_dome'
  | 'festive_plaza'
  | 'nx1'
  | 'nx2'
  | 'nx3'
  | 'mega_parking'
  | 'auditorium'
  | 'garage'
  | 'hospital'
  | 'agriculture'
  | 'canteen'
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
    subtitle: 'โรงเรียนสาธิตเน็กโซรา (จุ 10,000 คน)',
    zone: 'มุมมองทั้งหมด',
    description:
      'แผนที่จำลอง 3 มิติโรงเรียนสาธิตเน็กโซรา รองรับนักเรียน 10,000 คน ครบครันทั้งโดมเน็กโซรา โรงอาหารใหญ่ ที่จอดรถ 1,000 คัน ลานคริสต์มาส แปลงเกษตร และโซนกีฬา',
    accentColor: '#eab308',
    labelPosition: [0, 32, -24],
    targetPosition: [0, 2, -24],
    cameraPosition: [0, 128, 175],
    showFloatingLabel: false,
  },
  {
    id: 'school_sign',
    nameTh: 'ป้ายโรงเรียนสาธิตเน็กโซรา',
    subtitle: 'ด้านหน้า · ทิศตะวันตก',
    zone: 'ด้านหน้าโรงเรียน',
    description:
      'ป้ายหินโค้งสลักชื่อโรงเรียนสีทองบนพื้นน้ำเงิน เชื่อมต่อแนวกำแพงรั้วและแปลงดอกไม้ต้อนรับอย่างลงตัว',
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
      'ประตูทางเข้าหลักด้านทิศตะวันตก เชื่อมต่อถนนใหญ่และทางม้าลายเข้าสู่ถนนภายใน ลานจอดรถ 1,000 คัน และอาคารเรียน',
    accentColor: '#2563eb',
    labelPosition: [-28, 7.5, 44],
    targetPosition: [-28, 2, 41],
    cameraPosition: [-34, 16, 70],
    showFloatingLabel: true,
  },
  {
    id: 'exit_gate',
    nameTh: 'ประตูทางออก',
    subtitle: 'ด้านหน้า · ฝั่งขวา',
    zone: 'ด้านหน้าโรงเรียน',
    description:
      'ประตูทางออกสู่ถนนใหญ่ด้านทิศตะวันตก พร้อมป้อมรักษาความปลอดภัย ป้ายบอกทาง และจุดรับ-ส่งนักเรียน',
    accentColor: '#0284c7',
    labelPosition: [28, 7.5, 44],
    targetPosition: [28, 2, 41],
    cameraPosition: [34, 16, 70],
    showFloatingLabel: true,
  },
  {
    id: 'flagpole',
    nameTh: 'แท่นเสาธงชาติ (นอกโดม)',
    subtitle: 'โซนกลาง · หน้าโดมเน็กโซรา',
    zone: 'โซนกลาง',
    description:
      'แท่นเสาธงชาติไทยกลางแจ้งตั้งอยู่นอกโดม พร้อมเวทีประกาศและลานเข้าแถวหน้าเสาธงขนาดใหญ่รองรับนักเรียน 10,000 คน',
    accentColor: '#dc2626',
    labelPosition: [0, 19.5, 26.8],
    targetPosition: [0, 5.5, 25],
    cameraPosition: [22, 24, 52],
    showFloatingLabel: true,
  },
  {
    id: 'nexora_dome',
    nameTh: 'โดมเน็กโซรา (10,000 คน)',
    subtitle: 'โดมอเนกประสงค์ & ลานเข้าแถว',
    zone: 'โซนกลาง',
    description:
      'โดมเน็กโซราขนาดยักษ์หลังคาโค้งโปร่งรับแสงธรรมชาติ เชื่อมต่อแท่นเสาธงชาติด้านหน้า รองรับนักเรียนเข้าแถวและทำกิจกรรม 10,000 คน',
    accentColor: '#0ea5e9',
    labelPosition: [0, 16.5, -2.5],
    targetPosition: [0, 5, -2.5],
    cameraPosition: [26, 28, 34],
    showFloatingLabel: true,
  },
  {
    id: 'festive_plaza',
    nameTh: 'ลานคริสต์มาส 2569 & ปีใหม่ 2570',
    subtitle: 'โซนขวา-หน้า · แทนที่แปลงเกษตรเดิม',
    zone: 'โซนขวา-หน้า',
    description:
      'ลานเฉลิมฉลองเทศกาลคริสต์มาส 2569 และปีใหม่ 2570 สไตล์ดิจิทัล พร้อมต้นคริสต์มาสโฮโลแกรม ซุ้มประตูไฟ จอ LED และพลุฉลอง',
    accentColor: '#38bdf8',
    labelPosition: [58.0, 14.0, 21.5],
    targetPosition: [58.0, 4.0, 21.5],
    cameraPosition: [58.0, 22.0, 48.0],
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
    labelPosition: [-41.0, 14.5, 22.0],
    targetPosition: [-41.0, 4.5, 22.0],
    cameraPosition: [-14, 19, 42],
    showFloatingLabel: true,
  },
  {
    id: 'nx2',
    nameTh: 'อาคารเรียน NX2',
    subtitle: '3 ชั้น · หลังคาสีน้ำเงิน',
    zone: 'โซนซ้าย',
    description:
      'อาคารเรียน 3 ชั้นโทนสีครีม หลังคาสีน้ำเงินสดใส เชื่อมต่อถนนหน้าอาคารและที่จอดรถเน็กโซราขนาดใหญ่',
    accentColor: '#2563eb',
    labelPosition: [-41.0, 14.5, 0.0],
    targetPosition: [-41.0, 4.5, 0.0],
    cameraPosition: [-14, 19, 20],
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
    labelPosition: [-41.0, 14.5, -22.0],
    targetPosition: [-41.0, 4.5, -22.0],
    cameraPosition: [-14, 19, -2],
    showFloatingLabel: true,
  },
  {
    id: 'mega_parking',
    nameTh: 'ที่จอดรถเน็กโซรา (1,000 คัน)',
    subtitle: 'อาคารจอด 2 ชั้น & ลานจอดตีเส้นว่าง',
    zone: 'โซนซ้าย-นอก',
    description:
      'ศูนย์จอดรถเน็กโซราขนาดใหญ่รองรับ 1,000 คัน ตีเส้นช่องจอดรถเป็นระเบียบทั้งลานด้านล่างและอาคารจอด 2 ชั้น เชื่อมต่อถนนหลักและโรงจอดรถเน็กโซรา',
    accentColor: '#1d4ed8',
    labelPosition: [-89.0, 11.5, -6.0],
    targetPosition: [-89.0, 3.0, -6.0],
    cameraPosition: [-48, 46, 52],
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
    labelPosition: [0, 18.8, -45.0],
    targetPosition: [0, 6.0, -43.0],
    cameraPosition: [18, 24, -12],
    showFloatingLabel: true,
  },
  {
    id: 'garage',
    nameTh: 'โรงจอดรถเน็กโซรา',
    subtitle: 'ข้างที่จอดรถเน็กโซรา · หลังคาโค้งสีเงิน',
    zone: 'โซนซ้าย-หลัง',
    description:
      'โรงจอดรถมีหลังคาคลุมข้างที่จอดรถเน็กโซรา ตีเส้นช่องจอดรถเป็นระเบียบ เชื่อมต่อถนนรอบสนามฟุตบอลและลานจอดหลัก',
    accentColor: '#0284c7',
    labelPosition: [-89.0, 8.2, -69.5],
    targetPosition: [-89.0, 2.5, -69.5],
    cameraPosition: [-89.0, 18.0, -40.0],
    showFloatingLabel: true,
  },
  {
    id: 'hospital',
    nameTh: 'อาคารพยาบาลเน็กโซรา',
    subtitle: '4 ชั้น · ข้างโรงจอดรถเน็กโซรา',
    zone: 'โซนซ้าย-หลัง',
    description:
      'อาคารพยาบาลเน็กโซราขนาดใหญ่สูง 4 ชั้น ข้างโรงจอดรถเน็กโซรา พร้อมชานจอดรถพยาบาลฉุกเฉิน ตรากากบาทแดง และโถงรับผู้ป่วยเชื่อมต่อถนนใหญ่',
    accentColor: '#dc2626',
    labelPosition: [-61.0, 18.0, -74.0],
    targetPosition: [-61.0, 6.0, -74.0],
    cameraPosition: [-61.0, 22.0, -34.0],
    showFloatingLabel: true,
  },
  {
    id: 'agriculture',
    nameTh: 'แปลงเกษตร',
    subtitle: 'โซนหลัง-ขวา · แปลงผัก & โรงเรือน',
    zone: 'โซนหลัง-ขวา',
    description:
      'พื้นที่เรียนรู้เกษตรพอเพียง ล้อมรั้วขาวน่ารัก ประกอบด้วยแปลงผักปลอดสารพิษและโรงเรือนเพาะชำ 2 หลัง',
    accentColor: '#16a34a',
    labelPosition: [52.0, 8.5, -44.5],
    targetPosition: [52.0, 1.8, -44.5],
    cameraPosition: [52, 18, -18],
    showFloatingLabel: true,
  },
  {
    id: 'canteen',
    nameTh: 'โรงอาหารเน็กโซรา (10,000 คน)',
    subtitle: 'ร้านค้า · ร้านอาหาร · คาเฟ่ · ถังขยะ 4 สี',
    zone: 'โซนขวา',
    description:
      'โรงอาหารหลังคาโค้งสีเงินขนาดใหญ่รองรับนักเรียน 10,000 คน ภายในมีร้านค้าเน็กโซราขนาดใหญ่ ร้านอาหารเน็กโซรา คาเฟ่เน็กโซรา และจุดทิ้งขยะแยก 4 สี (น้ำเงิน เขียว เหลือง แดง)',
    accentColor: '#64748b',
    labelPosition: [58.0, 15.0, -6.5],
    targetPosition: [58.0, 4.0, -6.5],
    cameraPosition: [26, 26, 22],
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
    labelPosition: [0, 14.0, -78.5],
    targetPosition: [0, 2.5, -78.5],
    cameraPosition: [0, 38, -26],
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
    labelPosition: [111.0, 9.0, -24.0],
    targetPosition: [111.0, 2.0, -24.0],
    cameraPosition: [84, 22, -2],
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
    labelPosition: [111.0, 8.5, 2.0],
    targetPosition: [111.0, 1.8, 2.0],
    cameraPosition: [84, 20, 24],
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
    labelPosition: [111.0, 8.5, 25.0],
    targetPosition: [111.0, 1.8, 25.0],
    cameraPosition: [84, 20, 46],
    showFloatingLabel: true,
  },
];
