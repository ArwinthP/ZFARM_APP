'use strict';
/* ================= DATA ================= */
const PROV={N:['Northern','උතුරු පළාත','வடக்கு மாகாணம்'],E:['Eastern','නැගෙනහිර පළාත','கிழக்கு மாகாணம்'],W:['Western','බස්නාහිර පළාත','மேல் மாகாணம்'],C:['Central','මධ්‍යම පළාත','மத்திய மாகாணம்'],S:['Southern','දකුණු පළාත','தெற்கு மாகாணம்'],NW:['North Western','වයඹ පළාත','வடமேல் மாகாணம்'],NC:['North Central','උතුරු මැද පළාත','வட மத்திய மாகாணம்'],U:['Uva','ඌව පළාත','ஊவா மாகாணம்'],SG:['Sabaragamuwa','සබරගමුව පළාත','சப்ரகமுவ மாகாணம்']};
const DIST=[
['Jaffna','යාපනය','யாழ்ப்பாணம்','N',9.66,80.01],['Kilinochchi','කිලිනොච්චිය','கிளிநொச்சி','N',9.39,80.40],['Mannar','මන්නාරම','மன்னார்','N',8.98,79.91],['Mullaitivu','මුලතිව්','முல்லைத்தீவு','N',9.27,80.81],['Vavuniya','වවුනියාව','வவுனியா','N',8.75,80.50],
['Trincomalee','ත්‍රිකුණාමලය','திருகோணமலை','E',8.57,81.23],['Batticaloa','මඩකලපුව','மட்டக்களப்பு','E',7.71,81.70],['Ampara','අම්පාර','அம்பாறை','E',7.30,81.67],
['Colombo','කොළඹ','கொழும்பு','W',6.93,79.86],['Gampaha','ගම්පහ','கம்பஹா','W',7.09,80.00],['Kalutara','කළුතර','களுத்துறை','W',6.58,79.96],
['Kandy','මහනුවර','கண்டி','C',7.29,80.63],['Matale','මාතලේ','மாத்தளை','C',7.47,80.62],['Nuwara Eliya','නුවරඑළිය','நுவரெலியா','C',6.97,80.77],
['Galle','ගාල්ල','காலி','S',6.03,80.22],['Matara','මාතර','மாத்தறை','S',5.95,80.55],['Hambantota','හම්බන්තොට','அம்பாந்தோட்டை','S',6.12,81.12],
['Kurunegala','කුරුණෑගල','குருணாகல்','NW',7.49,80.37],['Puttalam','පුත්තලම','புத்தளம்','NW',8.03,79.83],
['Anuradhapura','අනුරාධපුරය','அனுராதபுரம்','NC',8.31,80.40],['Polonnaruwa','පොළොන්නරුව','பொலன்னறுவை','NC',7.94,81.00],
['Badulla','බදුල්ල','பதுளை','U',6.99,81.06],['Monaragala','මොණරාගල','மொணராகலை','U',6.87,81.35],
['Ratnapura','රත්නපුර','இரத்தினபுரி','SG',6.68,80.40],['Kegalle','කෑගල්ල','கேகாலை','SG',7.25,80.35]
].map(a=>({id:a[0],n:[a[0],a[1],a[2]],prov:a[3],lat:a[4],lon:a[5]}));

const CATS=[
['veg',['Vegetables','එළවළු','காய்கறிகள்'],'🥬',130],['fruit',['Fruits','පළතුරු','பழங்கள்'],'🍎',20],['paddy',['Paddy & rice','වී සහ සහල්','நெல் & அரிசி'],'🌾',48],
['grain',['Grains & pulses','ධාන්‍ය සහ රනිල','தானியங்கள் & பருப்பு'],'🫘',35],['spice',['Spices','කුළුබඩු','மசாலா'],'🌶️',8],['plant',['Plantation','වතු බෝග','தோட்டப் பயிர்கள்'],'🥥',95],
['fish',['Fish & seafood','මාළු සහ මුහුදු ආහාර','மீன் & கடல் உணவு'],'🐟',200],['live',['Livestock products','පශු නිෂ්පාදන','கால்நடை பொருட்கள்'],'🥚',42],['root',['Roots & tubers','අල වර්ග','கிழங்கு வகைகள்'],'🍠',28],
['flower',['Flowers & plants','මල් සහ පැළ','பூக்கள் & செடிகள்'],'🌺',330],['input',['Agri inputs','කෘෂි යෙදවුම්','விவசாய இடுபொருட்கள்'],'🧪',175],['pack',['Packaging','ඇසුරුම්','பொதியிடல்'],'📦',30]
].map(a=>({id:a[0],n:a[1],e:a[2],hue:a[3]}));

const ECATS=[
['tractor',['Tractors & land prep','ට්‍රැක්ටර් සහ භූමි සැකසීම','டிராக்டர் & நிலம் தயாரிப்பு'],'🚜',140],['harvest',['Harvesting','අස්වනු නෙලීම','அறுவடை இயந்திரங்கள்'],'🌾',48],
['irrig',['Irrigation','වාරිමාර්ග','நீர்ப்பாசனம்'],'💧',205],['spray',['Spraying','ඉසින උපකරණ','தெளிப்பு கருவிகள்'],'🧴',175],
['tools',['Hand tools','අත් මෙවලම්','கைக்கருவிகள்'],'⛏️',30],['parts',['Spare parts','අමතර කොටස්','உதிரிபாகங்கள்'],'⚙️',215],
['proc',['Processing & milling','සැකසුම් සහ ඇඹරුම්','பதப்படுத்தல் & அரைத்தல்'],'🏭',20],['vehicle',['Farm vehicles','ගොවි වාහන','பண்ணை வாகனங்கள்'],'🛻',10],['other',['Other','වෙනත්','மற்றவை'],'🧰',260]
].map(a=>({id:a[0],n:a[1],e:a[2],hue:a[3]}));

