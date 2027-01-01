"""Builds supabase/syllabus.sql from the Digital Corpus of Sanskrit (CC BY 4.0, Oliver Hellwig).
Usage: python3 -I scripts/build_syllabus.py /path/to/OliverHellwig/sanskrit
Verse lists: NCISM AyUG-SA1 (2021-22 batch onwards), read from college-hosted copies. Confirm with your college."""
import csv, glob, re, sys, uuid, collections, pathlib
csv.field_size_limit(10**8)
ROOT = pathlib.Path(sys.argv[1]) / "dcs/data/conllu"
AH, CA = "Aṣṭāṅgahṛdayasaṃhitā", "Carakasaṃhitā"

# (book, number, name, term, verses, memory trick, everyday example)
C = [
(AH,1,"Ayushkamiya",1,"1-35","Eight branches: Kaya, Bala, Graha, Urdhvanga, Shalya, Damshtra, Jara, Vrisha. Picture one hospital with eight doors.","A good hospital first asks what a long, healthy life needs, then sends you to the right department."),
(AH,2,"Dinacharya",1,"1-48","Walk through your own morning in order and attach each verse to the step you are doing.","Waking, cleaning the teeth, oiling, exercise and bath: your hostel routine is the chapter in miniature."),
(AH,3,"Rutucharya",1,"1-6,55-58","Six seasons make one wheel. First half takes strength away (adana), second half gives it back (visarga).","You feel drained in peak summer and hungrier in winter. Food and habits change with the season."),
(AH,4,"Roganutpadaniya",1,"1-22,24-31,35","Ask of every natural urge: what happens if I hold it? Do not force it, do not suppress it.","Holding urine through a long lecture and getting a headache or pain."),
(AH,5,"Dravadravya Vijnaniya",1,"1,16-17,20,29-32,51-52,56","Sort your kitchen shelf of liquids: water, milk, sugarcane, oils and the rest.","Why warm water feels different from fridge water after a heavy meal."),
(AH,6,"Annaswaroopa Vijnaniya",2,"","Group foods as you would on a plate: grains, pulses, meat, greens, fruit.","A thali is a ready-made revision chart."),
(AH,7,"Annaraksha",2,"45,48,50,53-55","Two questions for every meal: is it safe, and do these foods suit each other?","Checking food for spoilage, and the old advice not to mix fish with milk."),
(AH,8,"Matrashitiya",2,"1-3,6,7,17,19-21,25-30,33-34","Stomach in thirds and quarters: two parts solid, one part liquid, one left empty for vata.","The heavy, sleepy feeling after overeating at a wedding."),
(AH,9,"Dravyadi Vijnaniya",2,"1-4,10,12,13,20,26-28","Five words in order: Rasa, Guna, Virya, Vipaka, Prabhava.","Chilli: its taste, how it feels, its heating action and its after-effect are different things."),
(AH,10,"Rasabhediya",2,"1-21,33-38","Six tastes in order: Madhura, Amla, Lavana, Tikta, Ushna-Katu, Kashaya. Say 'My Aunt Likes Trying Kitchen Kadha'.","Sweet, sour, salt, bitter, pungent, astringent: jaggery, lemon, salt, neem, chilli, raw banana."),
(AH,11,"Doshadi Vijnaniya",3,"1-45","Three families: dosha, dhatu, mala. For each ask: what if less, what if more?","A water tank: too little and too much both cause trouble."),
(AH,12,"Doshabhediya",3,"1-72","Three doshas, five types each. Draw a body map and pin each type to its seat.","Like a college timetable: each type has its own room and its own job."),
(AH,13,"Doshopakramaniya",3,"1-41","One dosha, one plan. Make three columns for vata, pitta and kapha.","Cooling things for someone overheated, warmth and movement for someone heavy and sluggish."),
(AH,14,"Dvividhopakramaniya",3,"1-7,31-36","Only two roads: make heavier (brimhana) or make lighter (langhana).","A weak patient needs building up; a heavy one needs lightening."),
(AH,15,"Shodhanadigana Sangraha",3,"","Learn drug groups by the action they are used for, not as one long list.","Like sorting a medicine box by what each thing is for."),
(CA,1,"Deerghanjiviteeya",1,"15,24,28,29,31,41,42,44-67,134,135","Lineage as a relay: Brahma, Prajapati, Ashvins, Indra, Bharadvaja. Three threads: hetu, linga, aushadha.","A doctor's three questions: what caused it, what are the signs, what will treat it."),
(CA,2,"Apamarga Tanduliya",1,"15,16,36","Start from the action (cleansing), then recall which drugs serve it.","Clearing a blocked drain before repairing the pipe."),
(CA,3,"Aragvadhiya",1,"","Everything here goes on the skin: think of pastes.","Applying a turmeric paste on a sore spot."),
(CA,4,"Shadvirechana-shatashritiya",1,"","Big numbers first: 600 purgative preparations and 50 great decoction groups.","A pharmacy shelf arranged by action."),
(CA,5,"Matrashiteeya",2,"4,12,13,34,35,56,57,68,69,81-83,103","The right amount is the one that digests in time. Measure by your own agni.","Two students, same mess food, different right portions."),
(CA,6,"Tasyashiteeya",2,"18,21,29,35,45,49,50","Pair each season with one thing to do and one to avoid.","Light food and more water in summer; richer food in winter."),
(CA,7,"Naveganadharaniya",2,"27-31,39,40,55,60","Two lists: urges not to hold (body) and urges to hold (mind and speech).","Do not hold a sneeze; do hold back an angry reply."),
(CA,8,"Indriyopakramaniya",2,"7-13,34","Count in fives for the senses, with the mind as the one that joins them.","You miss what the teacher says while your mind is on your phone."),
(CA,9,"Khuddakachatushpada",3,"3-5,18,20,21,24-26","Four legs of a cot: physician, drug, attendant, patient. Each has four qualities.","Recovery needs the doctor, the medicine, the nurse and the patient together."),
(CA,10,"Mahachatushpada",3,"14-20","Sort by outlook: curable easily or with difficulty; incurable but manageable, or not.","A doctor judging how a case is likely to go before promising anything."),
(CA,11,"Tisraishaniya",3,"","Three desires in order: life, wealth, the world beyond. Then keep counting in threes.","Health first, then earning, then what gives life meaning."),
(CA,12,"Vatakalakaliya",3,"","A debate on vata: collect its qualities, then what it does when calm and when disturbed.","The same wind cools a room or wrecks a roof."),
]

