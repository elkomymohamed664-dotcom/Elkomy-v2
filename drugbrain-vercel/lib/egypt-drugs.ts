export type EgyptDrug = {
  id: string;
  tradeEn: string;
  tradeAr?: string;
  generic: string;
  actives: string;
  strength: string;
  form: string;
  manufacturer: string;
  regStatus: string;
  altSpellings: string[];
  source: string;
};

export const EGYPT_DRUGS: EgyptDrug[] = [
  { id: "EG001", tradeEn: "Augmentin 1g", tradeAr: "أوجمنتين 1جم", generic: "Amoxicillin + Clavulanic acid", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "GSK / EIPICO", regStatus: "مسجل EDA", altSpellings: ["Augmntin","Ogmantin","Augmentine","Augmentin"], source: "EDA" },
  { id: "EG002", tradeEn: "Hibiotic 1g", tradeAr: "هيبيوتك 1جم", generic: "Amoxicillin + Clavulanate", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Hibiotic","Hibiotc","Hebiotic"], source: "EDA" },
  { id: "EG003", tradeEn: "Curam 1g", tradeAr: "كيورام 1جم", generic: "Amoxicillin/Clavulanate", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "Sandoz", regStatus: "مسجل EDA", altSpellings: ["Curam","Cuarm","Curamm"], source: "EDA" },
  { id: "EG004", tradeEn: "Panadol Extra", tradeAr: "بنادول إكسترا", generic: "Paracetamol + Caffeine", actives: "500/65mg", strength: "500mg", form: "أقراص", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Panadol Extra","Panadol","Panadoll","Banadol"], source: "EDA" },
  { id: "EG005", tradeEn: "Cetal 500", tradeAr: "سيتال 500", generic: "Paracetamol", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Cetal","Cetall","Sital"], source: "EDA" },
  { id: "EG006", tradeEn: "Paramol", tradeAr: "بارامول", generic: "Paracetamol", actives: "500mg", strength: "500mg", form: "شراب/أقراص", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["Paramol","Paramal","Barmol"], source: "EDA" },
  { id: "EG007", tradeEn: "Brufen 400", tradeAr: "بروفين 400", generic: "Ibuprofen", actives: "400mg", strength: "400mg", form: "أقراص", manufacturer: "Abbott / Kahira", regStatus: "مسجل EDA", altSpellings: ["Brufen","Brofen","Burfen"], source: "EDA" },
  { id: "EG008", tradeEn: "Cataflam 50", tradeAr: "كتافلام 50", generic: "Diclofenac potassium", actives: "50mg", strength: "50mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Cataflam","Kataflam","Cataflm"], source: "EDA" },
  { id: "EG009", tradeEn: "Voltaren 75", tradeAr: "فولتارين 75", generic: "Diclofenac sodium", actives: "75mg", strength: "75mg", form: "أقراص/حقن", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Voltaren","Voltren","Foltaren"], source: "EDA" },
  { id: "EG010", tradeEn: "Zithromax 500", tradeAr: "زيثروماكس 500", generic: "Azithromycin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Zithromax","Zithromx","Zitromax"], source: "EDA" },
  { id: "EG011", tradeEn: "Xithrone 500", tradeAr: "زيثرون 500", generic: "Azithromycin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Pharaonia", regStatus: "مسجل EDA", altSpellings: ["Xithrone","Zithrone","Xithron"], source: "EDA" },
  { id: "EG012", tradeEn: "Flagyl 500", tradeAr: "فلاجيل 500", generic: "Metronidazole", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Flagyl","Flagil","Flajyl"], source: "EDA" },
  { id: "EG013", tradeEn: "Amrizole 500", tradeAr: "أمريزول 500", generic: "Metronidazole", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Amrizole","Amryzole","Amerizol"], source: "EDA" },
  { id: "EG014", tradeEn: "Cipralex 10", tradeAr: "سيبرالكس 10", generic: "Escitalopram", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Lundbeck", regStatus: "مسجل EDA", altSpellings: ["Cipralex","Ciprelex","Sepralex"], source: "EDA" },
  { id: "EG015", tradeEn: "Concor 5", tradeAr: "كونكور 5", generic: "Bisoprolol", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Merck", regStatus: "مسجل EDA", altSpellings: ["Concor","Konkor","Concorr"], source: "EDA" },
  { id: "EG016", tradeEn: "Norvasc 5", tradeAr: "نورفاسك 5", generic: "Amlodipine", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Norvasc","Norvask","Novasca"], source: "EDA" },
  { id: "EG017", tradeEn: "Lipitor 20", tradeAr: "ليبيتور 20", generic: "Atorvastatin", actives: "20mg", strength: "20mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Lipitor","Lipitore","Lebitor"], source: "EDA" },
  { id: "EG018", tradeEn: "Galvus 50", tradeAr: "جالفوس 50", generic: "Vildagliptin", actives: "50mg", strength: "50mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Galvus","Galvos","Jalvus"], source: "EDA" },
  { id: "EG019", tradeEn: "Janumet 50/1000", tradeAr: "جانوميت", generic: "Sitagliptin/Metformin", actives: "50/1000mg", strength: "50/1000mg", form: "أقراص", manufacturer: "MSD", regStatus: "مسجل EDA", altSpellings: ["Janumet","Janumett","Genumet"], source: "EDA" },
  { id: "EG020", tradeEn: "Ventolin inhaler", tradeAr: "فنتولين بخاخ", generic: "Salbutamol", actives: "100mcg/dose", strength: "100mcg", form: "بخاخ", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Ventolin","Fentolin","Ventalin"], source: "EDA" },
  { id: "EG021", tradeEn: "Otrivin drops", tradeAr: "أوتريفين نقط", generic: "Xylometazoline", actives: "0.1%", strength: "0.1%", form: "نقط أنف", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Otrivin","Otrevin","Otriven"], source: "EDA" },
  { id: "EG022", tradeEn: "Buscopan", tradeAr: "بسكوبان", generic: "Hyoscine butylbromide", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Buscopan","Bascopan","Buscapan"], source: "EDA" },
  { id: "EG023", tradeEn: "Spasmofree", tradeAr: "سبازموفري", generic: "Timonium + Paracetamol", actives: "—", strength: "—", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Spasmofree","Spasmo","Spasmofre"], source: "EDA" },
  { id: "EG024", tradeEn: "Antalxin", tradeAr: "أنتالكسين", generic: "Naproxen", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Antalxin","Antalksen","Antalxine"], source: "EDA" },
  { id: "EG025", tradeEn: "Augmentin syrup 457", tradeAr: "أوجمنتين شراب", generic: "Amoxicillin/Clavulanate", actives: "400/57mg/5ml", strength: "457mg/5ml", form: "شراب", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Augmentin syrup","Ogmetin"], source: "EDA" },
  { id: "EG026", tradeEn: "Megamox 1g", tradeAr: "ميجاموكس 1جم", generic: "Amoxicillin/Clavulanate", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Megamox","Migamox","MegaMox"], source: "EDA" },
  { id: "EG027", tradeEn: "Histazine", tradeAr: "هيستازين", generic: "Cetirizine", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Histazine","Histazin","Hestazine"], source: "EDA" },
  { id: "EG028", tradeEn: "Zyrtec", tradeAr: "زيرتك", generic: "Cetirizine", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "UCB", regStatus: "مسجل EDA", altSpellings: ["Zyrtec","Zertek","Zirtec"], source: "EDA" },
  { id: "EG029", tradeEn: "Controloc 40", tradeAr: "كونترولوك 40", generic: "Pantoprazole", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "Takeda", regStatus: "مسجل EDA", altSpellings: ["Controloc","Contorloc","Controlock"], source: "EDA" },
  { id: "EG030", tradeEn: "Nexium 40", tradeAr: "نيكسيوم 40", generic: "Esomeprazole", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Nexium","Nexum","Naxium"], source: "EDA" },
  { id: "EG031", tradeEn: "Flumox 500", tradeAr: "فلوموكس 500", generic: "Amoxicillin + Flucloxacillin", actives: "250/250mg", strength: "500mg", form: "كبسول", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Flumox","Flomox","Flumux"], source: "EDA" },
  { id: "EG032", tradeEn: "Flumox 1g", tradeAr: "فلوموكس 1جم", generic: "Amoxicillin + Flucloxacillin", actives: "500/500mg", strength: "1g", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Flumox","Flumox 1g"], source: "EDA" },
  { id: "EG033", tradeEn: "Duricef 500", tradeAr: "ديوريسيف 500", generic: "Cefadroxil", actives: "500mg", strength: "500mg", form: "كبسول", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Duricef","Doricef","Durisef"], source: "EDA" },
  { id: "EG034", tradeEn: "Velosef 500", tradeAr: "فيلوسيف 500", generic: "Cephradine", actives: "500mg", strength: "500mg", form: "كبسول", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Velosef","Veloseff","Vilosef"], source: "EDA" },
  { id: "EG035", tradeEn: "Unasyn 375", tradeAr: "يوناسين 375", generic: "Ampicillin + Sulbactam", actives: "250/125mg", strength: "375mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Unasyn","Unasin","Yonasyn"], source: "EDA" },
  { id: "EG036", tradeEn: "Cipro 500", tradeAr: "سيبرو 500", generic: "Ciprofloxacin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Bayer / EIPICO", regStatus: "مسجل EDA", altSpellings: ["Cipro","Ciprobay","Siprocin"], source: "EDA" },
  { id: "EG037", tradeEn: "Tavanic 500", tradeAr: "تافانيك 500", generic: "Levofloxacin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Tavanic","Tavanc","Tavanik"], source: "EDA" },
  { id: "EG038", tradeEn: "Antinal", tradeAr: "أنتينال", generic: "Nifuroxazide", actives: "200mg", strength: "200mg", form: "كبسول", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Antinal","Antinall","Antenal"], source: "EDA" },
  { id: "EG039", tradeEn: "Suprax 400", tradeAr: "سوبراكس 400", generic: "Cefixime", actives: "400mg", strength: "400mg", form: "أقراص", manufacturer: "Hikma", regStatus: "مسجل EDA", altSpellings: ["Suprax","Supraks","Seprax"], source: "EDA" },
  { id: "EG040", tradeEn: "Zisrocin 500", tradeAr: "زيسروسين 500", generic: "Azithromycin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Zisrocin","Zizrocin","Zisrosin"], source: "EDA" },
  { id: "EG041", tradeEn: "Adol 500", tradeAr: "أدول 500", generic: "Paracetamol", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Julphar", regStatus: "مسجل EDA", altSpellings: ["Adol","Adoll","Adul"], source: "EDA" },
  { id: "EG042", tradeEn: "Abimol 500", tradeAr: "أبيمول 500", generic: "Paracetamol", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Abimol","Abiemol","Abeemol"], source: "EDA" },
  { id: "EG043", tradeEn: "Catafast", tradeAr: "كتافاست", generic: "Diclofenac potassium", actives: "50mg", strength: "50mg", form: "فوار", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Catafast","Katafast","CataFast"], source: "EDA" },
  { id: "EG044", tradeEn: "Declophen 75", tradeAr: "ديكلوفين 75", generic: "Diclofenac sodium", actives: "75mg", strength: "75mg", form: "لبوس/حقن", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["Declophen","Declofen","Diclophen"], source: "EDA" },
  { id: "EG045", tradeEn: "Ketolac 10", tradeAr: "كيتولاك 10", generic: "Ketorolac", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Ketolac","Ketolack","Kitolac"], source: "EDA" },
  { id: "EG046", tradeEn: "Feldene 20", tradeAr: "فيلدين 20", generic: "Piroxicam", actives: "20mg", strength: "20mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Feldene","Fildene","Felden"], source: "EDA" },
  { id: "EG047", tradeEn: "Celebrex 200", tradeAr: "سيليبريكس 200", generic: "Celecoxib", actives: "200mg", strength: "200mg", form: "كبسول", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Celebrex","Celebrexx","Celeberx"], source: "EDA" },
  { id: "EG048", tradeEn: "Arcoxia 90", tradeAr: "أركوكسيا 90", generic: "Etoricoxib", actives: "90mg", strength: "90mg", form: "أقراص", manufacturer: "MSD", regStatus: "مسجل EDA", altSpellings: ["Arcoxia","Arkoksia","Arcoxa"], source: "EDA" },
  { id: "EG049", tradeEn: "Panadol Night", tradeAr: "بنادول نايت", generic: "Paracetamol + Diphenhydramine", actives: "500/25mg", strength: "500mg", form: "أقراص", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Panadol Night","Panadol Nite","Banadol Night"], source: "EDA" },
  { id: "EG050", tradeEn: "Brufen Retard", tradeAr: "بروفين ريتارد", generic: "Ibuprofen SR", actives: "800mg", strength: "800mg", form: "أقراص ممتدة", manufacturer: "Abbott", regStatus: "مسجل EDA", altSpellings: ["Brufen Retard","Brofen Retard"], source: "EDA" },
  { id: "EG051", tradeEn: "Capoten 25", tradeAr: "كابوتين 25", generic: "Captopril", actives: "25mg", strength: "25mg", form: "أقراص", manufacturer: "BMS", regStatus: "مسجل EDA", altSpellings: ["Capoten","Capton","Capotin"], source: "EDA" },
  { id: "EG052", tradeEn: "Zestril 10", tradeAr: "زيستريل 10", generic: "Lisinopril", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Zestril","Zistril","Zestrel"], source: "EDA" },
  { id: "EG053", tradeEn: "Tritace 5", tradeAr: "تريتاس 5", generic: "Ramipril", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Tritace","Tritas","Tretace"], source: "EDA" },
  { id: "EG054", tradeEn: "Ezapril 10", tradeAr: "إزابريل 10", generic: "Enalapril", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Hikma", regStatus: "مسجل EDA", altSpellings: ["Ezapril","Ezaprel","Esapril"], source: "EDA" },
  { id: "EG055", tradeEn: "Aspicard 81", tradeAr: "أسبيكارد 81", generic: "Aspirin", actives: "81mg", strength: "81mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Aspicard","Aspicord","Aspikard"], source: "EDA" },
  { id: "EG056", tradeEn: "Jusprin 81", tradeAr: "جوسبرين 81", generic: "Aspirin", actives: "81mg", strength: "81mg", form: "أقراص", manufacturer: "Hikma", regStatus: "مسجل EDA", altSpellings: ["Jusprin","Josprin","Jasprin"], source: "EDA" },
  { id: "EG057", tradeEn: "Plavix 75", tradeAr: "بلافيكس 75", generic: "Clopidogrel", actives: "75mg", strength: "75mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Plavix","Plaviks","Blavix"], source: "EDA" },
  { id: "EG058", tradeEn: "Bisocard 5", tradeAr: "بيزوكارد 5", generic: "Bisoprolol", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Bisocard","Besocard","Bisokard"], source: "EDA" },
  { id: "EG059", tradeEn: "Nebilet 5", tradeAr: "نيبليت 5", generic: "Nebivolol", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Berlin Chemie", regStatus: "مسجل EDA", altSpellings: ["Nebilet","Nebelet","Nebilat"], source: "EDA" },
  { id: "EG060", tradeEn: "Lasix 40", tradeAr: "لازكس 40", generic: "Furosemide", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Lasix","Lazix","Lasiks"], source: "EDA" },
  { id: "EG061", tradeEn: "Aldactone 25", tradeAr: "ألداكتون 25", generic: "Spironolactone", actives: "25mg", strength: "25mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Aldactone","Aldakton","Aldacton"], source: "EDA" },
  { id: "EG062", tradeEn: "Atacand 16", tradeAr: "أتاكاند 16", generic: "Candesartan", actives: "16mg", strength: "16mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Atacand","Atacond","Atakand"], source: "EDA" },
  { id: "EG063", tradeEn: "Exforge 5/80", tradeAr: "إكسفورج 5/80", generic: "Amlodipine/Valsartan", actives: "5/80mg", strength: "5/80mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Exforge","Exforg","Xforge"], source: "EDA" },
  { id: "EG064", tradeEn: "Coveram 5/5", tradeAr: "كوفرام 5/5", generic: "Perindopril/Amlodipine", actives: "5/5mg", strength: "5/5mg", form: "أقراص", manufacturer: "Servier", regStatus: "مسجل EDA", altSpellings: ["Coveram","Coveramm","Koveram"], source: "EDA" },
  { id: "EG065", tradeEn: "Glucophage 500", tradeAr: "جلوكوفاج 500", generic: "Metformin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Merck", regStatus: "مسجل EDA", altSpellings: ["Glucophage","Glucophag","Glukophage"], source: "EDA" },
  { id: "EG066", tradeEn: "Glucophage XR 1000", tradeAr: "جلوكوفاج إكس آر 1000", generic: "Metformin XR", actives: "1000mg", strength: "1000mg", form: "أقراص ممتدة", manufacturer: "Merck", regStatus: "مسجل EDA", altSpellings: ["Glucophage XR","Glucophage"], source: "EDA" },
  { id: "EG067", tradeEn: "Cidophage 500", tradeAr: "سيدوفاج 500", generic: "Metformin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "CID", regStatus: "مسجل EDA", altSpellings: ["Cidophage","Sidophage","Cidophag"], source: "EDA" },
  { id: "EG068", tradeEn: "Amaryl 2", tradeAr: "أماريل 2", generic: "Glimepiride", actives: "2mg", strength: "2mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Amaryl","Amaril","Amariel"], source: "EDA" },
  { id: "EG069", tradeEn: "Diamicron MR 60", tradeAr: "دياميكرون 60", generic: "Gliclazide MR", actives: "60mg", strength: "60mg", form: "أقراص ممتدة", manufacturer: "Servier", regStatus: "مسجل EDA", altSpellings: ["Diamicron","Diamikron","Diamicrom"], source: "EDA" },
  { id: "EG070", tradeEn: "Januvia 100", tradeAr: "جانوفيا 100", generic: "Sitagliptin", actives: "100mg", strength: "100mg", form: "أقراص", manufacturer: "MSD", regStatus: "مسجل EDA", altSpellings: ["Januvia","Januvya","Jenuvia"], source: "EDA" },
  { id: "EG071", tradeEn: "Tradjenta 5", tradeAr: "تراجينتا 5", generic: "Linagliptin", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Boehringer", regStatus: "مسجل EDA", altSpellings: ["Tradjenta","Trajenta","Tradjent"], source: "EDA" },
  { id: "EG072", tradeEn: "Jardiance 10", tradeAr: "جارديانس 10", generic: "Empagliflozin", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Boehringer", regStatus: "مسجل EDA", altSpellings: ["Jardiance","Jardians","Gardiance"], source: "EDA" },
  { id: "EG073", tradeEn: "Forxiga 10", tradeAr: "فوركسيجا 10", generic: "Dapagliflozin", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Forxiga","Forsiga","Forxika"], source: "EDA" },
  { id: "EG074", tradeEn: "Mixtard 30", tradeAr: "ميكستارد 30", generic: "Human Insulin 30/70", actives: "100IU/ml", strength: "100IU/ml", form: "حقن", manufacturer: "Novo Nordisk", regStatus: "مسجل EDA", altSpellings: ["Mixtard","Mixterd","Maxtard"], source: "EDA" },
  { id: "EG075", tradeEn: "Lantus SoloStar", tradeAr: "لانتوس سولوستار", generic: "Insulin Glargine", actives: "100IU/ml", strength: "100IU/ml", form: "قلم", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Lantus","Lanthus","Lantos"], source: "EDA" },
  { id: "EG076", tradeEn: "NovoRapid", tradeAr: "نوفورابيد", generic: "Insulin Aspart", actives: "100IU/ml", strength: "100IU/ml", form: "قلم", manufacturer: "Novo Nordisk", regStatus: "مسجل EDA", altSpellings: ["NovoRapid","Novorapid","Novorabid"], source: "EDA" },
  { id: "EG077", tradeEn: "Galvus Met 50/500", tradeAr: "جالفوس ميت 50/500", generic: "Vildagliptin/Metformin", actives: "50/500mg", strength: "50/500mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Galvus Met","Galvos Met"], source: "EDA" },
  { id: "EG078", tradeEn: "Pulmicort 200", tradeAr: "بلميكورت 200", generic: "Budesonide", actives: "200mcg", strength: "200mcg", form: "بخاخ", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Pulmicort","Pulmycort","Palmicort"], source: "EDA" },
  { id: "EG079", tradeEn: "Flixotide 125", tradeAr: "فليكسوتايد 125", generic: "Fluticasone", actives: "125mcg", strength: "125mcg", form: "بخاخ", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Flixotide","Flixtide","Flexotide"], source: "EDA" },
  { id: "EG080", tradeEn: "Seretide 250", tradeAr: "سيريتايد 250", generic: "Salmeterol/Fluticasone", actives: "25/250mcg", strength: "250mcg", form: "بخاخ", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Seretide","Seretid","Siretide"], source: "EDA" },
  { id: "EG081", tradeEn: "Symbicort 160/4.5", tradeAr: "سيمبيكورت 160/4.5", generic: "Budesonide/Formoterol", actives: "160/4.5mcg", strength: "160/4.5", form: "بخاخ تربو", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Symbicort","Simbicort","Symbikort"], source: "EDA" },
  { id: "EG082", tradeEn: "Singulair 10", tradeAr: "سنجيولير 10", generic: "Montelukast", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "MSD", regStatus: "مسجل EDA", altSpellings: ["Singulair","Singular","Sengulair"], source: "EDA" },
  { id: "EG083", tradeEn: "Clear Air 10", tradeAr: "كلير إير 10", generic: "Montelukast", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Clear Air","ClearAir","Clair Air"], source: "EDA" },
  { id: "EG084", tradeEn: "Nasonex", tradeAr: "نازونكس", generic: "Mometasone", actives: "50mcg", strength: "50mcg", form: "بخاخ أنف", manufacturer: "MSD", regStatus: "مسجل EDA", altSpellings: ["Nasonex","Nasoneks","Nasonix"], source: "EDA" },
  { id: "EG085", tradeEn: "Avamys", tradeAr: "أفاميس", generic: "Fluticasone furoate", actives: "27.5mcg", strength: "27.5mcg", form: "بخاخ أنف", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Avamys","Avamis","Avamiss"], source: "EDA" },
  { id: "EG086", tradeEn: "Otrivin Adult", tradeAr: "أوتريفين بالغين", generic: "Xylometazoline", actives: "0.1%", strength: "0.1%", form: "نقط أنف", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Otrivin","Otrevin","Otriven"], source: "EDA" },
  { id: "EG087", tradeEn: "Bronchotec", tradeAr: "برونكوتك", generic: "Oxomemazine", actives: "—", strength: "—", form: "شراب", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Bronchotec","Broncotec","Brontotec"], source: "EDA" },
  { id: "EG088", tradeEn: "Mucophylline", tradeAr: "ميوكوفللين", generic: "Theophylline", actives: "—", strength: "—", form: "شراب", manufacturer: "Kahira", regStatus: "مسجل EDA", altSpellings: ["Mucophylline","Mukophylline","Mucofilin"], source: "EDA" },
  { id: "EG089", tradeEn: "Farcolin syrup", tradeAr: "فاركولين شراب", generic: "Salbutamol", actives: "2mg/5ml", strength: "2mg/5ml", form: "شراب", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["Farcolin","Farcolyn","Farkolin"], source: "EDA" },
  { id: "EG090", tradeEn: "Controloc 40", tradeAr: "كونترولوك 40", generic: "Pantoprazole", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "Takeda", regStatus: "مسجل EDA", altSpellings: ["Controloc","Contorloc","Controlock"], source: "EDA" },
  { id: "EG091", tradeEn: "Antopral 20", tradeAr: "أنتوبرال 20", generic: "Omeprazole", actives: "20mg", strength: "20mg", form: "كبسول", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Antopral","Antobral","Antoprall"], source: "EDA" },
  { id: "EG092", tradeEn: "Nexium 20", tradeAr: "نيكسيوم 20", generic: "Esomeprazole", actives: "20mg", strength: "20mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Nexium","Nexum","Naxium"], source: "EDA" },
  { id: "EG093", tradeEn: "Zantac 150", tradeAr: "زانتاك 150", generic: "Ranitidine", actives: "150mg", strength: "150mg", form: "أقراص", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Zantac","Zantack","Zantak"], source: "EDA" },
  { id: "EG094", tradeEn: "Antodine 40", tradeAr: "أنتودين 40", generic: "Famotidine", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Antodine","Antodin","Antodain"], source: "EDA" },
  { id: "EG095", tradeEn: "Motilium 10", tradeAr: "موتيليوم 10", generic: "Domperidone", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Janssen", regStatus: "مسجل EDA", altSpellings: ["Motilium","Motillium","Motelium"], source: "EDA" },
  { id: "EG096", tradeEn: "Duspatalin 200", tradeAr: "دوسباتالين 200", generic: "Mebeverine", actives: "200mg", strength: "200mg", form: "كبسول SR", manufacturer: "Abbott", regStatus: "مسجل EDA", altSpellings: ["Duspatalin","Duspataline","Despatalin"], source: "EDA" },
  { id: "EG097", tradeEn: "Coloverin D", tradeAr: "كولوفرين د", generic: "Mebeverine + Dimethicone", actives: "—", strength: "—", form: "أقراص", manufacturer: "Chemipharm", regStatus: "مسجل EDA", altSpellings: ["Coloverin","Colovrin","Koloverin"], source: "EDA" },
  { id: "EG098", tradeEn: "Spasmorest", tradeAr: "سبازموريست", generic: "Tiemonium + Paracetamol", actives: "—", strength: "—", form: "أقراص", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["Spasmorest","Spasmorist","Spasmoreast"], source: "EDA" },
  { id: "EG099", tradeEn: "Centrum", tradeAr: "سنتروم", generic: "Multivitamin", actives: "—", strength: "—", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Centrum","Centerum","Centrom"], source: "EDA" },
  { id: "EG100", tradeEn: "Pharmaton", tradeAr: "فارماتون", generic: "Ginseng + Vitamins", actives: "—", strength: "—", form: "كبسول", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Pharmaton","Farmaton","Pharmaten"], source: "EDA" },
  { id: "EG101", tradeEn: "Vitamax Plus", tradeAr: "فيتاماكس بلاس", generic: "Ginseng + Royal Jelly", actives: "—", strength: "—", form: "كبسول", manufacturer: "EVA", regStatus: "مسجل EDA", altSpellings: ["Vitamax","Vitamaks","Vitamak"], source: "EDA" },
  { id: "EG102", tradeEn: "Ferose 100", tradeAr: "فيروز 100", generic: "Iron polymaltose", actives: "100mg", strength: "100mg", form: "شراب", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Ferose","Firose","Feroz"], source: "EDA" },
  { id: "EG103", tradeEn: "Haemoton", tradeAr: "هيموتون", generic: "Iron + Folic", actives: "—", strength: "—", form: "كبسول", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Haemoton","Hemoton","Hematon"], source: "EDA" },
  { id: "EG104", tradeEn: "Cipram 20", tradeAr: "سيبرام 20", generic: "Citalopram", actives: "20mg", strength: "20mg", form: "أقراص", manufacturer: "Lundbeck", regStatus: "مسجل EDA", altSpellings: ["Cipram","Ciprem","Cibram"], source: "EDA" },
  { id: "EG105", tradeEn: "Depakine 500", tradeAr: "ديباكين 500", generic: "Valproate", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Depakine","Debakine","Depakin"], source: "EDA" },
  { id: "EG106", tradeEn: "Tegretol 200", tradeAr: "تيجريتول 200", generic: "Carbamazepine", actives: "200mg", strength: "200mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Tegretol","Tegretoll","Tegritol"], source: "EDA" },
  { id: "EG107", tradeEn: "Epicozam 10", tradeAr: "إبيكوزام 10", generic: "Clobazam", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Epicozam","Epicazam","Epikosam"], source: "EDA" },
  { id: "EG108", tradeEn: "Ciprofar 500", tradeAr: "سيبروفار 500", generic: "Ciprofloxacin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["Ciprofar","Ciprofare","Siprofar"], source: "EDA" },
  { id: "EG109", tradeEn: "Tarivid 200", tradeAr: "تاريفيد 200", generic: "Ofloxacin", actives: "200mg", strength: "200mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Tarivid","Tarived","Tarevid"], source: "EDA" },
  { id: "EG110", tradeEn: "Rhinostop", tradeAr: "رينوستوب", generic: "Pseudoephedrine + Triprolidine", actives: "—", strength: "—", form: "شراب", manufacturer: "Kahira", regStatus: "مسجل EDA", altSpellings: ["Rhinostop","Rhinostob","Rhynostop"], source: "EDA" },
  { id: "EG111", tradeEn: "123 syrup", tradeAr: "123 شراب", generic: "Paracetamol + Pseudoephedrine", actives: "—", strength: "—", form: "شراب", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["123","123 syrup"], source: "EDA" },
  { id: "EG112", tradeEn: "Olexin", tradeAr: "أولكسين", generic: "Cefalexin", actives: "500mg", strength: "500mg", form: "كبسول", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Olexin","Olexine","Olexyn"], source: "EDA" },
  { id: "EG113", tradeEn: "B12 Depot", tradeAr: "ب12 ديبوت", generic: "Hydroxocobalamin", actives: "1mg", strength: "1mg", form: "حقن", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["B12","B12 Depot","B 12"], source: "EDA" },
  { id: "EG114", tradeEn: "Calcium D3F", tradeAr: "كالسيوم د3 إف", generic: "Calcium + Vit D3", actives: "—", strength: "—", form: "أقراص", manufacturer: "Eva", regStatus: "مسجل EDA", altSpellings: ["Calcium D3","Calcium","Cal D3"], source: "EDA" },
  { id: "EG115", tradeEn: "Daflon 500", tradeAr: "دافلون 500", generic: "Diosmin + Hesperidin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Servier", regStatus: "مسجل EDA", altSpellings: ["Daflon","Daflone","Daflom"], source: "EDA" },
  { id: "EG116", tradeEn: "Crestor 10", tradeAr: "كريستور 10", generic: "Rosuvastatin", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Crestor","Crester","Crestar"], source: "EDA" },
  { id: "EG117", tradeEn: "Lipona 10", tradeAr: "ليبونا 10", generic: "Rosuvastatin", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Lipona","Lipone","Libona"], source: "EDA" },
  { id: "EG118", tradeEn: "Ator 20", tradeAr: "أتور 20", generic: "Atorvastatin", actives: "20mg", strength: "20mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Ator","Atorva","Atore"], source: "EDA" },
  { id: "EG119", tradeEn: "Somadril", tradeAr: "سومادريل", generic: "Carisoprodol + Paracetamol", actives: "200/160mg", strength: "200/160mg", form: "أقراص", manufacturer: "Minapharm", regStatus: "مسجل EDA", altSpellings: ["Somadril","Sumadril","Somadral"], source: "EDA" },
  { id: "EG120", tradeEn: "Myoflex", tradeAr: "ميوفليكس", generic: "Chlorzoxazone + Ketoprofen", actives: "—", strength: "—", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Myoflex","Mioflex","Myoflek"], source: "EDA" },
];

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i-1].toLowerCase() === b[j-1].toLowerCase() ? 0 : 1;
      dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+cost);
    }
  }
  return dp[m][n];
}
export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const max = Math.max(a.length, b.length);
  if (max===0) return 1;
  return 1 - levenshtein(a,b)/max;
}
export function normalizeToken(s: string): string {
  return s.trim().toLowerCase().replace(/[\u0640\u064B-\u0652]/g,'').replace(/\s+/g,' ');
}
export type Match = { drug: EgyptDrug; score: number; by: "exact"|"fuzzy"|"phonetic"|"alt"; hit: string };

export function findMatches(fragment: string, top=5): Match[] {
  const q = normalizeToken(fragment);
  if (!q || q.length < 2) return [];
  const out: Match[] = [];
  for (const d of EGYPT_DRUGS) {
    const candidates = [d.tradeEn, d.tradeAr||"", d.generic, ...d.altSpellings];
    let best = 0; let bestHit=""; let by:"exact"|"fuzzy"|"phonetic"|"alt"="fuzzy";
    for (const cand of candidates) {
      if (!cand) continue;
      const c = normalizeToken(cand);
      if (c === q) { best=1; bestHit=cand; by="exact"; break; }
      const sim = similarity(q,c);
      if (sim > best) { best=sim; bestHit=cand; by = d.altSpellings.includes(cand) ? "alt" : "fuzzy"; }
      // substring bonus
      if (c.includes(q) && q.length>=3) {
        const subScore = 0.7 + (q.length / c.length)*0.3;
        if (subScore > best) { best=subScore; bestHit=cand; by="fuzzy"; }
      }
    }
    if (best >= 0.55) out.push({ drug: d, score: Math.round(best*100)/100, by, hit: bestHit });
  }
  return out.sort((a,b)=> b.score - a.score).slice(0, top);
}