/* product taxonomy for the sell form: category > type > item (en, si, ta) */
const TAX={
veg:[[['Up-Country Vegetables','උඩරට එළවළු','மலைநாட்டு காய்கறிகள்'],[['Carrot','කැරට්','கேரட்'],['Beans','බෝංචි','போஞ்சி'],['Cabbage','ගෝවා','முட்டைக்கோசு'],['Leeks','ලීක්ස්','லீக்ஸ்'],['Beetroot','බීට්රූට්','பீட்ரூட்'],['Potato','අර්තාපල්','உருளைக்கிழங்கு'],['Tomato','තක්කාලි','தக்காளி']]],
 [['Low-Country Vegetables','පහතරට එළවළු','தாழ்நாட்டு காய்கறிகள்'],[['Brinjal','වම්බටු','கத்தரிக்காய்'],['Okra','බණ්ඩක්කා','வெண்டைக்காய்'],['Snake gourd','පතෝල','புடலங்காய்'],['Bitter gourd','කරවිල','பாகற்காய்'],['Pumpkin','වට්ටක්කා','பூசணிக்காய்'],['Long beans','මෑ කරල්','பயற்றங்காய்']]],
 [['Leafy Greens','කොළ එළවළු','கீரை வகைகள்'],[['Kankun','කංකුං','கங்குன்'],['Gotukola','ගොටුකොළ','வல்லாரை'],['Mukunuwenna','මුකුණුවැන්න','பொன்னாங்கண்ணி'],['Lettuce','ලෙටිස්','லெட்டூஸ்']]]],
fruit:[[['Tropical Fruits','නිවර්තන පළතුරු','வெப்பமண்டல பழங்கள்'],[['Banana','කෙසෙල්','வாழைப்பழம்'],['Mango','අඹ','மாம்பழம்'],['Papaya','පැපොල්','பப்பாளி'],['Pineapple','අන්නාසි','அன்னாசி'],['Watermelon','කොමඩු','தர்பூசணி'],['Jackfruit','කොස්','பலாப்பழம்']]],
 [['Citrus & Others','දොඩම් සහ වෙනත්','சிட்ரஸ் & மற்றவை'],[['Lime','දෙහි','எலுமிச்சை'],['Orange','දොඩම්','ஆரஞ்சு'],['Avocado','අලිගැටපේර','வெண்ணெய்ப்பழம்'],['Passion fruit','පැෂන් ෆෘට්','பேஷன் பழம்'],['Rambutan','රඹුටන්','ரம்புட்டான்']]]],
paddy:[[['Rice','සහල්','அரிசி'],[['Keeri Samba rice','කීරි සම්බා සහල්','கீரி சம்பா அரிசி'],['Samba rice','සම්බා සහල්','சம்பா அரிசி'],['Nadu rice','නාඩු සහල්','நாடு அரிசி'],['Suwandel rice','සුවඳැල් සහල්','சுவந்தல் அரிசி'],['Red raw rice','රතු කැකුළු සහල්','சிவப்பு பச்சரிசி']]],
 [['Paddy','වී','நெல்'],[['Nadu paddy','නාඩු වී','நாடு நெல்'],['Samba paddy','සම්බා වී','சம்பா நெல்'],['Keeri Samba paddy','කීරි සම්බා වී','கீரி சம்பா நெல்'],['Red paddy','රතු වී','சிவப்பு நெல்']]]],
grain:[[['Pulses','රනිල','பருப்பு வகைகள்'],[['Green gram','මුං ඇට','பாசிப்பயறு'],['Cowpea','කව්පි','காராமணி'],['Black gram','උදු','உளுந்து'],['Chickpea','කඩල','கடலை'],['Soya beans','සෝයා','சோயா']]],
 [['Cereals & Millets','ධාන්‍ය','தானியங்கள்'],[['Maize','බඩ ඉරිඟු','சோளம்'],['Finger millet','කුරක්කන්','கேழ்வரகு'],['Sesame','තල','எள்']]]],
spice:[[['Whole Spices','සම්පූර්ණ කුළුබඩු','முழு மசாலா'],[['Cinnamon','කුරුඳු','இலவங்கப்பட்டை'],['Black pepper','ගම්මිරිස්','மிளகு'],['Cardamom','එනසාල්','ஏலக்காய்'],['Cloves','කරාබු නැටි','கிராம்பு'],['Nutmeg','සාදික්කා','ஜாதிக்காய்']]],
 [['Chillies & Roots','මිරිස් සහ අල','மிளகாய் & கிழங்கு'],[['Dried chillies','වියළි මිරිස්','காய்ந்த மிளகாய்'],['Green chillies','අමු මිරිස්','பச்சை மிளகாய்'],['Turmeric','කහ','மஞ்சள்'],['Curry leaves','කරපිංචා','கறிவேப்பிலை']]]],
plant:[[['Coconut','පොල්','தேங்காய்'],[['Coconut','පොල්','தேங்காய்'],['King coconut','තැඹිලි','செவ்விளநீர்'],['Copra','පොල් කොප්පරා','கொப்பரை']]],
 [['Tea, Rubber & Others','තේ, රබර් සහ අනෙකුත්','தேயிலை, இறப்பர் & மற்றவை'],[['Tea leaf','තේ දළු','தேயிலை கொழுந்து'],['Rubber sheet','රබර් ෂීට්','இறப்பர் தகடு'],['Areca nut','පුවක්','பாக்கு'],['Cashew','කජු','முந்திரி']]]],
fish:[[['Fresh Fish','නැවුම් මාළු','புதிய மீன்'],[['Seer fish','තොරා','வஞ்சிரம்'],['Tuna','බලයා','சூரை'],['Tilapia','තිලාපියා','திலாப்பியா']]],
 [['Shellfish & Dried','කබොල සහ වියළි','ஓட்டு மீன் & கருவாடு'],[['Prawns','ඉස්සන්','இறால்'],['Crab','කකුළුවන්','நண்டு'],['Cuttlefish','දැල්ලන්','கணவாய்'],['Dried sprats','හුරුල්ලෝ කරවල','நெத்தலி கருவாடு'],['Dried fish','කරවල','கருவாடு']]]],
live:[[['Dairy','කිරි නිෂ්පාදන','பால் பொருட்கள்'],[['Fresh milk','නැවුම් කිරි','பசும்பால்'],['Curd','දී','தயிர்'],['Ghee','ගිතෙල්','நெய்'],['Butter','බටර්','வெண்ணெய்']]],
 [['Eggs & Poultry','බිත්තර සහ කුකුළු මස්','முட்டை & கோழி'],[['Farm eggs','බිත්තර','முட்டை'],['Duck eggs','තාරා බිත්තර','வாத்து முட்டை'],['Village chicken','ගම් කුකුළා','நாட்டுக்கோழி'],['Broiler chicken','බ්‍රොයිලර් කුකුළා','பிராய்லர் கோழி']]]],
root:[[['Tubers','අල වර්ග','கிழங்கு வகைகள்'],[['Cassava','මඤ්ඤොක්කා','மரவள்ளிக்கிழங்கு'],['Sweet potato','බතල','சர்க்கரைவள்ளிக்கிழங்கு'],['Elephant foot yam','කිරි අල','கருணைக்கிழங்கு']]],
 [['Ginger & Roots','ඉඟුරු සහ මුල්','இஞ்சி & வேர்'],[['Ginger','ඉඟුරු','இஞ்சி'],['Fresh turmeric','අමු කහ','பச்சை மஞ்சள்'],['Radish','රාබු','முள்ளங்கி']]]],
flower:[[['Flowers','මල්','பூக்கள்'],[['Anthurium','ඇන්තූරියම්','ஆந்தூரியம்'],['Orchid','ඕකිඩ්','ஆர்க்கிட்'],['Jasmine','සමන් පිච්ච','மல்லிகை'],['Rose','රෝස','ரோஜா'],['Lotus','නෙළුම්','தாமரை']]],
 [['Plants & Saplings','පැළ','செடிகள் & நாற்றுகள்'],[['Hibiscus plants','වද පැළ','செம்பருத்தி செடிகள்'],['Fruit saplings','පළතුරු පැළ','பழக்கன்றுகள்'],['Vegetable seedlings','එළවළු පැළ','காய்கறி நாற்றுகள்'],['Coconut seedlings','පොල් පැළ','தென்னங்கன்றுகள்']]]],
input:[[['Fertilizer','පොහොර','உரம்'],[['Urea','යූරියා','யூரியா'],['TSP','ටී.එස්.පී.','TSP'],['MOP','එම්.ඕ.පී.','MOP'],['Organic compost','කාබනික කොම්පෝස්ට්','இயற்கை உரம்']]],
 [['Seeds & Crop Protection','බීජ සහ බෝග ආරක්ෂණය','விதைகள் & பயிர் பாதுகாப்பு'],[['Vegetable seeds','එළවළු බීජ','காய்கறி விதைகள்'],['Fungicide','දිලීර නාශක','பூஞ்சைநாசினி'],['Insecticide','කෘමිනාශක','பூச்சிக்கொல்லி'],['Neem spray','කොහොඹ ඉසුම','வேப்ப தெளிப்பு']]]],
pack:[[['Bags & Sacks','බෑග් සහ කොට්ට','பைகள் & சாக்குகள்'],[['Jute sacks','ජූට් කොට්ට','சணல் சாக்குகள்'],['Polythene bags','පොලිතීන් බෑග්','பாலித்தீன் பைகள்'],['Vacuum bags','රික්ත ඇසුරුම්','வெற்றிடப் பைகள்']]],
 [['Crates & Trays','කූඩ සහ තැටි','கூடைகள் & தட்டுகள்'],[['Harvest crates','අස්වනු කූඩ','அறுவடைக் கூடைகள்'],['Egg trays','බිත්තර තැටි','முட்டை தட்டுகள்'],['Cartons','කාඩ්බෝඩ් පෙට්ටි','அட்டைப் பெட்டிகள்']]]]
};
const D3=(a,b,c)=>[a,b,c],MK_D=['Dambulla','දඹුල්ල','தம்புள்ளை'],MK_C=['Colombo','කොළඹ','கொழும்பு'];
const MKT={veg:MK_D,fruit:MK_D,root:MK_D,paddy:['Polonnaruwa','පොළොන්නරුව','பொலன்னறுவை'],grain:['Anuradhapura','අනුරාධපුරය','அனுராதபுரம்'],spice:['Matale','මාතලේ','மாத்தளை'],plant:['Kurunegala','කුරුණෑගල','குருணாகல்'],fish:['Peliyagoda','පෑලියගොඩ','பேலியகொடை'],live:['Gampaha','ගම්පහ','கம்பஹா'],flower:MK_C,input:MK_C,pack:MK_C};

const UNITS={kg:['kg','කි.ග්‍රෑ','கிலோ'],g:['g','ග්‍රෑ','கிராம்'],tonne:['tonne','ටොන්','டன்'],litre:['litre','ලීටර්','லிட்டர்'],unit:['unit','ඒකකය','எண்'],bag:['bag','බෑග්','பை'],pack:['pack','පැකට්','பொதி'],acre:['acre','අක්කර','ஏக்கர்'],day:['day','දිනය','நாள்'],hour:['hour','පැය','மணி'],week:['week','සතිය','வாரம்']};