def numbers(spec):
    out = []
    for part in filter(None, spec.split(",")):
        a, _, b = part.partition("-")
        out += range(int(a), int(b or a) + 1)
    return out

VOW = dict(zip("a ā i ī u ū ṛ ṝ ḷ e ai o au".split(), "अ आ इ ई उ ऊ ऋ ॠ ऌ ए ऐ ओ औ".split()))
SIGN = dict(zip("a ā i ī u ū ṛ ṝ ḷ e ai o au".split(), ["", "ा","ि","ी","ु","ू","ृ","ॄ","ॢ","े","ै","ो","ौ"]))
CONS = dict(zip("k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h ḻ".split(),
                "क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह ळ".split()))
def deva(text):
    s, out, i, open_c = text.lower(), "", 0, False
    while i < len(s):
        for n in (2, 1):
            t = s[i:i+n]
            if t in CONS:
                out += ("्" if open_c else "") + CONS[t]; open_c = True; break
            if t in VOW:
                out += SIGN[t] if open_c else VOW[t]; open_c = False; break
        else:
            n = 1
            if open_c: out += "्"; open_c = False
            out += {"ṃ": "ं", "ḥ": "ः", "'": "ऽ", "’": "ऽ", "m̐": "ँ"}.get(s[i], s[i])
        i += n
    return (out + ("्" if open_c else "")).replace(" ऽ", "ऽ")

def parse(book, ch):
    files = [f for f in glob.glob(str(ROOT / "files" / book / "*.conllu")) if re.search(rf"Sū\., {ch}-\d+\.conllu$", f)]
    verses = collections.defaultdict(list)
    line, num, span_end = None, None, 0
    for raw in open(files[0], encoding="utf-8"):
        raw = raw.rstrip("\n")
        if raw.startswith("# text = "):
            line = {"text": raw[9:].strip(), "words": [], "splits": []}; span_end = 0
        elif raw.startswith("# sent_counter"):
            verses[int(raw.split("=")[1])].append(line)
        elif raw and not raw.startswith("#"):
            c = raw.split("\t")
            if "-" in c[0]:
                a, b = map(int, c[0].split("-")); span_end = b
                line["splits"].append({"whole": c[1], "start": a, "end": b, "parts": []})
            else:
                misc = dict(m.split("=", 1) for m in c[9].split("|") if "=" in m)
                word = misc.get("Unsandhied", c[1])
                line["words"].append((word, misc.get("LemmaId"), c[5]))
                if int(c[0]) <= span_end: line["splits"][-1]["parts"].append(word)
    return verses

meanings = {}
with open(ROOT / "lookup/dictionary.csv", encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter="\t"):
        senses = [x.strip() for x in (r["meanings"] or "").split(";") if x.strip()]
        meanings[r["id"]] = "; ".join(senses[:3])[:140]

