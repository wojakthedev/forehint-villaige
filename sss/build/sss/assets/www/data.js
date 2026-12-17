// Local sample data (no backend). Replace with API calls later.
var CATS = [
  {id:'tech',name:'Technology',careers:['Software Engineer','Data Scientist','Cybersecurity Analyst','Web Designer','AI Engineer','Network Administrator','Cloud Architect','Product Manager','UI/UX Designer']},
  {id:'transport',name:'Transportation & Logistics',careers:['Logistics Manager','Supply Chain Analyst','Pilot','Air Traffic Controller','Fleet Manager','Shipping Coordinator','Railway Engineer','Customs Broker','Warehouse Manager']},
  {id:'business',name:'Business & Finance',careers:['Accountant','Financial Analyst','Investment Banker','Marketing Manager','Business Analyst','Auditor','HR Manager','Entrepreneur','Sales Manager']},
  {id:'health',name:'Healthcare',careers:['Doctor','Nurse','Pharmacist','Physiotherapist','Dentist','Medical Lab Technologist','Psychologist','Nutritionist','Radiographer']},
  {id:'education',name:'Education',careers:['Teacher','Lecturer','School Counselor','Curriculum Designer','Education Administrator','Special Education Teacher','Librarian','Corporate Trainer','Researcher']},
  {id:'science',name:'Science',careers:['Biologist','Chemist','Physicist','Environmental Scientist','Geologist','Biotechnologist','Lab Researcher','Astronomer','Statistician']},
  {id:'engineering',name:'Engineering',careers:['Civil Engineer','Mechanical Engineer','Electrical Engineer','Chemical Engineer','Aerospace Engineer','Industrial Engineer','Biomedical Engineer','Structural Engineer','Petroleum Engineer']},
  {id:'creative',name:'Creative Arts',careers:['Graphic Designer','Animator','Photographer','Content Writer','Film Maker','Interior Designer','Fashion Designer','Musician','Illustrator']},
  {id:'law',name:'Law & Public Service',careers:['Lawyer','Judge','Legal Advisor','Civil Servant','Policy Analyst','Diplomat','Paralegal','Police Officer','Public Prosecutor']},
  {id:'skilled',name:'Skilled Trades',careers:['Electrician','Plumber','Carpenter','Welder','Auto Mechanic','HVAC Technician','Mason','Machinist','Auto Electrician']},
  {id:'hospitality',name:'Hospitality & Tourism',careers:['Hotel Manager','Chef','Tour Guide','Event Planner','Travel Consultant','Restaurant Manager','Flight Attendant','Front Office Manager','Housekeeping Manager']}
];

var CHECKINS = [
  {n:'John Doe',d:'CS Department',m:'30 min ago',s:'Rockstar',img:'av_john.png'},
  {n:'Anonymous User',d:'Law Department',m:'20 hrs ago',s:'Ok',img:'av_anon.png'},
  {n:'Shahzad Iqbal',d:'IT Department',m:'Just now',s:'Not ok',img:'av_shahzad.png'},
  {n:'Tajamal Ali Khan',d:'Management Sciences Department',m:'2 min ago',s:'Confident',img:'av_tajamal.png'},
  {n:'Ayesha',d:'Management Sciences Department',m:'2 min ago',s:'Confident',img:'av_ayesha.png'}
];
var STATUS = {'Rockstar':['#f6fff6','#21c321'],'Ok':['#f6fff6','#21c321'],'Not ok':['#fff5f5','#ef2b2b'],'Confident':['#f3fdff','#14b1e0']};

var NOTIFS = [
  {t:'w',x:'You are invited to visit the Student Wellbeing Support Office today. Please check your schedule for your allocated time.'},
  {t:'w',x:'Your wellbeing check-in is scheduled for today at 03:30 pm. Please attend promptly.'},
  {t:'w',x:'Our team is here to support you. Please visit the Wellbeing Office today at your scheduled time.'},
  {t:'w',x:'Reminder: Your wellbeing session is scheduled for today at 01:30 pm. Please attend.'},
  {t:'w',x:'John, Student Support Services invites you for a check-in today'},
  {t:'c',r:1,x:'You are invited to visit the Career Counselling Office today. Please check your schedule for your allocated time.'},
  {t:'c',r:1,x:'Please visit Student Affairs at 12:30 pm today for your scheduled career session.'},
  {t:'c',r:1,x:'We’re here to assist you with your career goals. Kindly attend your session today.'},
  {t:'c',r:1,x:'This is a reminder to visit the Career Counselling Department today as scheduled.'},
  {t:'c',r:1,x:'John, Student Affairs invites you for a career guidance session today.'},
  {t:'o',x:'The campus library will remain open until 9:00 pm during exam week.',hide:1},
  {t:'o',x:'Orientation schedule for the new semester is now available at Student Affairs.',hide:1}
];

var OPTS = {
  sex:['Male','Female','Other'],
  marital:['Single','Married','Divorced','Widowed','Prefer not to say'],
  religion:['Islam','Christianity','Hinduism','Sikhism','Buddhism','Other','Prefer not to say'],
  education:['Matric / O-Levels','Intermediate / A-Levels','Bachelor’s','Master’s','MPhil / PhD','Other'],
  employment:['None','Student','Part-time','Full-time','Self-employed','Unemployed'],
  income:['None','Below 300,000','300,000 – 600,000','600,000 – 1,200,000','Above 1,200,000'],
  city:['Lahore','Karachi','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Quetta','Other'],
  country:['Pakistan','United Arab Emirates','Saudi Arabia','United Kingdom','United States','Canada','Other']
};

var MESSAGES = [
  '“Hey, just checking in. Thought of you today.”',
  '“Hi, I’m feeling a bit off and could use a familiar voice.”',
  '“Would you like to catch up later today? No pressure.”'
];