const SELLERS=[
{id:'s1',name:'Highland Fresh Farm',district:'Nuwara Eliya',v:1,r:4.8,since:2021,ph:'+94 77 123 4501'},
{id:'s2',name:'Jaffna Growers Co-op',district:'Jaffna',v:1,r:4.7,since:2020,ph:'+94 77 123 4502'},
{id:'s3',name:'Mahaweli Rice Mill',district:'Polonnaruwa',v:1,r:4.9,since:2019,ph:'+94 77 123 4503'},
{id:'s4',name:'Southern Spice Gardens',district:'Matara',v:1,r:4.6,since:2022,ph:'+94 77 123 4504'},
{id:'s5',name:'Puttalam Fisheries Union',district:'Puttalam',v:1,r:4.5,since:2020,ph:'+94 77 123 4505'},
{id:'s6',name:'Rajarata Agro Supplies',district:'Anuradhapura',v:1,r:4.4,since:2018,ph:'+94 77 123 4506'},
{id:'s7',name:'Kurunegala Coconut Estate',district:'Kurunegala',v:0,r:4.3,since:2023,ph:'+94 77 123 4507'},
{id:'s8',name:'Matale Valley Farmers',district:'Matale',v:1,r:4.6,since:2021,ph:'+94 77 123 4508'},
{id:'s9',name:'Gampaha Fruit & Poultry',district:'Gampaha',v:0,r:4.2,since:2024,ph:'+94 77 123 4509'},
{id:'o1',name:'Rajarata Machinery Hire',district:'Polonnaruwa',v:1,r:4.7,since:2019,ph:'+94 71 234 5601'},
{id:'o2',name:'Eastern Harvest Services',district:'Ampara',v:1,r:4.6,since:2020,ph:'+94 71 234 5602'},
{id:'o3',name:'Vanni Pump House',district:'Vavuniya',v:1,r:4.5,since:2021,ph:'+94 71 234 5603'},
{id:'o4',name:'Hill Country Tools',district:'Kandy',v:1,r:4.4,since:2022,ph:'+94 71 234 5604'},
{id:'o5',name:'Skyfield Drone Services',district:'Kurunegala',v:0,r:4.8,since:2024,ph:'+94 71 234 5605'},
{id:'o6',name:'Jaffna Irrigation Supplies',district:'Jaffna',v:1,r:4.6,since:2018,ph:'+94 71 234 5606'},
{id:'me',name:'My Farm Store',district:'Vavuniya',v:0,r:0,since:2026,ph:'+94 77 000 0000'}
];

const PRODUCTS=[
[1,['Carrot','කැරට්','கேரட்'],'veg','🥕',280,'kg',1200,'Nuwara Eliya','s1',4.8],
[2,['Tomato','තක්කාලි','தக்காளி'],'veg','🍅',220,'kg',900,'Matale','s8',4.6],
[3,['Red onion','රතු ළූණු','சிவப்பு வெங்காயம்'],'veg','🧅',340,'kg',2000,'Jaffna','s2',4.7],
[4,['Beans','බෝංචි','போஞ்சி'],'veg','🫘',420,'kg',300,'Nuwara Eliya','s1',4.5],
[5,['Banana (Ambul)','ඇඹුල් කෙසෙල්','அம்புல் வாழைப்பழம்'],'fruit','🍌',180,'kg',800,'Kurunegala','s7',4.3],
[6,['Mango (Karutha Colomban)','කරුත කොලොම්බන් අඹ','கருத்த கொழும்பான் மாம்பழம்'],'fruit','🥭',450,'kg',500,'Jaffna','s2',4.9],
[7,['Pineapple','අන්නාසි','அன்னாசி'],'fruit','🍍',190,'kg',700,'Gampaha','s9',4.2],
[8,['Keeri Samba rice','කීරි සම්බා සහල්','கீரி சம்பா அரிசி'],'paddy','🍚',260,'kg',5000,'Polonnaruwa','s3',4.9],
[9,['Nadu paddy','නාඩු වී','நாடு நெல்'],'paddy','🌾',115,'kg',12000,'Polonnaruwa','s3',4.5],
[10,['Green gram','මුං ඇට','பாசிப்பயறு'],'grain','🫛',640,'kg',400,'Anuradhapura','s6',4.4],
[11,['Cinnamon (Alba)','කුරුඳු','இலவங்கப்பட்டை'],'spice','🌿',4200,'kg',150,'Matara','s4',4.7],
[12,['Black pepper','ගම්මිරිස්','மிளகு'],'spice','⚫',2100,'kg',220,'Matale','s8',4.6],
[13,['Coconut','පොල්','தேங்காய்'],'plant','🥥',95,'unit',3500,'Kurunegala','s7',4.3],
[14,['Fresh prawns','ඉස්සන්','இறால்'],'fish','🦐',2400,'kg',80,'Puttalam','s5',4.5],
[15,['Farm eggs','බිත්තර','முட்டை'],'live','🥚',48,'unit',6000,'Gampaha','s9',4.4],
[16,['Cassava','මඤ්ඤොක්කා','மரவள்ளிக்கிழங்கு'],'root','🍠',120,'kg',1500,'Vavuniya','s6',4.3],
[17,['Urea fertilizer 50 kg','යූරියා පොහොර 50 kg','யூரியா உரம் 50 கிலோ'],'input','🧪',9500,'bag',200,'Anuradhapura','s6',4.4],
[18,['Mancozeb fungicide 500 g','මැන්කොසෙබ් දිලීර නාශකය 500 g','மான்கோசெப் பூஞ்சை நாசினி 500 கி'],'input','🧴',1450,'pack',150,'Anuradhapura','s6',4.5],
[19,['Neem-based pest spray 1 L','කොහොඹ කෘමිනාශකය 1 L','வேம்பு பூச்சி தெளிப்பு 1 லி'],'input','🌿',780,'litre',90,'Anuradhapura','s6',4.6],
[20,['Organic compost 25 kg','කාබනික කොම්පෝස්ට් 25 kg','இயற்கை உரம் 25 கிலோ'],'input','🌱',1800,'bag',300,'Matale','s8',4.5],
[21,['Harvest crates (20 kg)','අස්වනු කූඩ (20 kg)','அறுவடைக் கூடைகள் (20 கிலோ)'],'pack','📦',650,'unit',400,'Kandy','o4',4.2],
[22,['Hibiscus plants','අරලිය පැළ','செம்பருத்தி செடிகள்'],'flower','🌺',350,'unit',120,'Kalutara','s9',4.1]
].map(a=>({id:a[0],name:a[1],cat:a[2],emoji:a[3],hue:CATS.find(c=>c.id===a[2]).hue,price:a[4],unit:a[5],stock:a[6],district:a[7],seller:a[8],rating:a[9],n:20+a[0]*7%60,live:true,town:''}));
PRODUCTS.push(
 {id:23,name:['Dried chillies','වියළි මිරිස්','காய்ந்த மிளகாய்'],cat:'spice',emoji:'🌶️',hue:8,price:1250,unit:'kg',stock:18,district:'Vavuniya',town:'Nedunkerny',seller:'me',rating:4.5,n:6,live:true},
 {id:24,name:['Pumpkin','වට්ටක්කා','பூசணிக்காய்'],cat:'veg',emoji:'🎃',hue:30,price:130,unit:'kg',stock:640,district:'Vavuniya',town:'Cheddikulam',seller:'me',rating:4.4,n:9,live:true}
);