CASES = {"Nom":"nominative","Acc":"accusative","Ins":"instrumental","Dat":"dative","Abl":"ablative","Gen":"genitive","Loc":"locative","Voc":"vocative","Cpd":"inside a compound","Sing":"singular","Dual":"dual","Plur":"plural","Masc":"masculine","Fem":"feminine","Neut":"neuter"}
def grammar(feats):
    d = dict(x.split("=") for x in feats.split("|") if "=" in x)
    return ", ".join(CASES[d[k]] for k in ("Case", "Gender", "Number") if d.get(k) in CASES) or None

q = lambda v: "null" if v is None or v == "" else "'" + str(v).replace("'", "''") + "'"
uid = lambda *p: str(uuid.uuid5(uuid.NAMESPACE_URL, "medya:" + ":".join(map(str, p))))
NAMES = {AH: ("Ashtanga Hridaya", "ah"), CA: ("Charaka Samhita", "ca")}
# Demo verses with translations keep their row and are moved into the chapter.
DEMO = {(CA,1,41): "11111111-0000-0000-0000-000000000001", (CA,1,57): "11111111-0000-0000-0000-000000000002"}
sql = ["-- Generated by scripts/build_syllabus.py. Sanskrit text, word splits and dictionary senses:",
       "-- Digital Corpus of Sanskrit (Oliver Hellwig), CC BY 4.0. https://github.com/OliverHellwig/sanskrit",
       "insert into shloka_sources (name) values ('Ashtanga Hridaya'),('Charaka Samhita') on conflict (name) do nothing;"]
missing, total = [], 0
for pos, (book, ch, name, term, spec, trick, example) in enumerate(C):
    title, code = NAMES[book]; cid = uid(code, ch)
    sql.append(f"insert into chapters (id,position,book,number,name,term,recite_list,memory_trick,real_example) values ({q(cid)},{pos},{q(title)},{ch},{q(name)},{term},{q(spec)},{q(trick)},{q(example)}) on conflict (id) do nothing;")
    verses = parse(book, ch)
    for v in numbers(spec):
        if v not in verses: missing.append(f"{title} Su. {ch}.{v}"); continue
        total += 1
        lines = verses[v]
        if (book, ch, v) in DEMO:
            sql.append(f"update shlokas set chapter_id={q(cid)}, verse_no={v} where id={q(DEMO[(book,ch,v)])};")
            sql.append(f"insert into shlokas (id,chapter_id,verse_no,title,devanagari,transliteration,source_id,reference,difficulty,status,imported) select {q(uid(code,ch,v))},{q(cid)},{v},{q(f'{name} {ch}.{v}')},{q(chr(10).join(deva(l['text'])+(' ॥' if i==len(lines)-1 else ' ।') for i,l in enumerate(lines)))},{q(chr(10).join(l['text'] for l in lines))},(select id from shloka_sources where name={q(title)}),'Sutrasthana {ch}.{v}',2,'published',true where not exists (select 1 from shlokas where id={q(DEMO[(book,ch,v)])}) on conflict (id) do nothing;")
            continue
        sid = uid(code, ch, v)
        text = "\n".join(deva(l["text"]) + (" ॥" if i == len(lines)-1 else " ।") for i, l in enumerate(lines))
        sandhi = "\n".join(f"{deva(s['whole'])} = {' + '.join(deva(p) for p in s['parts'])}" for l in lines for s in l["splits"] if len(s["parts"]) > 1)
        words = [w for l in lines for w in l["words"]]
        diff = 1 if len(words) <= 9 else 2 if len(words) <= 15 else 3
        sql.append(f"insert into shlokas (id,chapter_id,verse_no,title,devanagari,transliteration,source_id,reference,sandhi_vicheda,difficulty,status,imported) values ({q(sid)},{q(cid)},{v},{q(f'{name} {ch}.{v}')},{q(text)},{q(chr(10).join(l['text'] for l in lines))},(select id from shloka_sources where name={q(title)}),'Sutrasthana {ch}.{v}',{q(sandhi)},{diff},'published',true) on conflict (id) do nothing;")
        rows = [f"({q(sid)},{i+1},{q(deva(w))},{q(meanings.get(l) or 'not in dictionary')},{q(grammar(f))})" for i, (w, l, f) in enumerate(words)]
        if rows: sql.append("insert into shloka_word_meanings (shloka_id,position,word,meaning_en,grammar) values " + ",".join(rows) + " on conflict (shloka_id,position) do nothing;")
pathlib.Path("supabase/syllabus.sql").write_text("\n".join(sql) + "\n", encoding="utf-8")
assert deva("vāyuḥ pittaṃ kaphaścoktaḥ śārīro doṣasaṃgrahaḥ") == "वायुः पित्तं कफश्चोक्तः शारीरो दोषसंग्रहः"
print("verses", total, "chapters", len(C), "missing", missing)
