import User from '../models/User.js';
import Report from '../models/Report.js';
import StatusUpdate from '../models/StatusUpdate.js';
import Notification from '../models/Notification.js';
import Comment from '../models/Comment.js';
import { calculatePriorityScore } from './priorityCalculator.js';

const SAMPLE_IMAGES = {
  pothole1: '/images/issues/potholes.jpg',
  pothole2: '/images/issues/potholes.jpg',
  garbage1: '/images/issues/garbage.jpg',
  garbage2: '/images/issues/garbage.jpg',
  streetlight: '/images/issues/streetlights.jpg',
  waterLeak: '/images/issues/water-leakage.jpg',
  drainage: '/images/issues/drainage.jpg'
};

export const seedDatabase = async () => {
  try {
    console.log('Seeding CivicLens database with demo accounts and Mumbai reports...');

    await User.deleteMany({});
    await Report.deleteMany({});
    await StatusUpdate.deleteMany({});
    await Notification.deleteMany({});
    await Comment.deleteMany({});

    // Demo Users
    const citizenUser = await User.create({
      name: 'Sarah Jenkins',
      email: 'citizen@civiclens.org',
      password: 'Citizen@123',
      role: 'citizen',
      phone: '+91 98200 12345',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
    });

    const citizenUser2 = await User.create({
      name: 'David Chen',
      email: 'david.chen@civiclens.org',
      password: 'Citizen@123',
      role: 'citizen',
      phone: '+91 98200 54321',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
    });

    const citizenUser3 = await User.create({
      name: 'Priya Sharma',
      email: 'priya.sharma@civiclens.org',
      password: 'Citizen@123',
      role: 'citizen',
      phone: '+91 98200 33445',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    });

    const adminUser = await User.create({
      name: 'Marcus Vance',
      email: 'admin@civiclens.org',
      password: 'Admin@123',
      role: 'admin',
      phone: '+91 98200 99999',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
    });

    const fieldUser = await User.create({
      name: 'Officer Carlos Diaz',
      email: 'field@civiclens.org',
      password: 'Field@123',
      role: 'field',
      phone: '+91 98200 88888',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
    });

    console.log('Demo and sample users created:');
    console.log('  Demo Citizen:       citizen@civiclens.org / Citizen@123');
    console.log('  Demo Admin:         admin@civiclens.org / Admin@123');
    console.log('  Demo Field Officer: field@civiclens.org / Field@123');
    console.log('  Extra Citizen 1:    david.chen@civiclens.org / Citizen@123');
    console.log('  Extra Citizen 2:    priya.sharma@civiclens.org / Citizen@123');

    // 30 Realistic Reports in Mumbai
    const mumbaiReports = [
      // Potholes (6)
      {
        reportCode: 'CVL-2026-1001',
        title: 'Deep pothole on Linking Road near Khar Telephone Exchange',
        description: 'Large crater in the left lane causing vehicles to brake suddenly. Water collects during rain creating severe skid hazard.',
        category: 'Potholes',
        severity: 'Critical',
        imageUrl: SAMPLE_IMAGES.pothole1,
        location: { type: 'Point', coordinates: [72.8335, 19.0596] },
        addressLabel: 'Linking Road near Khar Telephone Exchange, Bandra West, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward H/West Road Maintenance Unit', assignedAt: new Date(Date.now() - 24 * 3600000), notes: 'Cold mix patch crew deployed.' },
        createdAt: new Date(Date.now() - 48 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1002',
        title: 'Broken road surface at Chakala Metro Station exit 2',
        description: 'Asphalt worn away leaving exposed gravel and sharp edges. Dangerous for two-wheelers during morning and evening rush.',
        category: 'Potholes',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.pothole2,
        location: { type: 'Point', coordinates: [72.8697, 19.1136] },
        addressLabel: 'Andheri-Kurla Road near Chakala Metro Station, Andheri East, Mumbai',
        status: 'Verified',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 36 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1003',
        title: 'Depression on Senapati Bapat Marg near flower market',
        description: 'Road sinking near the flyover pillar causing heavy jolt to passing buses and tempo trucks.',
        category: 'Potholes',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.pothole1,
        location: { type: 'Point', coordinates: [72.8398, 19.0178] },
        addressLabel: 'Senapati Bapat Marg, Dadar West, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser._id,
        createdAt: new Date(Date.now() - 12 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1004',
        title: 'Series of potholes on Aarey Road junction',
        description: 'Multiple rough patches along the bus corridor slowing down traffic heading toward the Western Express Highway.',
        category: 'Potholes',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.pothole2,
        location: { type: 'Point', coordinates: [72.8656, 19.1663] },
        addressLabel: 'Aarey Road Junction, Goregaon East, Mumbai',
        status: 'Resolved',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward P/South Road Maintenance Unit', assignedAt: new Date(Date.now() - 72 * 3600000), notes: 'Surface resurfacing complete.' },
        resolutionNotes: 'Filled and leveled with hot mix asphalt. Smooth surface restored.',
        resolutionImageUrl: SAMPLE_IMAGES.pothole1,
        resolvedAt: new Date(Date.now() - 8 * 3600000),
        createdAt: new Date(Date.now() - 96 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1005',
        title: 'Severe road cavity on LBS Marg near Phoenix Mall',
        description: 'Sunken trench around utility chamber. Two motorcyclists suffered minor falls yesterday evening.',
        category: 'Potholes',
        severity: 'Critical',
        imageUrl: SAMPLE_IMAGES.pothole1,
        location: { type: 'Point', coordinates: [72.8797, 19.0726] },
        addressLabel: 'LBS Marg, Kurla West, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward L Asphalt Team', assignedAt: new Date(Date.now() - 18 * 3600000), notes: 'Barricaded and road base preparation ongoing.' },
        createdAt: new Date(Date.now() - 30 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1006',
        title: 'Edge breakdown on SV Road near Borivali station flyover',
        description: 'Curb side asphalt collapsed leaving an open 4-inch step right beside pedestrian crossing.',
        category: 'Potholes',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.pothole2,
        location: { type: 'Point', coordinates: [72.8561, 19.2307] },
        addressLabel: 'SV Road near Borivali Station, Borivali West, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 6 * 3600000)
      },

      // Water Leakage (6)
      {
        reportCode: 'CVL-2026-1007',
        title: 'Water main rupture on Dr E Moses Road near Nehru Centre',
        description: 'Continuous drinking water fountain shooting onto road from underground municipal pipe. Flooding the left lane.',
        category: 'Water Leakage',
        severity: 'Critical',
        imageUrl: SAMPLE_IMAGES.waterLeak,
        location: { type: 'Point', coordinates: [72.8181, 19.0134] },
        addressLabel: 'Dr E Moses Road near Nehru Centre, Worli, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Hydraulics Department Emergency Squad', assignedAt: new Date(Date.now() - 10 * 3600000), notes: 'Valve isolated; replacement pipe being installed.' },
        createdAt: new Date(Date.now() - 20 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1008',
        title: 'Leaking pipeline joint on Shahid Bhagat Singh Road',
        description: 'Underground joint seepage soaking through the footpath pavers and pooling in front of residential society gate.',
        category: 'Water Leakage',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.waterLeak,
        location: { type: 'Point', coordinates: [72.8258, 18.9067] },
        addressLabel: 'Shahid Bhagat Singh Road, Colaba, Mumbai',
        status: 'Verified',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 28 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1009',
        title: 'Gushing valve chamber on 90 Feet Road near Pant Nagar',
        description: 'Water overflowing from municipal distribution chamber into roadside gutter continuously for 24 hours.',
        category: 'Water Leakage',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.waterLeak,
        location: { type: 'Point', coordinates: [72.9082, 19.0860] },
        addressLabel: '90 Feet Road, Pant Nagar, Ghatkopar East, Mumbai',
        status: 'Resolved',
        createdBy: citizenUser._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward N Water Works', assignedAt: new Date(Date.now() - 50 * 3600000), notes: 'Gasket replacement.' },
        resolutionNotes: 'Faulty pressure valve replaced and tested. Zero leakage confirmed.',
        resolutionImageUrl: SAMPLE_IMAGES.waterLeak,
        resolvedAt: new Date(Date.now() - 12 * 3600000),
        createdAt: new Date(Date.now() - 60 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1010',
        title: 'Clean water leakage near railway crossing on Nehru Road',
        description: 'Pipeline crack under sidewalk wasting potable water. Soil erosion developing near electric pole.',
        category: 'Water Leakage',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.waterLeak,
        location: { type: 'Point', coordinates: [72.8438, 19.0997] },
        addressLabel: 'Nehru Road near Railway Crossing, Vile Parle East, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 14 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1011',
        title: 'Underground conduit break near Diamond Garden',
        description: 'Water bubbling up from beneath road median. Causing wet road conditions on high-speed corner.',
        category: 'Water Leakage',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.waterLeak,
        location: { type: 'Point', coordinates: [72.8997, 19.0522] },
        addressLabel: 'Sion-Trombay Road near Diamond Garden, Chembur, Mumbai',
        status: 'Verified',
        createdBy: citizenUser._id,
        createdAt: new Date(Date.now() - 22 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1012',
        title: 'Supply line seepage on Delisle Road near Currey Road station',
        description: 'Slow continuous trickle from distribution feeder causing slippery algae growth along public walkway.',
        category: 'Water Leakage',
        severity: 'Low',
        imageUrl: SAMPLE_IMAGES.waterLeak,
        location: { type: 'Point', coordinates: [72.8311, 18.9953] },
        addressLabel: 'Delisle Road near Currey Road Station, Lower Parel, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 8 * 3600000)
      },

      // Damaged Streetlights (6)
      {
        reportCode: 'CVL-2026-1013',
        title: 'Non-functional streetlights on Marine Drive promenade',
        description: 'A stretch of 4 lamp posts completely dark opposite Hindu Gymkhana. Poses safety concern for evening pedestrians.',
        category: 'Damaged Streetlights',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.streetlight,
        location: { type: 'Point', coordinates: [72.8236, 18.9438] },
        addressLabel: 'Netaji Subhash Chandra Bose Road, Marine Drive, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward A Electrical Maintenance', assignedAt: new Date(Date.now() - 12 * 3600000), notes: 'Cable short-circuit identified, rewiring underway.' },
        createdAt: new Date(Date.now() - 24 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1014',
        title: 'Flickering pole lamp on Central Avenue near Hiranandani',
        description: 'Streetlight pole 14 strobing continuously and cutting out. Creates blind spot at busy residential intersection.',
        category: 'Damaged Streetlights',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.streetlight,
        location: { type: 'Point', coordinates: [72.9054, 19.1176] },
        addressLabel: 'Central Avenue, Hiranandani Gardens, Powai, Mumbai',
        status: 'Verified',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 32 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1015',
        title: 'Tilted light pole near Inorbit signal on Link Road',
        description: 'Streetlight pole struck by heavy vehicle, leaning at 30 degrees toward traffic lane. Risk of falling.',
        category: 'Damaged Streetlights',
        severity: 'Critical',
        imageUrl: SAMPLE_IMAGES.streetlight,
        location: { type: 'Point', coordinates: [72.8427, 19.1860] },
        addressLabel: 'New Link Road near Inorbit Signal, Malad West, Mumbai',
        status: 'Resolved',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward P/North Electrical Operations', assignedAt: new Date(Date.now() - 40 * 3600000), notes: 'Crane and foundation stabilization team.' },
        resolutionNotes: 'Damaged pole safely removed and replaced with new LED mast unit. Foundation anchored.',
        resolutionImageUrl: SAMPLE_IMAGES.streetlight,
        resolvedAt: new Date(Date.now() - 16 * 3600000),
        createdAt: new Date(Date.now() - 52 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1016',
        title: 'Dark pedestrian walkway near Byculla zoo entrance',
        description: 'Three consecutive sodium lamps extinguished on Dr Ambedkar Road footpath near garden entrance.',
        category: 'Damaged Streetlights',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.streetlight,
        location: { type: 'Point', coordinates: [72.8340, 18.9750] },
        addressLabel: 'Dr Ambedkar Road near Zoo Gate, Byculla East, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 18 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1017',
        title: 'Unlit highway service lane near Santacruz flyover',
        description: 'All 6 lights along WEH service road are non-operational. Commuters forced to walk in pitch dark.',
        category: 'Damaged Streetlights',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.streetlight,
        location: { type: 'Point', coordinates: [72.8542, 19.0818] },
        addressLabel: 'WEH Service Road, Santacruz East, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward H/East Electrical Unit', assignedAt: new Date(Date.now() - 16 * 3600000), notes: 'Feeder pillar switch replaced.' },
        createdAt: new Date(Date.now() - 34 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1018',
        title: 'Broken lamp fixture on MG Road near Apna Bazar',
        description: 'Glass cover broken and bulb dangling by exposed wire above vegetable stall line.',
        category: 'Damaged Streetlights',
        severity: 'Low',
        imageUrl: SAMPLE_IMAGES.streetlight,
        location: { type: 'Point', coordinates: [72.9515, 19.1726] },
        addressLabel: 'MG Road near Apna Bazar, Mulund West, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 10 * 3600000)
      },

      // Garbage Accumulation (6)
      {
        reportCode: 'CVL-2026-1019',
        title: 'Overflowing community bins near Mahim bus depot',
        description: 'Solid waste spilled over sidewalk and into bus entry bay. Strong odor affecting nearby residents and school children.',
        category: 'Garbage Accumulation',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.garbage1,
        location: { type: 'Point', coordinates: [72.8407, 19.0354] },
        addressLabel: 'Lady Jamshedji Road near Mahim Bus Depot, Mahim West, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Solid Waste Management Rapid Clearance', assignedAt: new Date(Date.now() - 6 * 3600000), notes: 'Compactor vehicle scheduled for immediate collection.' },
        createdAt: new Date(Date.now() - 14 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1020',
        title: 'Uncollected market waste on Akurli Road',
        description: 'Vegetable and plastic refuse dumped along the railway boundary wall blocking pedestrian path.',
        category: 'Garbage Accumulation',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.garbage2,
        location: { type: 'Point', coordinates: [72.8679, 19.2062] },
        addressLabel: 'Akurli Road near Railway Boundary, Kandivali East, Mumbai',
        status: 'Verified',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 20 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1021',
        title: 'Commercial refuse dump behind KEM Hospital premises',
        description: 'Boxes and discarded packaging materials piling up near rear emergency entrance.',
        category: 'Garbage Accumulation',
        severity: 'Critical',
        imageUrl: SAMPLE_IMAGES.garbage1,
        location: { type: 'Point', coordinates: [72.8422, 18.9934] },
        addressLabel: 'Dr Babasaheb Ambedkar Road, Parel, Mumbai',
        status: 'Resolved',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward F/South SWM Team', assignedAt: new Date(Date.now() - 26 * 3600000), notes: 'Emergency clearing completed.' },
        resolutionNotes: 'Site cleared completely, disinfected with lime powder, and notice issued to local vendors.',
        resolutionImageUrl: SAMPLE_IMAGES.garbage1,
        resolvedAt: new Date(Date.now() - 5 * 3600000),
        createdAt: new Date(Date.now() - 32 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1022',
        title: 'Litter accumulation at CST subway exit on DN Road',
        description: 'Beverage cups, takeaway containers, and paper bags piled up beside subway staircase.',
        category: 'Garbage Accumulation',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.garbage2,
        location: { type: 'Point', coordinates: [72.8347, 18.9322] },
        addressLabel: 'DN Road near CST Subway Exit, Fort, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 11 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1023',
        title: 'Construction debris on LBS Marg near railway crossing',
        description: 'Loose gravel, bricks, and plaster dumped on roadway edge forcing buses into oncoming lane.',
        category: 'Garbage Accumulation',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.garbage1,
        location: { type: 'Point', coordinates: [72.9372, 19.1438] },
        addressLabel: 'LBS Marg near Railway Crossing, Bhandup West, Mumbai',
        status: 'Verified',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 25 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1024',
        title: 'Open dumpster overflowing on Jagannath Shankar Seth Road',
        description: 'Household waste overflowing onto road corner near residential buildings.',
        category: 'Garbage Accumulation',
        severity: 'Low',
        imageUrl: SAMPLE_IMAGES.garbage2,
        location: { type: 'Point', coordinates: [72.8193, 18.9560] },
        addressLabel: 'Jagannath Shankar Seth Road, Girgaon, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 7 * 3600000)
      },

      // Drainage Issues (6)
      {
        reportCode: 'CVL-2026-1025',
        title: 'Clogged storm water drain near Wadala monorail station',
        description: 'Drain blocked with plastic waste and silt. Water backflowing onto road during moderate shower.',
        category: 'Drainage Issues',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.drainage,
        location: { type: 'Point', coordinates: [72.8580, 19.0176] },
        addressLabel: 'David Sassoon Road near Monorail Station, Wadala West, Mumbai',
        status: 'In Progress',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward F/North Storm Water Drainage Unit', assignedAt: new Date(Date.now() - 14 * 3600000), notes: 'Suction and desilting tanker on site.' },
        createdAt: new Date(Date.now() - 28 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1026',
        title: 'Open manhole near Sion Circle subway entrance',
        description: 'Heavy metal manhole cover missing. Extremely dangerous for motorists and school students.',
        category: 'Drainage Issues',
        severity: 'Critical',
        imageUrl: SAMPLE_IMAGES.drainage,
        location: { type: 'Point', coordinates: [72.8634, 19.0402] },
        addressLabel: 'Sion Circle near Subway, Sion West, Mumbai',
        status: 'Resolved',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Drainage Emergency Response', assignedAt: new Date(Date.now() - 36 * 3600000), notes: 'New ductile iron cover installed immediately.' },
        resolutionNotes: 'Standard ductile iron cover fitted and secured. Surrounding road collar reinforced.',
        resolutionImageUrl: SAMPLE_IMAGES.drainage,
        resolvedAt: new Date(Date.now() - 15 * 3600000),
        createdAt: new Date(Date.now() - 42 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1027',
        title: 'Sewage overflow on Lokhandwala back road',
        description: 'Choked underground sewer line emitting foul odor and wastewater onto pedestrian walkway.',
        category: 'Drainage Issues',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.drainage,
        location: { type: 'Point', coordinates: [72.8276, 19.1363] },
        addressLabel: 'Lokhandwala Complex Back Road, Andheri West, Mumbai',
        status: 'Verified',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 19 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1028',
        title: 'Sunken drain grate near Siddhivinayak Temple',
        description: 'Iron grating collapsed below asphalt level by 3 inches creating vehicle wheel trap.',
        category: 'Drainage Issues',
        severity: 'Medium',
        imageUrl: SAMPLE_IMAGES.drainage,
        location: { type: 'Point', coordinates: [72.8295, 19.0144] },
        addressLabel: 'Veer Savarkar Marg near Siddhivinayak Temple, Prabhadevi, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 13 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1029',
        title: 'Broken gutter slab on Station Road near Post Office',
        description: 'Footpath concrete slab cracked in half over deep drain channel. Pedestrians forced into busy traffic lane.',
        category: 'Drainage Issues',
        severity: 'High',
        imageUrl: SAMPLE_IMAGES.drainage,
        location: { type: 'Point', coordinates: [72.9234, 19.1114] },
        addressLabel: 'Station Road near Post Office, Vikhroli West, Mumbai',
        status: 'Resolved',
        createdBy: citizenUser2._id,
        assignedTo: { name: 'Officer Carlos Diaz', team: 'Ward S Civil Works', assignedAt: new Date(Date.now() - 48 * 3600000), notes: 'Precast slab replacement.' },
        resolutionNotes: 'New heavy-duty precast RCC slab placed and mortared flush with pavement.',
        resolutionImageUrl: SAMPLE_IMAGES.drainage,
        resolvedAt: new Date(Date.now() - 18 * 3600000),
        createdAt: new Date(Date.now() - 56 * 3600000)
      },
      {
        reportCode: 'CVL-2026-1030',
        title: 'Stagnant water accumulation near Tardeo bus terminal',
        description: 'Roadside drain outlet completely silted up causing 2-inch standing water across the bus turnaround.',
        category: 'Drainage Issues',
        severity: 'Low',
        imageUrl: SAMPLE_IMAGES.drainage,
        location: { type: 'Point', coordinates: [72.8141, 18.9696] },
        addressLabel: 'Pandit Madan Mohan Malaviya Road, Tardeo, Mumbai',
        status: 'Submitted',
        createdBy: citizenUser2._id,
        createdAt: new Date(Date.now() - 5 * 3600000)
      }
    ];

    for (const reportData of mumbaiReports) {
      const priorityData = calculatePriorityScore({
        severity: reportData.severity,
        createdAt: reportData.createdAt,
        duplicateCount: 0
      });

      const report = await Report.create({
        ...reportData,
        priorityScore: priorityData.totalScore,
        priorityBreakdown: priorityData
      });

      // Seed realistic status updates
      await StatusUpdate.create({
        reportId: report._id,
        status: 'Submitted',
        note: 'Issue submitted by citizen with photograph and location coordinates.',
        visibility: 'public',
        updatedBy: report.createdBy,
        createdAt: report.createdAt
      });

      if (['Verified', 'In Progress', 'Resolved'].includes(report.status)) {
        await StatusUpdate.create({
          reportId: report._id,
          status: 'Verified',
          note: 'Municipal operations team verified defect location and severity.',
          visibility: 'public',
          updatedBy: adminUser._id,
          createdAt: new Date(new Date(report.createdAt).getTime() + 4 * 3600000)
        });
      }

      if (['In Progress', 'Resolved'].includes(report.status)) {
        await StatusUpdate.create({
          reportId: report._id,
          status: 'In Progress',
          note: `Field assignment: ${report.assignedTo?.team || 'Rapid Response Unit'}. Field crew dispatched.`,
          visibility: 'public',
          updatedBy: adminUser._id,
          createdAt: new Date(new Date(report.createdAt).getTime() + 10 * 3600000)
        });
      }

      if (report.status === 'Resolved') {
        await StatusUpdate.create({
          reportId: report._id,
          status: 'Resolved',
          note: `Resolution confirmed: ${report.resolutionNotes}`,
          visibility: 'public',
          updatedBy: fieldUser._id,
          createdAt: report.resolvedAt || new Date()
        });

        // Seed 5-star citizen feedback for resolved reports
        report.feedback = {
          rating: 5,
          comment: 'Outstanding response time and clean patching. Great work by Ward maintenance!',
          submittedAt: new Date(new Date(report.resolvedAt || report.createdAt).getTime() + 3600000)
        };
        await report.save();
      }

      // Add sample citizen upvotes
      if (['Verified', 'In Progress', 'Resolved'].includes(report.status)) {
        report.upvotes = [citizenUser._id, citizenUser2._id];
        report.upvoteCount = 2;
        await report.save();
      }
    }

    // Seed Sample Comments on first 3 reports
    const seededReports = await Report.find().limit(3);
    if (seededReports.length > 0) {
      await Comment.create({
        report: seededReports[0]._id,
        author: citizenUser._id,
        authorName: citizenUser.name,
        authorRole: 'citizen',
        text: 'Noticed this hazard this morning on the way to station. Pedestrians are forced onto traffic lane.'
      });

      await Comment.create({
        report: seededReports[0]._id,
        author: adminUser._id,
        authorName: adminUser.name,
        authorRole: 'admin',
        text: 'Complaint verified and prioritized. Work order issued to Ward Rapid Response Unit.'
      });

      await Comment.create({
        report: seededReports[0]._id,
        author: fieldUser._id,
        authorName: fieldUser.name,
        authorRole: 'field',
        text: 'Crew en route with asphalt patching equipment. Traffic cones placed on site.'
      });
    }

    // Seed Sample Notifications
    await Notification.create({
      recipient: citizenUser._id,
      report: seededReports[0]?._id,
      type: 'status_change',
      title: 'Status Update: Verified',
      message: `Your report "${seededReports[0]?.title}" was reviewed and verified by municipal triage.`,
      read: false
    });

    await Notification.create({
      recipient: citizenUser._id,
      report: seededReports[0]?._id,
      type: 'assignment',
      title: 'Field Officer Dispatched',
      message: `Officer Carlos Diaz has been assigned to your report "${seededReports[0]?.title}".`,
      read: false
    });

    if (seededReports[1]) {
      await Notification.create({
        recipient: citizenUser._id,
        report: seededReports[1]._id,
        type: 'comment',
        title: 'New Comment on Report',
        message: `Admin Marcus Vance posted an update on "${seededReports[1].title}".`,
        read: true
      });
    }

    console.log(`Successfully seeded ${mumbaiReports.length} civic reports, comments, notifications, and feedback.`);
  } catch (error) {
    console.error(`Seeding Error: ${error.message}`);
  }
};

export const autoSeedIfEmpty = async () => {
  try {
    // Purge any stale reports outside Mumbai bounds (lat 18.89-19.27, lng 72.77-72.99)
    const purgeResult = await Report.deleteMany({
      $or: [
        { 'location.coordinates.1': { $lt: 18.89 } },
        { 'location.coordinates.1': { $gt: 19.27 } },
        { 'location.coordinates.0': { $lt: 72.77 } },
        { 'location.coordinates.0': { $gt: 72.99 } }
      ]
    });
    if (purgeResult.deletedCount > 0) {
      console.log(`Purged ${purgeResult.deletedCount} out-of-bounds report(s) outside Mumbai.`);
    }

    const reportCount = await Report.countDocuments();
    if (reportCount === 0) {
      console.log('Empty database detected. Running automatic demo seeder...');
      await seedDatabase();
    }
  } catch (err) {
    console.warn(`Could not run autoSeedIfEmpty: ${err.message}`);
  }
};