/* extra seeded products: at least 5 per category */
[
[25,['Papaya','පැපොල්','பப்பாளி'],'fruit','🍈',160,'kg',600,'Gampaha','s9',4.3],
[26,['Watermelon','කොමඩු','தர்பூசணி'],'fruit','🍉',120,'kg',2000,'Matale','s8',4.4],
[27,['Suwandel rice','සුවඳැල් සහල්','சுவந்தல் அரிசி'],'paddy','🍚',380,'kg',1500,'Polonnaruwa','s3',4.8],
[28,['Red raw rice','රතු කැකුළු සහල්','சிவப்பு பச்சரிசி'],'paddy','🍚',240,'kg',4000,'Polonnaruwa','s3',4.6],
[29,['Samba paddy','සම්බා වී','சம்பா நெல்'],'paddy','🌾',130,'kg',8000,'Polonnaruwa','s3',4.4],
[30,['Cowpea','කව්පි','காராமணி'],'grain','🫘',520,'kg',500,'Anuradhapura','s6',4.3],
[31,['Black gram','උදු','உளுந்து'],'grain','🫘',780,'kg',350,'Jaffna','s2',4.6],
[32,['Finger millet (Kurakkan)','කුරක්කන්','கேழ்வரகு'],'grain','🌾',420,'kg',700,'Anuradhapura','s6',4.5],
[33,['Maize','බඩ ඉරිඟු','சோளம்'],'grain','🌽',110,'kg',6000,'Anuradhapura','s6',4.2],
[34,['Cardamom','එනසාල්','ஏலக்காய்'],'spice','🌿',9500,'kg',60,'Matale','s8',4.7],
[35,['Cloves','කරාබු නැටි','கிராம்பு'],'spice','🌿',6800,'kg',90,'Matale','s8',4.6],
[36,['King coconut','තැඹිලි','செவ்விளநீர்'],'plant','🥥',110,'unit',2500,'Kurunegala','s7',4.5],
[37,['Fresh tea leaf','තේ දළු','பச்சைத் தேயிலை'],'plant','🍃',140,'kg',5000,'Nuwara Eliya','s1',4.4],
[38,['Rubber sheet (RSS)','රබර් ෂීට්','இறப்பர் தகடு'],'plant','⚪',720,'kg',800,'Gampaha','s9',4.2],
[39,['Areca nut','පුවක්','பாக்கு'],'plant','🌰',900,'kg',400,'Kurunegala','s7',4.3],
[40,['Seer fish','තොරා','வஞ்சிரம்'],'fish','🐟',2300,'kg',120,'Puttalam','s5',4.6],
[41,['Yellowfin tuna','බලයා','சூரை மீன்'],'fish','🐟',1100,'kg',400,'Puttalam','s5',4.4],
[42,['Dried sprats','හුරුල්ලෝ කරවල','நெத்தலி கருவாடு'],'fish','🐟',1800,'kg',250,'Puttalam','s5',4.5],
[43,['Lagoon crab','කකුළුවන්','நண்டு'],'fish','🦀',2800,'kg',70,'Puttalam','s5',4.7],
[44,['Fresh cow milk','පැසුරු නැති ගව කිරි','பசும்பால்'],'live','🥛',130,'litre',800,'Gampaha','s9',4.4],
[45,['Buffalo curd (clay pot)','මී කිරි දීයර (මැටි භාජනය)','எருமைத் தயிர் (மண்பானை)'],'live','🥣',420,'unit',300,'Matale','s8',4.8],
[46,['Cow ghee','ගව ගිතෙල්','பசு நெய்'],'live','🧈',2400,'kg',80,'Matale','s8',4.6],
[47,['Village chicken','ගම් කුකුළා','நாட்டுக்கோழி'],'live','🐔',1500,'unit',200,'Gampaha','s9',4.3],
[48,['Sweet potato','බතල','சர்க்கரைவள்ளிக்கிழங்கு'],'root','🍠',150,'kg',1200,'Vavuniya','s6',4.3],
[49,['Ginger','ඉඟුරු','இஞ்சி'],'root','🫚',600,'kg',350,'Matale','s8',4.5],
[50,['Turmeric (fresh)','අමු කහ','மஞ்சள் (பச்சை)'],'root','🟡',400,'kg',500,'Kurunegala','s7',4.4],
[51,['Elephant foot yam','කිරි අල','கருணைக்கிழங்கு'],'root','🍠',260,'kg',600,'Anuradhapura','s6',4.2],
[52,['Anthurium plants','ඇන්තූරියම් පැළ','ஆந்தூரியம் செடிகள்'],'flower','🌺',450,'unit',150,'Gampaha','s9',4.3],
[53,['Orchid plants','ඕකිඩ් පැළ','ஆர்க்கிட் செடிகள்'],'flower','🌸',650,'unit',100,'Nuwara Eliya','s1',4.6],
[54,['Jasmine flowers','සමන් පිච්ච මල්','மல்லிகைப் பூக்கள்'],'flower','🌼',900,'kg',60,'Matale','s8',4.4],
[55,['Rose plants','රෝස පැළ','ரோஜா செடிகள்'],'flower','🌹',280,'unit',300,'Nuwara Eliya','s1',4.5],
[56,['Jute sacks (50 kg)','ජූට් කොට්ට (50 kg)','சணல் சாக்குகள் (50 கிலோ)'],'pack','🛍️',220,'unit',2000,'Kandy','o4',4.3],
[57,['Mulch film roll','ආවරණ පොලිතීන් රෝල්','தழைக்கூள பிளாஸ்டிக் சுருள்'],'pack','🧻',12500,'unit',60,'Anuradhapura','s6',4.4],
[58,['Vacuum seal bags (100)','රික්ත ඇසුරුම් බෑග් (100)','வெற்றிடப் பைகள் (100)'],'pack','🛍️',1400,'pack',150,'Gampaha','s9',4.2],
[59,['Egg trays (30-cell)','බිත්තර තැටි (30)','முட்டை தட்டுகள் (30)'],'pack','🥚',38,'unit',3000,'Gampaha','s9',4.3],
[60,['Hybrid tomato seeds','දෙමුහුම් තක්කාලි බීජ','கலப்பின தக்காளி விதை'],'input','🌱',950,'pack',400,'Anuradhapura','s6',4.5]
].forEach(a=>PRODUCTS.push({id:a[0],name:a[1],cat:a[2],emoji:a[3],hue:CATS.find(c=>c.id===a[2]).hue,price:a[4],unit:a[5],stock:a[6],district:a[7],seller:a[8],rating:a[9],n:20+a[0]*7%60,live:true,town:''}));

const EQUIP=[
{id:'e1',name:['Kubota L4508 tractor','කුබෝටා L4508 ට්‍රැක්ටරය','குபோடா L4508 டிராக்டர்'],cat:'tractor',brand:'Kubota',model:'L4508',year:2019,cond:'used',sale:3850000,rent:{acre:6500,day:12000},district:'Polonnaruwa',town:'Hingurakgoda',owner:'o1',operator:true,deposit:50000,specs:[['spPower','45 HP'],['spDrive','4WD'],['spHours','2,400 h'],['spFuel','Diesel']],bk:[[3,5],[12,14]]},
{id:'e2',name:['Kubota DC-70 combine harvester','කුබෝටා DC-70 කොම්බයින් අස්වනු නෙලනය','குபோடா DC-70 அறுவடை இயந்திரம்'],cat:'harvest',brand:'Kubota',model:'DC-70',year:2018,cond:'used',sale:8500000,rent:{acre:9500},district:'Ampara',town:'Akkaraipattu',owner:'o2',operator:true,deposit:100000,specs:[['spPower','70 HP'],['spCut','2.1 m'],['spHours','3,100 h'],['spFuel','Diesel']],bk:[[1,3],[8,10],[20,24]]},
{id:'e3',name:['3 HP diesel water pump','3 HP ඩීසල් ජල පොම්පය','3 HP டீசல் நீர் பம்ப்'],cat:'irrig',brand:'Yanmar',model:'TF-85',year:2023,cond:'new',sale:68000,rent:{day:2500},district:'Vavuniya',town:'Vavuniya',owner:'o3',operator:false,deposit:10000,specs:[['spPower','3 HP'],['spFlow','1,200 L/min'],['spFuel','Diesel']],bk:[[2,2]]},
{id:'e4',name:['Knapsack sprayer 16 L','පිටේ බඳින ඉසින 16 L','முதுகு தெளிப்பான் 16 லி'],cat:'spray',brand:'Solo',model:'425',year:2024,cond:'new',sale:14500,rent:null,district:'Kandy',town:'Peradeniya',owner:'o4',operator:false,deposit:0,specs:[['spVol','16 L'],['spType','Manual lever']],bk:[]},
{id:'e5',name:['Yanmar power tiller','යන්මාර් බල ටිලරය','யன்மார் பவர் டில்லர்'],cat:'tractor',brand:'Yanmar',model:'YT-5',year:2021,cond:'refurb',sale:520000,rent:{acre:2800,day:4500},district:'Anuradhapura',town:'Kekirawa',owner:'o1',operator:true,deposit:25000,specs:[['spPower','12 HP'],['spWidth','1.0 m'],['spFuel','Diesel']],bk:[[6,8]]},
{id:'e6',name:['20 L spraying drone','20 L ඉසින ඩ්‍රෝනය','20 லி தெளிப்பு ட்ரோன்'],cat:'spray',brand:'DJI',model:'Agras T20',year:2023,cond:'new',sale:null,rent:{day:22000,acre:3500},district:'Kurunegala',town:'Kuliyapitiya',owner:'o5',operator:true,deposit:40000,specs:[['spVol','20 L'],['spCover','10 acre/hour'],['spOp','Licensed pilot included']],bk:[[4,5],[15,16]]},
{id:'e7',name:['Drip irrigation kit (1 acre)','බින්දු වාරි කට්ටලය (අක්කර 1)','சொட்டு நீர்ப்பாசன தொகுப்பு (1 ஏக்கர்)'],cat:'irrig',brand:'Netafim',model:'Acre-Kit',year:2024,cond:'new',sale:185000,rent:null,district:'Jaffna',town:'Chunnakam',owner:'o6',operator:false,deposit:0,specs:[['spArea','1 acre'],['spLine','16 mm'],['spSpacing','30 cm']],bk:[]},
{id:'e8',name:['Paddy dryer 500 kg/batch','වී වියළනය 500 kg/කණ්ඩායම','நெல் உலர்த்தி 500 கிலோ/தொகுதி'],cat:'proc',brand:'Local build',model:'PD-500',year:2020,cond:'used',sale:1250000,rent:{day:6000},district:'Anuradhapura',town:'Mihintale',owner:'o1',operator:false,deposit:30000,specs:[['spCap','500 kg / batch'],['spFuel','Husk burner']],bk:[[9,11]]},
{id:'e9',name:['Hand tractor (2-wheel)','දෙරෝද අත් ට්‍රැක්ටරය','இரு சக்கர கை டிராக்டர்'],cat:'tractor',brand:'Kubota',model:'RT140',year:2020,cond:'used',sale:380000,rent:{acre:2200,day:3500},district:'Vavuniya',town:'Nedunkerny',owner:'me',operator:false,deposit:15000,specs:[['spPower','14 HP'],['spFuel','Diesel']],bk:[]}
].map(e=>({...e,hue:ECATS.find(c=>c.id===e.cat).hue,emoji:ECATS.find(c=>c.id===e.cat).e,avail:true}));

