'use strict';
/* Real Sri Lankan cities & towns grouped by district for the searchable shipping address dropdown */
const SL_CITIES = {
  Jaffna: ['Jaffna', 'Chavakachcheri', 'Chunnakam', 'Nallur', 'Point Pedro', 'Manipay', 'Kodikamam', 'Kopay', 'Nelliyady', 'Atchuvely', 'Karainagar', 'Kayts', 'Velanai', 'Kankesanthurai', 'Tellippalai', 'Uduvil'],
  Kilinochchi: ['Kilinochchi', 'Paranthan', 'Pallai', 'Pooneryn', 'Dharmapuram', 'Akkarayankulam', 'Murukandi', 'Ramanathapuram', 'Kandawalai', 'Karachchi'],
  Mannar: ['Mannar', 'Pesalai', 'Talaimannar', 'Murunkan', 'Adampan', 'Nanattan', 'Madhu', 'Tharapuram', 'Erukkalampiddy', 'Vidattaltivu'],
  Mullaitivu: ['Mullaitivu', 'Mankulam', 'Puthukkudiyiruppu', 'Oddusuddan', 'Mulliyawalai', 'Mallavi', 'Thunukkai', 'Welioya', 'Kokkilai', 'Alampil'],
  Vavuniya: ['Vavuniya', 'Nedunkerny', 'Cheddikulam', 'Omanthai', 'Puliyankulam', 'Nelukkulam', 'Poovarasankulam', 'Pampaimadu', 'Vavuniya South', 'Vengalacheddikulam'],
  Trincomalee: ['Trincomalee', 'Kinniya', 'Kantale', 'Muttur', 'Nilaveli', 'Uppuveli', 'Seruwila', 'Kuchchaveli', 'Thambalagamuwa', 'Morawewa', 'Gomarankadawala'],
  Batticaloa: ['Batticaloa', 'Kattankudy', 'Eravur', 'Valaichchenai', 'Kaluwanchikudy', 'Chenkalady', 'Oddamavadi', 'Kiran', 'Vakarai', 'Kokkadichcholai', 'Araipattai', 'Vellaveli'],
  Ampara: ['Ampara', 'Kalmunai', 'Akkaraipattu', 'Sainthamaruthu', 'Sammanturai', 'Pottuvil', 'Arugam Bay', 'Dehiattakandiya', 'Mahaoya', 'Uhana', 'Nintavur', 'Addalaichenai', 'Tirukkovil'],
  Colombo: ['Colombo 01 (Fort)', 'Colombo 03 (Kollupitiya)', 'Colombo 04 (Bambalapitiya)', 'Colombo 05 (Havelock Town)', 'Colombo 06 (Wellawatte)', 'Colombo 07 (Cinnamon Gardens)', 'Colombo 08 (Borella)', 'Colombo 10 (Maradana)', 'Dehiwala', 'Mount Lavinia', 'Nugegoda', 'Maharagama', 'Kotte (Sri Jayawardenepura)', 'Battaramulla', 'Malabe', 'Kaduwela', 'Moratuwa', 'Piliyandala', 'Homagama', 'Avissawella', 'Kesbewa', 'Kolonnawa', 'Boralesgamuwa', 'Padukka'],
  Gampaha: ['Gampaha', 'Negombo', 'Ja-Ela', 'Wattala', 'Kelaniya', 'Kiribathgoda', 'Kadawatha', 'Ragama', 'Minuwangoda', 'Mirigama', 'Nittambuwa', 'Veyangoda', 'Divulapitiya', 'Katunayake', 'Seeduwa', 'Kandana', 'Peliyagoda', 'Biyagama', 'Attanagalla'],
  Kalutara: ['Kalutara', 'Panadura', 'Horana', 'Beruwala', 'Aluthgama', 'Wadduwa', 'Bandaragama', 'Matugama', 'Agalawatta', 'Bulathsinhala', 'Ingiriya', 'Dodangoda', 'Payagala', 'Maggona'],
  Kandy: ['Kandy', 'Peradeniya', 'Gampola', 'Katugastota', 'Nawalapitiya', 'Kundasale', 'Digana', 'Pilimatalawa', 'Kadugannawa', 'Akurana', 'Wattegama', 'Teldeniya', 'Gelioya', 'Pujapitiya', 'Galagedara', 'Menikhinna'],
  Matale: ['Matale', 'Dambulla', 'Sigiriya', 'Galewela', 'Ukuwela', 'Rattota', 'Naula', 'Pallepola', 'Laggala', 'Yatawatta', 'Wilgamuwa'],
  Nuwara_Eliya: null,
  'Nuwara Eliya': ['Nuwara Eliya', 'Hatton', 'Nanu Oya', 'Talawakele', 'Ginigathena', 'Ragala', 'Walapane', 'Maskeliya', 'Norwood', 'Bogawantalawa', 'Kandapola', 'Pundaluoya', 'Rikillagaskada', 'Hanguranketha', 'Ambewela'],
  Galle: ['Galle', 'Ambalangoda', 'Hikkaduwa', 'Elpitiya', 'Karapitiya', 'Baddegama', 'Ahangama', 'Habaraduwa', 'Bentota', 'Unawatuna', 'Koggala', 'Yakkalamulla', 'Neluwa', 'Udugama', 'Imaduwa'],
  Matara: ['Matara', 'Weligama', 'Akuressa', 'Hakmana', 'Kamburupitiya', 'Deniyaya', 'Dikwella', 'Devinuwara', 'Kekanadura', 'Thihagoda', 'Mirissa', 'Gandara', 'Pitabeddara'],
  Hambantota: ['Hambantota', 'Tangalle', 'Tissamaharama', 'Ambalantota', 'Beliatta', 'Suriyawewa', 'Walasmulla', 'Weeraketiya', 'Kataragama', 'Middeniya', 'Ranna', 'Hungama'],
  Kurunegala: ['Kurunegala', 'Kuliyapitiya', 'Narammala', 'Pannala', 'Wariyapola', 'Polgahawela', 'Mawathagama', 'Ibbagamuwa', 'Nikaweratiya', 'Maho', 'Galgamuwa', 'Alawwa', 'Giriulla', 'Bingiriya', 'Dambadeniya', 'Hettipola'],
  Puttalam: ['Puttalam', 'Chilaw', 'Marawila', 'Wennappuwa', 'Nattandiya', 'Dankotuwa', 'Madampe', 'Anamaduwa', 'Kalpitiya', 'Mundel', 'Mahawewa', 'Pallama', 'Norochcholai'],
  Anuradhapura: ['Anuradhapura', 'Kekirawa', 'Mihintale', 'Eppawala', 'Thambuttegama', 'Talawa', 'Nochchiyagama', 'Medawachchiya', 'Galnewa', 'Habarana', 'Kebithigollewa', 'Padaviya', 'Horowpothana', 'Kahatagasdigiliya', 'Ipalogama'],
  Polonnaruwa: ['Polonnaruwa', 'Kaduruwela', 'Hingurakgoda', 'Medirigiriya', 'Minneriya', 'Giritale', 'Bakamuna', 'Welikanda', 'Aralaganwila', 'Manampitiya', 'Dimbulagala', 'Lankapura'],
  Badulla: ['Badulla', 'Bandarawela', 'Welimada', 'Mahiyanganaya', 'Ella', 'Haputale', 'Diyatalawa', 'Hali-Ela', 'Passara', 'Demodara', 'Kandaketiya', 'Lunugala', 'Girandurukotte'],
  Monaragala: ['Monaragala', 'Wellawaya', 'Buttala', 'Bibile', 'Kataragama', 'Siyambalanduwa', 'Thanamalwila', 'Medagama', 'Okkampitiya', 'Badalkumbura', 'Sevanagala'],
  Ratnapura: ['Ratnapura', 'Balangoda', 'Embilipitiya', 'Pelmadulla', 'Eheliyagoda', 'Kuruwita', 'Kahawatta', 'Godakawela', 'Rakwana', 'Nivithigala', 'Kalawana', 'Opanayaka', 'Kiriella'],
  Kegalle: ['Kegalle', 'Mawanella', 'Warakapola', 'Rambukkana', 'Ruwanwella', 'Yatiyantota', 'Dehiowita', 'Deraniyagala', 'Galigamuwa', 'Aranayaka', 'Kitulgala', 'Bulathkohupitiya']
};
delete SL_CITIES.Nuwara_Eliya;
