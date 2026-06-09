// KKU Portal — demo seed content.
// `seed(api)` inserts records in dependency order, resolving relations by the
// IDs returned from earlier inserts. `api.create(collection, payload)` returns
// the created record.

export async function seed(api) {
  const now = new Date();
  const daysFromNow = (d) => new Date(now.getTime() + d * 864e5).toISOString();

  // --- Colleges ----------------------------------------------------------
  const colleges = {};
  const collegeData = [
    { key: 'cs', name: 'College of Computer Science', name_ar: 'كلية علوم الحاسب الآلي', slug: 'computer-science', dean: 'Dr. Ahmed Al-Qahtani', sort: 1 },
    { key: 'med', name: 'College of Medicine', name_ar: 'كلية الطب', slug: 'medicine', dean: 'Dr. Fatimah Asiri', sort: 2 },
    { key: 'eng', name: 'College of Engineering', name_ar: 'كلية الهندسة', slug: 'engineering', dean: 'Dr. Mohammed Al-Shehri', sort: 3 },
    { key: 'bus', name: 'College of Business', name_ar: 'كلية إدارة الأعمال', slug: 'business', dean: 'Dr. Sara Al-Amri', sort: 4 },
  ];
  for (const c of collegeData) {
    const { key, ...payload } = c;
    const rec = await api.create('colleges', {
      ...payload,
      status: 'published',
      description: `<p>The ${payload.name} at King Khalid University delivers accredited programs, research, and community engagement.</p>`,
    });
    colleges[key] = rec.id;
  }

  // --- Departments -------------------------------------------------------
  const departments = {};
  const deptData = [
    { key: 'cs_cs', college: 'cs', name: 'Computer Science', name_ar: 'علوم الحاسب', slug: 'computer-science', head: 'Dr. Khalid Otaibi' },
    { key: 'cs_is', college: 'cs', name: 'Information Systems', name_ar: 'نظم المعلومات', slug: 'information-systems', head: 'Dr. Noura Faleh' },
    { key: 'cs_sec', college: 'cs', name: 'Cybersecurity', name_ar: 'الأمن السيبراني', slug: 'cybersecurity', head: 'Dr. Yousef Zahrani' },
    { key: 'med_int', college: 'med', name: 'Internal Medicine', name_ar: 'الطب الباطني', slug: 'internal-medicine', head: 'Dr. Layla Ghamdi' },
    { key: 'med_sur', college: 'med', name: 'Surgery', name_ar: 'الجراحة', slug: 'surgery', head: 'Dr. Omar Saeed' },
    { key: 'eng_ee', college: 'eng', name: 'Electrical Engineering', name_ar: 'الهندسة الكهربائية', slug: 'electrical-engineering', head: 'Dr. Faisal Harbi' },
    { key: 'eng_ce', college: 'eng', name: 'Civil Engineering', name_ar: 'الهندسة المدنية', slug: 'civil-engineering', head: 'Dr. Maha Dosari' },
    { key: 'bus_acc', college: 'bus', name: 'Accounting', name_ar: 'المحاسبة', slug: 'accounting', head: 'Dr. Tariq Mutairi' },
    { key: 'bus_mkt', college: 'bus', name: 'Marketing', name_ar: 'التسويق', slug: 'marketing', head: 'Dr. Reem Shahrani' },
  ];
  for (const d of deptData) {
    const { key, college, ...payload } = d;
    const rec = await api.create('departments', {
      ...payload,
      college: colleges[college],
      status: 'published',
      description: `<p>The ${payload.name} department offers undergraduate and graduate study with active research groups.</p>`,
    });
    departments[key] = rec.id;
  }

  // --- Programs ----------------------------------------------------------
  const programData = [
    { dept: 'cs_cs', name: 'B.Sc. in Computer Science', slug: 'bsc-computer-science', degree_level: 'bachelor', duration_years: 4 },
    { dept: 'cs_cs', name: 'M.Sc. in Computer Science', slug: 'msc-computer-science', degree_level: 'master', duration_years: 2 },
    { dept: 'cs_sec', name: 'B.Sc. in Cybersecurity', slug: 'bsc-cybersecurity', degree_level: 'bachelor', duration_years: 4 },
    { dept: 'med_int', name: 'Bachelor of Medicine (MBBS)', slug: 'mbbs', degree_level: 'bachelor', duration_years: 6 },
    { dept: 'eng_ee', name: 'B.Sc. in Electrical Engineering', slug: 'bsc-electrical-engineering', degree_level: 'bachelor', duration_years: 5 },
    { dept: 'bus_acc', name: 'B.A. in Accounting', slug: 'ba-accounting', degree_level: 'bachelor', duration_years: 4 },
    { dept: 'bus_mkt', name: 'MBA — Marketing Track', slug: 'mba-marketing', degree_level: 'master', duration_years: 2 },
  ];
  for (const p of programData) {
    const { dept, ...payload } = p;
    await api.create('programs', {
      ...payload,
      department: departments[dept],
      status: 'published',
      tuition: 'Subsidized (Saudi nationals); see admissions for details',
      description: `<p>${payload.name} — accredited program with practical training and capstone projects.</p>`,
    });
  }

  // --- Faculty -----------------------------------------------------------
  const facultyData = [
    { first_name: 'Khalid', last_name: 'Otaibi', title: 'Professor', email: 'k.otaibi@kku.edu.sa', college: 'cs', department: 'cs_cs' },
    { first_name: 'Noura', last_name: 'Faleh', title: 'Associate Professor', email: 'n.faleh@kku.edu.sa', college: 'cs', department: 'cs_is' },
    { first_name: 'Yousef', last_name: 'Zahrani', title: 'Assistant Professor', email: 'y.zahrani@kku.edu.sa', college: 'cs', department: 'cs_sec' },
    { first_name: 'Layla', last_name: 'Ghamdi', title: 'Professor', email: 'l.ghamdi@kku.edu.sa', college: 'med', department: 'med_int' },
    { first_name: 'Faisal', last_name: 'Harbi', title: 'Lecturer', email: 'f.harbi@kku.edu.sa', college: 'eng', department: 'eng_ee' },
    { first_name: 'Reem', last_name: 'Shahrani', title: 'Assistant Professor', email: 'r.shahrani@kku.edu.sa', college: 'bus', department: 'bus_mkt' },
  ];
  for (const f of facultyData) {
    const { college, department, ...payload } = f;
    await api.create('faculty', {
      ...payload,
      college: colleges[college],
      department: departments[department],
      status: 'published',
      bio: `<p>${payload.title} in the department, with teaching and research responsibilities.</p>`,
    });
  }

  // --- News --------------------------------------------------------------
  const newsData = [
    { title: 'KKU Opens Registration for Fall 2026 Semester', category: 'announcement', author: 'Admissions Office', published_date: daysFromNow(-2), excerpt: 'Applications for the upcoming academic year are now open.' },
    { title: 'College of Computer Science Launches AI Research Lab', category: 'research', author: 'Media Center', published_date: daysFromNow(-7), excerpt: 'A new lab focused on machine learning and Arabic NLP.' },
    { title: 'Annual Career Fair Draws 80+ Employers', category: 'events', author: 'Student Affairs', published_date: daysFromNow(-14), excerpt: 'Students connected with leading regional and national employers.' },
    { title: 'KKU Ranked Among Top Saudi Universities for Research Output', category: 'academic', author: 'Office of the President', published_date: daysFromNow(-21), excerpt: 'Recognition reflects sustained investment in research.' },
  ];
  for (const n of newsData) {
    await api.create('news', {
      ...n,
      slug: n.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      status: 'published',
      body: `<p>${n.excerpt}</p><p>Full details will be published on the official portal.</p>`,
    });
  }

  // --- Events ------------------------------------------------------------
  const eventData = [
    { title: 'New Student Orientation', location: 'Main Campus Auditorium', start_date: daysFromNow(20), end_date: daysFromNow(20), college: 'cs' },
    { title: 'Engineering Innovation Expo', location: 'College of Engineering Hall', start_date: daysFromNow(35), end_date: daysFromNow(36), college: 'eng' },
    { title: 'Medical Research Symposium', location: 'Medicine Conference Center', start_date: daysFromNow(45), end_date: daysFromNow(45), college: 'med' },
  ];
  for (const e of eventData) {
    const { college, ...payload } = e;
    await api.create('events', {
      ...payload,
      college: colleges[college],
      status: 'published',
      description: `<p>Join us for ${payload.title} at ${payload.location}.</p>`,
    });
  }

  // --- Pages (with simple nesting) --------------------------------------
  const about = await api.create('pages', {
    title: 'About KKU', slug: 'about', sort: 1, status: 'published',
    content: '<p>King Khalid University is a public university in Abha, Saudi Arabia, offering a wide range of academic programs.</p>',
  });
  await api.create('pages', {
    title: 'Vision & Mission', slug: 'vision-mission', sort: 1, status: 'published', parent: about.id,
    content: '<p>Our vision is academic excellence and impactful research serving the community.</p>',
  });
  await api.create('pages', {
    title: 'Admissions', slug: 'admissions', sort: 2, status: 'published',
    content: '<p>Learn about admission requirements, deadlines, and how to apply.</p>',
  });
  await api.create('pages', {
    title: 'Contact Us', slug: 'contact', sort: 3, status: 'published',
    content: '<p>Abha, Aseer Region, Saudi Arabia. Email: info@kku.edu.sa</p>',
  });
}