/* extra seeded equipment: at least 5 per category */
const Q=(id,n,cat,brand,model,year,cond,sale,rent,district,town,owner,operator,deposit,specs)=>({id:'e'+id,name:n,cat,brand,model,year,cond,sale,rent,district,town,owner,operator,deposit,specs,bk:[]});
[
Q(10,['Mahindra 475 DI tractor','මහින්ද්‍රා 475 DI ට්‍රැක්ටරය','மஹிந்திரா 475 DI டிராக்டர்'],'tractor','Mahindra','475 DI',2020,'used',3200000,{acre:6000,day:11000},'Polonnaruwa','Medirigiriya','o1',true,50000,[['spPower','42 HP'],['spDrive','2WD'],['spHours','3,000 h'],['spFuel','Diesel']]),
Q(11,['Rotavator 6 ft','රොටාවේටරය 6 ft','ரோட்டவேட்டர் 6 அடி'],'tractor','Shaktiman','SRT-180',2022,'used',280000,{acre:1800,day:3000},'Vavuniya','Vavuniya','o3',false,15000,[['spWidth','1.8 m'],['spPower','Needs 40 HP+']]),
Q(12,['Yanmar paddy combine','යන්මාර් වී කොම්බයින','யன்மார் நெல் அறுவடை இயந்திரம்'],'harvest','Yanmar','AW70',2021,'used',6800000,{acre:8500},'Ampara','Kalmunai','o2',true,100000,[['spPower','55 HP'],['spCut','1.8 m'],['spFuel','Diesel']]),
Q(13,['Rice reaper binder','වී කපා බඳින යන්ත්‍රය','நெல் அறுவடை கட்டும் இயந்திரம்'],'harvest','Kubota','RB-4',2023,'new',420000,{acre:3000,day:5000},'Polonnaruwa','Hingurakgoda','o1',true,20000,[['spCut','1.2 m'],['spFuel','Petrol']]),
Q(14,['Maize sheller','බඩ ඉරිඟු ඇට ගලවන යන්ත්‍රය','சோளம் உரிக்கும் இயந்திரம்'],'harvest','Local build','MS-1',2022,'new',185000,{day:2500},'Anuradhapura','Kekirawa','o1',false,10000,[['spCap','1 t / hour'],['spPower','7 HP']]),
Q(15,['Paddy thresher','වී කමත','நெல் அடிக்கும் இயந்திரம்'],'harvest','Local build','TH-800',2021,'new',340000,{day:4000},'Ampara','Akkaraipattu','o2',false,15000,[['spCap','800 kg / hour'],['spPower','10 HP']]),
Q(16,['Sprinkler set (20 nozzles)','ඉසින වාරි කට්ටලය (නොසල් 20)','தெளிப்பு நீர்ப்பாசன தொகுப்பு (20 முனை)'],'irrig','Rain Bird','SP-20',2023,'new',95000,{day:1800},'Jaffna','Chunnakam','o6',false,10000,[['spArea','0.5 acre'],['spLine','25 mm']]),
Q(17,['Submersible pump 2 HP','ජලයේ ගිලෙන පොම්පය 2 HP','மூழ்கும் பம்ப் 2 HP'],'irrig','Lubi','LS-2',2023,'new',72000,{day:2000},'Vavuniya','Vavuniya','o3',false,8000,[['spPower','2 HP'],['spFlow','300 L/min']]),
Q(18,['Solar water pump 1 HP','සූර්ය ජල පොම්පය 1 HP','சூரிய நீர் பம்ப் 1 HP'],'irrig','Shakti','SP-1',2024,'new',245000,null,'Jaffna','Chunnakam','o6',false,0,[['spPower','1 HP'],['spFlow','150 L/min'],['spFuel','Solar']]),
Q(19,['Power sprayer 25 L','බල ඉසිනය 25 L','பவர் தெளிப்பான் 25 லி'],'spray','Honda','WJR-25',2023,'new',38000,{day:1200},'Kandy','Peradeniya','o4',false,5000,[['spVol','25 L'],['spType','Petrol engine']]),
Q(20,['Battery backpack sprayer 18 L','බැටරි පිටේ ඉසිනය 18 L','பேட்டரி முதுகு தெளிப்பான் 18 லி'],'spray','Solo','BS-18',2024,'new',21000,null,'Kandy','Peradeniya','o4',false,0,[['spVol','18 L'],['spType','Battery']]),
Q(21,['Tractor boom sprayer 400 L','ට්‍රැක්ටර් බූම් ඉසිනය 400 L','டிராக்டர் பூம் தெளிப்பான் 400 லி'],'spray','Local build','BM-400',2019,'used',310000,{day:5500,acre:1500},'Polonnaruwa','Hingurakgoda','o1',true,20000,[['spVol','400 L'],['spWidth','10 m']]),
Q(22,['Mammoty (spade hoe)','උදැල්ල','மண்வெட்டி'],'tools','Local','Heavy',2024,'new',2800,null,'Kandy','Peradeniya','o4',false,0,[['spType','Forged steel']]),
Q(23,['Pruning shears','කප්පාදු කතුර','கிளை வெட்டும் கத்தரி'],'tools','Felco','F-2',2024,'new',1800,null,'Kandy','Peradeniya','o4',false,0,[['spType','Bypass'],['spCut','20 mm']]),
Q(24,['Sickle (reaping)','ගොයම් කපන කැත්ත','அரிவாள்'],'tools','Local','Serrated',2024,'new',950,null,'Kandy','Peradeniya','o4',false,0,[['spType','Serrated blade']]),
Q(25,['Wheelbarrow','රෝද කරත්තය','தள்ளுவண்டி'],'tools','Tuff','WB-90',2023,'new',14500,{day:400},'Kandy','Peradeniya','o4',false,2000,[['spCap','90 L']]),
Q(26,['Digging fork','පොළව හාරන ගැරූව','தோண்டும் முள் கரண்டி'],'tools','Local','4-tine',2024,'new',2400,null,'Kandy','Peradeniya','o4',false,0,[['spType','4 tines']]),
Q(27,['Tractor rear tyre','ට්‍රැක්ටර් පසුපස ටයරය','டிராக்டர் பின் டயர்'],'parts','CEAT','14.9-28',2024,'new',78000,null,'Kandy','Peradeniya','o4',false,0,[['spType','14.9-28, 8 ply']]),
Q(28,['Hydraulic filter set','හයිඩ්‍රොලික් පෙරහන් කට්ටලය','ஹைட்ராலிக் வடிகட்டி தொகுப்பு'],'parts','Kubota','HF-L45',2024,'new',6500,null,'Polonnaruwa','Hingurakgoda','o1',false,0,[['spType','Fits Kubota L-series']]),
Q(29,['Pump seal and impeller kit','පොම්ප සීල් සහ ඉම්පෙලර් කට්ටලය','பம்ப் சீல் & இம்பெல்லர் தொகுப்பு'],'parts','Yanmar','TF-KIT',2024,'new',9800,null,'Vavuniya','Vavuniya','o3',false,0,[['spType','Fits TF-85 pumps']]),
Q(30,['Tiller blade set (24)','ටිලර් තල කට්ටලය (24)','டில்லர் கத்தி தொகுப்பு (24)'],'parts','Local','TB-24',2024,'new',18500,null,'Anuradhapura','Kekirawa','o1',false,0,[['spType','Hardened steel']]),
Q(31,['Tractor battery 12 V','ට්‍රැක්ටර් බැටරිය 12 V','டிராக்டர் பேட்டரி 12 V'],'parts','Exide','XP-120',2024,'new',24500,null,'Kandy','Peradeniya','o4',false,0,[['spCap','120 Ah']]),
Q(32,['Mini rice mill 1 t/hour','කුඩා සහල් මෝලය 1 t/පැය','சிறிய அரிசி ஆலை 1 டன்/மணி'],'proc','Local build','RM-1',2020,'used',950000,{day:7000},'Anuradhapura','Mihintale','o1',false,40000,[['spCap','1 t / hour'],['spPower','15 HP']]),
Q(33,['Coconut oil press','පොල්තෙල් යන්ත්‍රය','தேங்காய் எண்ணெய் செக்கு'],'proc','Local build','CO-50',2023,'new',420000,{day:4500},'Kurunegala','Kuliyapitiya','o5',false,20000,[['spCap','50 kg / hour'],['spPower','5 HP']]),
Q(34,['Spice grinder 10 kg/hour','කුළුබඩු ඇඹරුම් යන්ත්‍රය 10 kg/පැය','மசாலா அரைப்பான் 10 கிலோ/மணி'],'proc','Local build','SG-10',2023,'new',165000,{day:2500},'Kurunegala','Kuliyapitiya','o5',false,10000,[['spCap','10 kg / hour'],['spPower','3 HP']]),
Q(35,['Fruit dehydrator 50 kg','පළතුරු වියළනය 50 kg','பழ உலர்த்தி 50 கிலோ'],'proc','Local build','FD-50',2022,'new',380000,{day:3500},'Jaffna','Chunnakam','o6',false,20000,[['spCap','50 kg / batch'],['spFuel','Electric']]),
Q(36,['Mini lorry 1.5 t','කුඩා ලොරි රථය 1.5 t','மினி லாரி 1.5 டன்'],'vehicle','Tata','Ace',2019,'used',3600000,{day:14000},'Polonnaruwa','Hingurakgoda','o1',true,60000,[['spCap','1.5 t'],['spFuel','Diesel']]),
Q(37,['Tractor trailer 3 t','ට්‍රැක්ටර් ට්‍රේලරය 3 t','டிராக்டர் டிரெய்லர் 3 டன்'],'vehicle','Local build','TT-3',2020,'used',650000,{day:3500},'Polonnaruwa','Medirigiriya','o1',false,25000,[['spCap','3 t'],['spType','Tipping']]),
Q(38,['Farm 4x4 pickup','ගොවි 4x4 පිකප් රථය','பண்ணை 4x4 பிக்அப்'],'vehicle','Toyota','Hilux',2017,'used',5200000,{day:16000},'Vavuniya','Vavuniya','o3',true,80000,[['spDrive','4WD'],['spCap','1 t'],['spFuel','Diesel']]),
Q(39,['Farm motorbike 150 cc','ගොවි යතුරුපැදිය 150 cc','பண்ணை மோட்டார் சைக்கிள் 150 cc'],'vehicle','Honda','CB150',2020,'used',380000,{day:2000},'Kandy','Peradeniya','o4',false,10000,[['spPower','150 cc'],['spFuel','Petrol']]),
Q(40,['Three-wheeler cargo','ත්‍රීවීල් බඩු රථය','மூன்று சக்கர சரக்கு வாகனம்'],'vehicle','Bajaj','Maxima C',2021,'used',950000,{day:4500},'Kurunegala','Kuliyapitiya','o5',true,30000,[['spCap','500 kg'],['spFuel','Diesel']]),
Q(41,['Egg incubator 500 eggs','බිත්තර 500 ඉන්කියුබේටරය','முட்டை அடைகாப்பான் 500'],'other','Local build','INC-500',2023,'new',85000,{day:1500},'Vavuniya','Vavuniya','o3',false,5000,[['spCap','500 eggs'],['spFuel','Electric']]),
Q(42,['Generator 5 kVA','ජනන යන්ත්‍රය 5 kVA','ஜெனரேட்டர் 5 kVA'],'other','Honda','EG-5000',2020,'used',240000,{day:3500},'Vavuniya','Vavuniya','o3',false,15000,[['spPower','5 kVA'],['spFuel','Petrol']]),
Q(43,['Greenhouse tunnel kit 100 m²','හරිතාගාර කට්ටලය 100 m²','பசுமைக்குடில் தொகுப்பு 100 m²'],'other','Local build','GH-100',2024,'new',320000,null,'Jaffna','Chunnakam','o6',false,0,[['spArea','100 m²']]),
Q(44,['Weighing scale 300 kg','කිරුම් තරාදිය 300 kg','எடை தராசு 300 கிலோ'],'other','Avery','PS-300',2023,'new',62000,{day:600},'Kandy','Peradeniya','o4',false,3000,[['spCap','300 kg']]),
Q(45,['Solar fence energizer','සූර්ය විදුලි වැට ශක්තිකාරකය','சூரிய மின்வேலி கருவி'],'other','Gallagher','S40',2024,'new',98000,null,'Kurunegala','Kuliyapitiya','o5',false,0,[['spPower','4 km fence'],['spFuel','Solar']])
].forEach(e=>EQUIP.push({...e,hue:ECATS.find(c=>c.id===e.cat).hue,emoji:ECATS.find(c=>c.id===e.cat).e,avail:true}));

