window.CHART_TEMPLATES = {
  blank: {
    id: 'tpl-blank',
    title: 'ผังองค์กรเปล่า',
    subtitle: 'โครงสร้างเริ่มต้นแบบเป็นกลาง เหมาะสำหรับทุกองค์กร',
    badge: 'ว่าง',
    accent: '#007aff',
    data: {
      title: 'ผังโครงสร้างองค์กร',
      subtitle: '',
      background: { value: 'default', image: '' },
      president: {
        id: 'pres-1',
        position: 'หัวหน้า / ผู้อำนวยการ',
        name: 'ชื่อหัวหน้า',
        major: 'สังกัด',
        year: '1',
        status: 'confirmed',
        vacantNote: 'รอเปิดรับสมัคร / สรรหา'
      },
      executives: [
        { id: 'exec-1', position: 'รองหัวหน้าฝ่ายที่ 1', name: 'ชื่อผู้บริหาร 1', major: '', year: '', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา', children: [] },
        { id: 'exec-2', position: 'รองหัวหน้าฝ่ายที่ 2', name: 'ชื่อผู้บริหาร 2', major: '', year: '', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา', children: [] },
        { id: 'exec-3', position: 'เลขานุการ / การเงิน', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา', children: [] }
      ],
      departments: [
        {
          id: 'dept-1', name: 'ฝ่ายที่ 1', nameEn: 'Department 1', parentExecIds: ['exec-1'],
          description: 'รายละเอียดหน้าที่ความรับผิดชอบของฝ่ายที่ 1',
          members: [
            { id: 'd1-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
            { id: 'd1-m2', position: 'รองหัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
          ]
        },
        {
          id: 'dept-2', name: 'ฝ่ายที่ 2', nameEn: 'Department 2', parentExecIds: ['exec-1'],
          description: 'รายละเอียดหน้าที่ความรับผิดชอบของฝ่ายที่ 2',
          members: [
            { id: 'd2-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
            { id: 'd2-m2', position: 'รองหัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
          ]
        },
        {
          id: 'dept-3', name: 'ฝ่ายที่ 3', nameEn: 'Department 3', parentExecIds: ['exec-2'],
          description: 'รายละเอียดหน้าที่ความรับผิดชอบของฝ่ายที่ 3',
          members: [
            { id: 'd3-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
            { id: 'd3-m2', position: 'รองหัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
          ]
        },
        {
          id: 'dept-4', name: 'ฝ่ายที่ 4', nameEn: 'Department 4', parentExecIds: ['exec-2'],
          description: 'รายละเอียดหน้าที่ความรับผิดชอบของฝ่ายที่ 4',
          members: [
            { id: 'd4-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
            { id: 'd4-m2', position: 'รองหัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
          ]
        }
      ]
    }
  },
  corporate: {
    id: 'tpl-corporate',
    title: 'โครงสร้างบริษัท / สตาร์ทอัพ',
    subtitle: 'CEO + 4 สายงานหลัก (Product, Tech, Marketing, Ops)',
    badge: 'องค์กร',
    accent: '#af52de',
    data: {
      title: 'โครงสร้างทีมงานองค์กร',
      subtitle: '',
      background: { value: 'default', image: '' },
      president: {
        id: 'pres-1', position: 'Chief Executive Officer', name: 'CEO', major: 'Executive', year: '', status: 'confirmed', vacantNote: 'ตำแหน่งว่าง'
      },
      executives: [
        { id: 'exec-1', position: 'Head of Product', name: 'Product Lead', major: 'Product', year: '', status: 'confirmed', vacantNote: 'ตำแหน่งว่าง', children: [] },
        { id: 'exec-2', position: 'Head of Engineering', name: 'Tech Lead', major: 'Tech', year: '', status: 'confirmed', vacantNote: 'ตำแหน่งว่าง', children: [] },
        { id: 'exec-3', position: 'Head of Marketing', name: 'Growth Lead', major: 'Marketing', year: '', status: 'inviting', vacantNote: 'ตำแหน่งว่าง', children: [] },
        { id: 'exec-4', position: 'Head of Operations', name: 'Ops Lead', major: 'Ops', year: '', status: 'confirmed', vacantNote: 'ตำแหน่งว่าง', children: [] }
      ],
      departments: [
        { id: 'dept-1', name: 'ออกแบบ UI/UX', nameEn: 'Design', parentExecIds: ['exec-1'], description: 'ออกแบบประสบการณ์ผู้ใช้และระบบดีไซน์', members: [{ id: 'c1-m1', position: 'Lead Designer', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] },
        { id: 'dept-2', name: 'พัฒนาซอฟต์แวร์', nameEn: 'Engineering', parentExecIds: ['exec-2'], description: 'พัฒนาเว็บ แอป และระบบหลังบ้าน', members: [{ id: 'c2-m1', position: 'Senior Dev', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] },
        { id: 'dept-3', name: 'สื่อสารและคอนเทนต์', nameEn: 'Marketing', parentExecIds: ['exec-3'], description: 'ดูแลแบรนด์และสื่อโซเชียล', members: [{ id: 'c3-m1', position: 'Content Lead', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] },
        { id: 'dept-4', name: 'บัญชีและบุคคล', nameEn: 'Finance & HR', parentExecIds: ['exec-4'], description: 'ดูแลงบประมาณและบุคลากร', members: [{ id: 'c4-m1', position: 'HR Manager', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] }
      ]
    }
  },
  project: {
    id: 'tpl-project',
    title: 'ทีมจัดงาน / โปรเจกต์',
    subtitle: 'ประธานโครงการ + 3 ฝ่ายหลัก (วางแผน, สื่อ, ประสานงาน)',
    badge: 'โปรเจกต์',
    accent: '#00a896',
    data: {
      title: 'โครงสร้างทีมจัดโครงการ',
      subtitle: '',
      background: { value: 'default', image: '' },
      president: {
        id: 'pres-1', position: 'ประธานโครงการ', name: 'หัวหน้าโครงการ', major: '', year: '', status: 'confirmed', vacantNote: 'ตำแหน่งว่าง'
      },
      executives: [
        { id: 'exec-1', position: 'รองประธานโครงการ', name: 'รองหัวหน้า', major: '', year: '', status: 'confirmed', vacantNote: 'ตำแหน่งว่าง', children: [] },
        { id: 'exec-2', position: 'เลขานุการและเหรัญญิก', name: 'เลขาฯ', major: '', year: '', status: 'inviting', vacantNote: 'ตำแหน่งว่าง', children: [] }
      ],
      departments: [
        { id: 'dept-1', name: 'ฝ่ายกิจกรรมและเนื้อหา', nameEn: 'Program', parentExecIds: ['exec-1'], description: 'ออกแบบตารางกิจกรรมและเนื้อหาในงาน', members: [{ id: 'p1-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] },
        { id: 'dept-2', name: 'ฝ่ายสื่อและประชาสัมพันธ์', nameEn: 'Media & PR', parentExecIds: ['exec-1'], description: 'จัดทำกราฟิก โพสต์ประชาสัมพันธ์ และภาพถ่าย', members: [{ id: 'p2-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] },
        { id: 'dept-3', name: 'ฝ่ายสถานที่และสวัสดิการ', nameEn: 'Logistics', parentExecIds: ['exec-2'], description: 'ดูแลสถานที่ อาหาร อุปกรณ์ และการลงทะเบียน', members: [{ id: 'p3-m1', position: 'หัวหน้าฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอสรรหา' }] }
      ]
    }
  }
};

window.DEFAULT_CHART_DATA = {
  title: 'แผนผังโครงสร้างทีมสมัครรับเลือกตั้ง สโมสรนักศึกษา',
  subtitle: 'อัปเดตสถานการณ์จัดตั้งทีม (กรอบสีเขียว: กำลังทาบทาม)',
  president: {
    id: 'pres-1',
    position: 'นายกสโมสรนักศึกษา',
    name: 'แมทธิว',
    major: 'AI',
    year: '2',
    status: 'confirmed',
    vacantNote: 'รอเปิดรับสมัคร / สรรหา'
  },
  executives: [
    {
      id: 'exec-1',
      position: 'อุปนายกฝ่ายกิจกรรมนักศึกษา',
      name: 'ชาร์ป',
      major: 'AI',
      year: '2',
      status: 'confirmed',
      vacantNote: 'รอเปิดรับสมัคร / สรรหา',
      children: []
    },
    {
      id: 'exec-2',
      position: 'อุปนายกฝ่ายวางแผนยุทธศาสตร์',
      name: 'บีบอย',
      major: 'GIS',
      year: '2',
      status: 'confirmed',
      vacantNote: 'รอเปิดรับสมัคร / สรรหา',
      children: []
    },
    {
      id: 'exec-3',
      position: 'อุปนายกฝ่ายอำนวยการ',
      name: 'นาเดียร์',
      major: 'GIS',
      year: '2',
      status: 'confirmed',
      vacantNote: 'รอเปิดรับสมัคร / สรรหา',
      children: []
    },
    {
      id: 'exec-4',
      position: 'เลขานุการ',
      name: 'มายด์',
      major: 'CS',
      year: '2',
      status: 'inviting',
      vacantNote: 'รอเปิดรับสมัคร / สรรหา',
      children: [
        {
          id: 'exec-4-sub-1',
          position: 'ผู้ช่วยเลขานุการ',
          name: '',
          major: '',
          year: '',
          status: 'vacant',
          vacantNote: 'รอเปิดรับสมัคร / สรรหา',
          vacantBadge: '(ว่าง) ตำแหน่งว่าง'
        }
      ]
    },
    {
      id: 'exec-5',
      position: 'เหรัญญิก',
      name: 'ฟลุค',
      major: 'CS',
      year: '2',
      status: 'confirmed',
      vacantNote: 'รอเปิดรับสมัคร / สรรหา',
      children: [
        {
          id: 'exec-5-sub-1',
          position: 'ผู้ช่วยเหรัญญิก',
          name: 'แก้ม',
          major: 'GIS',
          year: '2',
          status: 'confirmed',
          vacantNote: 'รอเปิดรับสมัคร / สรรหา'
        }
      ]
    }
  ],
  departments: [
    {
      id: 'dept-1',
      name: 'ฝ่ายศิลปวัฒนธรรม',
      nameEn: 'Arts & Culture',
      description: 'ดูแลกิจกรรมด้านศิลปวัฒนธรรม ประเพณี การแสดง และการส่งเสริมเอกลักษณ์ของคณะ/มหาวิทยาลัย',
      members: [
        { id: 'd1-m1', position: 'ประธานฝ่าย', name: 'พลอย', major: 'CY', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd1-m2', position: 'รองประธานฝ่าย', name: 'จี้', major: 'AI', year: '2', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-2',
      name: 'ฝ่ายเทคโนโลยี',
      nameEn: 'Technology',
      description: 'ดูแลระบบเทคนิค โสตทัศนูปกรณ์ เครื่องเสียง ระบบไลฟ์สด และอุปกรณ์เทคโนโลยีในงานกิจกรรม',
      members: [
        { id: 'd2-m1', position: 'ประธานฝ่าย', name: 'โปเต้', major: 'CS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd2-m2', position: 'รองประธานฝ่าย', name: 'เดียร์', major: 'AI', year: '2', status: 'deciding', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-3',
      name: 'ฝ่ายสวัสดิการ',
      nameEn: 'Welfare',
      description: 'ดูแลสวัสดิการนักศึกษา อาหาร เครื่องดื่ม น้ำดื่ม และความเรียบร้อยในการดูแลผู้เข้าร่วมกิจกรรม',
      members: [
        { id: 'd3-m1', position: 'ประธานฝ่าย', name: 'ปาล์มมี่', major: 'AI', year: '2', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd3-m2', position: 'รองประธานฝ่าย', name: 'พี', major: 'CY', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-4',
      name: 'ฝ่ายประสานงาน',
      nameEn: 'Coordination',
      description: 'ประสานงานภายในองค์กร ระหว่างฝ่าย อาจารย์ หน่วยงานภายนอก และผู้สนับสนุนโครงการ',
      members: [
        { id: 'd4-m1', position: 'ประธานฝ่าย', name: 'แตง', major: 'CS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd4-m2', position: 'รองประธานฝ่าย', name: 'พีนัท', major: 'GIS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-5',
      name: 'ฝ่ายสถานที่',
      nameEn: 'Venue & Logistics',
      description: 'จองและจัดเตรียมสถานที่ อุปกรณ์ โต๊ะ เก้าอี้ การขนย้าย และดูแลความเรียบร้อยของพื้นที่จัดงาน',
      members: [
        { id: 'd5-m1', position: 'ประธานฝ่าย', name: 'ต้นกล้า', major: 'AI', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd5-m2', position: 'รองประธานฝ่าย', name: 'แฮม', major: 'IT', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-6',
      name: 'ฝ่ายส่งเสริมกิจกรรมนักศึกษา',
      nameEn: 'Student Activities',
      description: 'วางแผน ส่งเสริม และสนับสนุนโครงการกิจกรรมพัฒนาศักยภาพนักศึกษาตลอดปีการศึกษา',
      members: [
        { id: 'd6-m1', position: 'ประธานฝ่าย', name: 'โสรองต์', major: 'AI', year: '2', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd6-m2', position: 'รองประธานฝ่าย', name: 'เจ้ผิง', major: 'AI', year: '1', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-7',
      name: 'ฝ่ายพยาบาล',
      nameEn: 'Medical & First Aid',
      description: 'ดูแลปฐมพยาบาลเบื้องต้น เตรียมยาและเวชภัณฑ์ และดูแลความปลอดภัยด้านสุขภาพในทุกกิจกรรม',
      members: [
        { id: 'd7-m1', position: 'ประธานฝ่าย', name: 'บีบี', major: 'AI', year: '2', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd7-m2', position: 'รองประธานฝ่าย', name: 'ไดมอนด์', major: 'GIS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-8',
      name: 'ฝ่ายปฏิคม',
      nameEn: 'Protocol & Hospitality',
      description: 'ต้อนรับแขกผู้มีเกียรติ คณาจารย์ พิธีการงานสำคัญ การลงทะเบียน และดูแลความเรียบร้อยหน้างาน',
      members: [
        { id: 'd8-m1', position: 'ประธานฝ่าย', name: 'เอิร์ธ', major: 'AI', year: '2', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd8-m2', position: 'รองประธานฝ่าย', name: 'นิ้ว', major: 'AI', year: '1', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-9',
      name: 'ฝ่ายประชาสัมพันธ์',
      nameEn: 'Public Relations',
      description: 'วางแผนสื่อสาร ประชาสัมพันธ์ข่าวสาร กิจกรรม สื่อโซเชียลมีเดีย และสร้างภาพลักษณ์ของสโมสรนักศึกษา',
      members: [
        { id: 'd9-m1', position: 'ประธานฝ่าย', name: 'อิม', major: 'AI', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd9-m2', position: 'รองประธานฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-10',
      name: 'ฝ่ายกีฬาและชมรม',
      nameEn: 'Sports & Clubs',
      description: 'ดูแลการแข่งขันกีฬา กีฬาสี การจัดตั้งและสนับสนุนกิจกรรมของชมรมนักศึกษาต่างๆ',
      members: [
        { id: 'd10-m1', position: 'ประธานฝ่าย', name: 'ปอแก้ว', major: 'AI', year: '2', status: 'confirmed', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd10-m2', position: 'รองประธานฝ่าย', name: 'พีคิก', major: 'CS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-11',
      name: 'ฝ่ายดิจิทัล',
      nameEn: 'Digital & IT',
      description: 'พัฒนาเว็บไซต์ แอปพลิเคชัน ระบบลงทะเบียนออนไลน์ ออกแบบสื่อดิจิทัล และจัดการข้อมูลสารสนเทศ',
      members: [
        { id: 'd11-m1', position: 'ประธานฝ่าย', name: 'เตเต้', major: 'CS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd11-m2', position: 'รองประธานฝ่าย', name: 'บอส', major: 'CS', year: '2', status: 'inviting', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
        { id: 'd11-m3', position: 'รองประธานฝ่าย', name: 'คิง', major: 'AI', year: '2', status: 'deciding', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    },
    {
      id: 'dept-12',
      name: 'ฝ่ายสันทนาการ',
      nameEn: 'Recreation',
      description: 'สร้างบรรยากาศความสนุกสนาน กิจกรรมละลายพฤติกรรม นันทนาการ และเชื่อมความสัมพันธ์ระหว่างนักศึกษา',
      members: [
        { id: 'd12-m1', position: 'ประธานฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา', vacantBadge: 'ว่าง' },
        { id: 'd12-m2', position: 'รองประธานฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
      ]
    }
  ]
};