const REVIEWS=[['Fresh and well packed. Arrived on time.','නැවුම් සහ හොඳින් ඇසුරුම් කර ඇත. වේලාවට ලැබුණා.','புதியது, நன்றாக பொதி செய்யப்பட்டது. சரியான நேரத்தில் வந்தது.'],['Good quality and fair price. Will order again.','හොඳ ගුණාත්මකභාවය සහ සාධාරණ මිල. නැවත ඇණවුම් කරමි.','நல்ல தரம், நியாயமான விலை. மீண்டும் வாங்குவேன்.'],['Seller replied quickly and answered all my questions.','විකුණුම්කරු ඉක්මනින් පිළිතුරු දුන්නා.','விற்பனையாளர் உடனே பதிலளித்தார்.']];
const REVNAMES=['Nimali P.','Suresh K.','Hotel Lagoon View'];

const POOLS=[
{id:'pl1',crop:['Red onion','රතු ළූණු','சிவப்பு வெங்காயம்'],e:'🧅',target:5000,have:3200,price:330,district:'Jaffna',days:6,ppl:14},
{id:'pl2',crop:['Keeri Samba paddy','කීරි සම්බා වී','கீரி சம்பா நெல்'],e:'🌾',target:20000,have:14500,price:125,district:'Polonnaruwa',days:9,ppl:31},
{id:'pl3',crop:['Green gram','මුං ඇට','பாசிப்பயறு'],e:'🫛',target:2000,have:650,price:620,district:'Anuradhapura',days:12,ppl:8}
];
const HARVESTS=[
{id:'h1',crop:['Tomato','තක්කාලි','தக்காளி'],e:'🍅',qty:800,price:230,district:'Matale',in:9,by:'s8',res:0},
{id:'h2',crop:['Pineapple','අන්නාසි','அன்னாசி'],e:'🍍',qty:1200,price:185,district:'Gampaha',in:14,by:'s9',res:0},
{id:'h3',crop:['Mango (Karutha Colomban)','කරුත කොලොම්බන් අඹ','கருத்த கொழும்பான் மாம்பழம்'],e:'🥭',qty:600,price:430,district:'Jaffna',in:20,by:'s2',res:0},
{id:'h4',crop:['Beans','බෝංචි','போஞ்சி'],e:'🫘',qty:350,price:400,district:'Nuwara Eliya',in:5,by:'s1',res:0}
];
const GTRIPS=[
{id:'gt1',from:'Nuwara Eliya',to:'Colombo',veh:'lorry',cap:3000,used:1800,in:2,perKg:16},
{id:'gt2',from:'Jaffna',to:'Colombo',veh:'lorry',cap:5000,used:3100,in:3,perKg:24},
{id:'gt3',from:'Anuradhapura',to:'Kandy',veh:'mini',cap:1200,used:400,in:1,perKg:14}
];
const SERVICES=[
{id:'sv1',type:'repair',name:'Anura Tractor Repairs',district:'Kurunegala',rate:'LKR 3,500 / visit',r:4.7},
{id:'sv2',type:'spray',name:'GreenShield Spraying Crew',district:'Polonnaruwa',rate:'LKR 1,800 / acre',r:4.6},
{id:'sv3',type:'plough',name:'Vanni Ploughing Services',district:'Vavuniya',rate:'LKR 6,000 / acre',r:4.5},
{id:'sv4',type:'labour',name:'Harvest Hands Collective',district:'Matale',rate:'LKR 2,800 / day',r:4.4},
{id:'sv5',type:'repair',name:'Pump & Motor Care',district:'Jaffna',rate:'LKR 2,500 / visit',r:4.8}
];
const OFFERS=[
{t:['Mango season: 10% off','අඹ කාලය: 10% වට්ටමක්','மாம்பழ பருவம்: 10% தள்ளுபடி'],s:['Fresh Jaffna mangoes','යාපනයේ නැවුම් අඹ','யாழ்ப்பாண புதிய மாம்பழங்கள்'],cat:'fruit',c:'#e8730c,#b8380a'},
{t:['Fertilizer bundle','පොහොර කට්ටලය','உர தொகுப்பு'],s:['Urea + compost for the Maha season','මහ කන්නයට යූරියා + කොම්පෝස්ට්','பெரும்போகத்துக்கு யூரியா + உரம்'],cat:'input',c:'#2a8f6a,#125a47'},
{t:['Spice harvest week','කුළුබඩු අස්වනු සතිය','மசாலா அறுவடை வாரம்'],s:['Cinnamon, pepper, cloves','කුරුඳු, ගම්මිරිස්, කරාබුනැටි','இலவங்கப்பட்டை, மிளகு, கிராம்பு'],cat:'spice',c:'#a5481c,#5e1f0b'}
];
const GUIDES=[
['🌱',['Healthy seedlings','නිරෝගී පැළ','ஆரோக்கியமான நாற்றுகள்'],['Start seeds in clean trays and keep the soil damp, not soaked. Harden seedlings for a week before planting out.','බීජ පිරිසිදු තැටිවල පටන් ගෙන පස තෙත්ව තබන්න. රෝපණයට සතියකට පෙර පැළ දැඩි කරන්න.','விதைகளை சுத்தமான தட்டுகளில் தொடங்கி மண்ணை ஈரமாக வைக்கவும். நடுவதற்கு ஒரு வாரம் முன் நாற்றுகளை பழக்குங்கள்.']],
['💧',['Water wisely','ජලය ඉතිරියෙන් භාවිතා කරන්න','நீரை சிக்கனமாக பயன்படுத்துங்கள்'],['Irrigate early morning. Drip lines cut water use by up to half compared with flood irrigation.','උදෑසන වතුර දමන්න. බින්දු වාරි මගින් ජල භාවිතය අඩකින් පමණ අඩු කළ හැක.','அதிகாலையில் நீர் பாய்ச்சுங்கள். சொட்டு நீர் அமைப்பு நீர் பயன்பாட்டை பாதியாக குறைக்கும்.']],
['🐛',['Pest scouting','පළිබෝධ නිරීක්ෂණය','பூச்சி கண்காணிப்பு'],['Check the underside of leaves twice a week. Act early with neem-based sprays before using stronger products.','සතියකට දෙවරක් කොළවල යටි පැත්ත පරීක්ෂා කරන්න. ප්‍රබල ද්‍රව්‍ය වලට පෙර කොහොඹ ඉසීම භාවිතා කරන්න.','வாரத்துக்கு இருமுறை இலைகளின் அடிப்பகுதியை பாருங்கள். வலிமையான மருந்துகளுக்கு முன் வேப்ப தெளிப்பை பயன்படுத்துங்கள்.']],
['📦',['After harvest','අස්වනු නෙලීමෙන් පසු','அறுவடைக்குப் பின்'],['Harvest in cool hours, grade produce, and pack in ventilated crates to cut losses in transport.','සිසිල් වේලාවල අස්වැන්න නෙලා, ශ්‍රේණිගත කර, වාතාශ්‍රය ඇති කූඩවල ඇසුරුම් කරන්න.','குளிர்ந்த நேரத்தில் அறுவடை செய்து, தரம் பிரித்து, காற்றோட்டமான கூடைகளில் அடுக்குங்கள்.']]
];
const FAQ=[
[['How do I pay?','ගෙවන්නේ කෙසේද?','எப்படி பணம் செலுத்துவது?'],['Choose cash on delivery or online payment at checkout. Online payments are confirmed by the payment provider, not by the page redirect.','ගෙවීමේදී ගෙවීම් ක්‍රමය තෝරන්න. මුදල් ගෙවීම ගෙවීම් සපයන්නා විසින් තහවුරු කරයි.','செக்அவுட்டில் பணம் செலுத்தும் முறையை தேர்ந்தெடுக்கவும். ஆன்லைன் கட்டணம் வழங்குநரால் உறுதிசெய்யப்படும்.']],
[['Can I cancel an order?','ඇණවුමක් අවලංගු කළ හැකිද?','ஆர்டரை ரத்து செய்யலாமா?'],['Yes, until the seller starts processing it. After that, open a dispute from the order page.','විකුණුම්කරු සැකසීම ආරම්භ කරන තෙක් අවලංගු කළ හැක. ඉන්පසු ඇණවුම් පිටුවෙන් මතභේදයක් විවෘත කරන්න.','விற்பனையாளர் செயலாக்கத் தொடங்கும் வரை ரத்து செய்யலாம். பிறகு ஆர்டர் பக்கத்தில் புகார் திறக்கவும்.']],
[['How does machinery rental work?','යන්ත්‍ර කුලී ක්‍රියා කරන්නේ කෙසේද?','இயந்திர வாடகை எப்படி?'],['Pick dates, send a request, and the owner approves. Pay the deposit to confirm. Inspect the machine at handover.','දින තෝරා ඉල්ලීමක් යවන්න. හිමිකරු අනුමත කරයි. තහවුරු කිරීමට තැන්පතුව ගෙවන්න.','தேதிகளை தேர்ந்து கோரிக்கை அனுப்புங்கள். உரிமையாளர் ஒப்புதல் தருவார். வைப்புத்தொகையை செலுத்தி உறுதிசெய்யுங்கள்.']],
[['How are sellers verified?','විකුණුම්කරුවන් තහවුරු කරන්නේ කෙසේද?','விற்பனையாளர்கள் எப்படி சரிபார்க்கப்படுகிறார்கள்?'],['Sellers upload ID and business documents that our team reviews. Verified sellers show a shield badge.','විකුණුම්කරුවන් හැඳුනුම්පත සහ ව්‍යාපාර ලේඛන උඩුගත කරයි. තහවුරු කළ අයට පලිහ ලකුණක් ඇත.','விற்பனையாளர்கள் அடையாள ஆவணங்களை பதிவேற்றுகிறார்கள். சரிபார்க்கப்பட்டவர்களுக்கு கேடய குறி இருக்கும்.']]
];
const DISEASES={
tomato:{e:'🍅',n:['Tomato','තක්කාලි','தக்காளி'],d:['Early blight','මුල් අංගමාරය','ஆரம்பகால கருகல் நோய்'],alt:['Septoria leaf spot','සෙප්ටෝරියා කොළ ලප','செப்டோரியா இலைப்புள்ளி'],adv:['Remove and bury infected lower leaves. Water at the base, not over the leaves. Apply a registered fungicide exactly as the label directs and rotate crops next season.','ආසාදිත පහළ කොළ ඉවත් කර වළලන්න. කොළ මත නොව මුලට වතුර දමන්න. ලේබලයේ උපදෙස් පරිදි ලියාපදිංචි දිලීර නාශකයක් භාවිතා කරන්න.','பாதிக்கப்பட்ட கீழ் இலைகளை அகற்றி புதையுங்கள். இலை மீது அல்லாமல் வேரில் நீர் ஊற்றுங்கள். லேபிள் வழிமுறைப்படி பதிவு பெற்ற பூஞ்சை நாசினியை பயன்படுத்துங்கள்.'],items:[18,19]},
chilli:{e:'🌶️',n:['Chilli','මිරිස්','மிளகாய்'],d:['Leaf curl','කොළ කැරලි වීම','இலை சுருட்டை நோய்'],alt:['Nutrient deficiency','පෝෂක ඌනතාව','ஊட்டச்சத்து குறைபாடு'],adv:['Leaf curl is spread by whiteflies and thrips. Remove badly affected plants, control the insects with neem spray and add compost to strengthen new growth.','කොළ කැරලි වීම සුදු මැස්සන් මගින් පැතිරේ. දරුණු ලෙස ආසාදිත පැළ ඉවත් කර කොහොඹ ඉසින්න, කොම්පෝස්ට් එක් කරන්න.','இலை சுருட்டை வெள்ளை ஈக்களால் பரவும். கடுமையாக பாதித்த செடிகளை அகற்றி, வேப்ப தெளிப்பு பயன்படுத்தி, உரம் சேர்க்கவும்.'],items:[19,20]},
paddy:{e:'🌾',n:['Paddy','වී','நெல்'],d:['Rice blast','වී බ්ලාස්ට් රෝගය','நெல் குலை நோய்'],alt:['Brown spot','දුඹුරු ලප','பழுப்பு புள்ளி நோய்'],adv:['Avoid heavy nitrogen at tillering. Keep a thin water layer, clear weeds around bunds and apply a registered fungicide at the first sign, following the label.','පැළවීමේදී අධික නයිට්‍රජන් වළකින්න. තුනී ජල තට්ටුවක් තබා වැටි වල වල් පැළෑටි ඉවත් කරන්න. මුල් ලකුණේදී ලියාපදිංචි දිලීර නාශකයක් භාවිතා කරන්න.','தூர் பிடிக்கும் போது அதிக நைட்ரஜன் தவிர்க்கவும். மெல்லிய நீர்மட்டம் வைத்து வரப்பு களைகளை அகற்றி, முதல் அறிகுறியில் பதிவு பெற்ற நாசினியை பயன்படுத்துங்கள்.'],items:[18,17]},
banana:{e:'🍌',n:['Banana','කෙසෙල්','வாழை'],d:['Sigatoka leaf spot','සිගටෝකා කොළ ලප','சிகடோகா இலைப்புள்ளி'],alt:['Cordana leaf spot','කෝඩානා කොළ ලප','கோர்டானா இலைப்புள்ளி'],adv:['Cut off and burn heavily spotted leaves, improve drainage and spacing, and apply a registered fungicide on a schedule that follows the label.','දැඩි ලප සහිත කොළ කපා පුළුස්සන්න. ජලවහනය සහ පරතරය වැඩි දියුණු කර ලේබලය අනුව දිලීර නාශකයක් යොදන්න.','அதிகமாக புள்ளி உள்ள இலைகளை வெட்டி எரியுங்கள். வடிகால், இடைவெளியை மேம்படுத்தி லேபிள்படி நாசினி பயன்படுத்துங்கள்.'],items:[18,20]},
bean:{e:'🫘',n:['Beans','බෝංචි','போஞ்சி'],d:['Bean rust','බෝංචි මලකඩ රෝගය','போஞ்சி துரு நோய்'],alt:['Angular leaf spot','කෝණික කොළ ලප','கோண இலைப்புள்ளி'],adv:['Space plants for airflow, avoid working in wet fields, remove infected leaves and apply a registered fungicide if spread continues.','වාතාශ්‍රය සඳහා පරතරය තබන්න. තෙත් කුඹුරේ වැඩ නොකරන්න. ආසාදිත කොළ ඉවත් කර අවශ්‍ය නම් දිලීර නාශකයක් යොදන්න.','காற்றோட்டத்துக்கு இடைவெளி விடுங்கள். ஈரமான வயலில் வேலை செய்யாதீர்கள். பாதித்த இலைகளை அகற்றி தேவைப்பட்டால் நாசினி பயன்படுத்துங்கள்.'],items:[18,19]}
};
const CHATS=[
{id:'c1',sid:'s1',unread:1,msgs:[{me:0,tx:['Hello! The carrots are harvested this morning.','ආයුබෝවන්! කැරට් අද උදේ නෙලා ඇත.','வணக்கம்! கேரட் இன்று காலை அறுவடை செய்யப்பட்டது.'],ts:-95}]},
{id:'c2',sid:'o1',unread:0,msgs:[{me:1,tx:['Is the Kubota available next week?','කුබෝටා ඊළඟ සතියේ තිබේද?','குபோடா அடுத்த வாரம் கிடைக்குமா?'],ts:-1500},{me:0,tx:['Yes, from Wednesday. Send a booking request.','ඔව්, බදාදා සිට. වෙන්කිරීමේ ඉල්ලීමක් යවන්න.','ஆம், புதன் முதல். முன்பதிவு கோரிக்கை அனுப்புங்கள்.'],ts:-1440}]}
];
const REPLIES=[['Thank you! I can arrange that. How many kilograms do you need?','ස්තූතියි! කිලෝ කීයක් අවශ්‍යද?','நன்றி! எத்தனை கிலோ தேவை?'],['Sure, the price is as listed. Delivery is possible to your district.','මිල ලැයිස්තුගත කර ඇති පරිදි. ඔබේ දිස්ත්‍රික්කයට බෙදාහැරීම කළ හැක.','விலை பட்டியலில் உள்ளபடி. உங்கள் மாவட்டத்துக்கு டெலிவரி சாத்தியம்.'],['Noted. I will confirm shortly.','සටහන් කළා. ඉක්මනින් තහවුරු කරමි.','குறித்துக்கொண்டேன். விரைவில் உறுதி செய்கிறேன்.']];
const NOTIFS=[
{id:'n1',ic:'chart',c:'#007aff',t:['Onion prices rose 6% in Jaffna','යාපනයේ ළූණු මිල 6% ඉහළ ගියා','யாழ்ப்பாணத்தில் வெங்காய விலை 6% உயர்வு'],ts:-60,read:0},
{id:'n2',ic:'rain',c:'#5856d6',t:['Heavy rain advisory for your district','ඔබේ දිස්ත්‍රික්කයට අධික වැසි උපදෙස්','உங்கள் மாவட்டத்துக்கு கனமழை எச்சரிக்கை'],ts:-240,read:0},
{id:'n3',ic:'users',c:'#ff9500',t:['Red onion pool is 64% full','රතු ළූණු සමූහය 64% පිරී ඇත','சிவப்பு வெங்காய குழு 64% நிரம்பியது'],ts:-1300,read:1}
];
const SORDERS=[
{id:'ZF-23871',buyer:'Hotel Lagoon View, Colombo',items:'Pumpkin 80 kg',amt:10400,st:0},
{id:'ZF-23866',buyer:'Nimali P., Vavuniya',items:'Dried chillies 4 kg',amt:5000,st:0},
{id:'ZF-23852',buyer:'Cargills outlet, Kandy',items:'Pumpkin 200 kg',amt:26000,st:2},
{id:'ZF-23840',buyer:'Suresh K., Mannar',items:'Dried chillies 2 kg',amt:2500,st:4}
];
const EREQS=[
{id:'er1',who:'Kamal Perera',eq:'e9',start:5,days:3,amt:10500},
{id:'er2',who:'Vanni Paddy Farmers Society',eq:'e9',start:12,days:2,amt:7000}
];
const TREQS=[
{id:'tr1',from:'Nuwara Eliya',to:'Colombo',goods:'Carrot, Beans',kg:420,fare:14800},
{id:'tr2',from:'Jaffna',to:'Kandy',goods:'Red onion',kg:1100,fare:31500},
{id:'tr3',from:'Polonnaruwa',to:'Colombo',goods:'Keeri Samba rice',kg:2600,fare:41200}
];
