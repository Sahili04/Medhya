-- DEMO CONTENT. Everything here is marked is_sample + pending_verification.
-- Faculty must check every word, reference and property against a standard edition before real use.
-- Verse numbering differs between editions.

insert into shloka_sources (name) values ('Charaka Samhita'),('Sushruta Samhita'),('Ashtanga Hridaya');

insert into shlokas (id,title,devanagari,transliteration,source_id,reference,context,sandhi_vicheda,translation,line_translations,explanation,difficulty,status,is_sample) values
('11111111-0000-0000-0000-000000000001','Definition of Ayurveda (Ayu)',
E'हिताहितं सुखं दुःखमायुस्तस्य हिताहितम्।\nमानं च तच्च यत्रोक्तमायुर्वेदः स उच्यते॥',
E'hitāhitaṃ sukhaṃ duḥkhamāyustasya hitāhitam |\nmānaṃ ca tacca yatroktamāyurvedaḥ sa ucyate ||',
(select id from shloka_sources where name='Charaka Samhita'),'Sutrasthana 1.41',
'From the opening chapter, where the subject and scope of Ayurveda are set out.',
E'हिताहितम् = हित + अहितम्\nदुःखमायुस्तस्य = दुःखम् + आयुः + तस्य\nतच्च = तत् + च\nयत्रोक्तमायुर्वेदः = यत्र + उक्तम् + आयुर्वेदः',
'That in which the beneficial and harmful life, the happy and unhappy life, what is good and bad for life, and the measure of life itself are described is called Ayurveda.',
E'Life that is beneficial or harmful, happy or unhappy, and what is good or bad for it;\nand its measure — where these are described, that is called Ayurveda.',
'Ayurveda is defined by what it studies: four kinds of life (hita, ahita, sukha, duhkha), what helps or harms them, and the span of life.',2,'pending_verification',true),

('11111111-0000-0000-0000-000000000002','Doshas of body and mind',
E'वायुः पित्तं कफश्चोक्तः शारीरो दोषसंग्रहः।\nमानसः पुनरुद्दिष्टो रजश्च तम एव च॥',
E'vāyuḥ pittaṃ kaphaścoktaḥ śārīro doṣasaṃgrahaḥ |\nmānasaḥ punaruddiṣṭo rajaśca tama eva ca ||',
(select id from shloka_sources where name='Charaka Samhita'),'Sutrasthana 1.57',
'A compact statement of the bodily and mental doshas.',
E'कफश्चोक्तः = कफः + च + उक्तः\nपुनरुद्दिष्टो = पुनः + उद्दिष्टः\nरजश्च = रजः + च',
'Vayu, pitta and kapha are stated to be the group of bodily doshas; the mental ones are named as rajas and tamas.',
E'Vayu, pitta and kapha are the collection of bodily doshas;\nthe mental doshas are rajas and tamas.',
'Three doshas belong to the body and two to the mind.',1,'pending_verification',true),

('11111111-0000-0000-0000-000000000003','The three doshas',
E'वायुः पित्तं कफश्चेति त्रयो दोषाः समासतः।\nविकृताऽविकृता देहं घ्नन्ति ते वर्तयन्ति च॥',
E'vāyuḥ pittaṃ kaphaśceti trayo doṣāḥ samāsataḥ |\nvikṛtā''vikṛtā dehaṃ ghnanti te vartayanti ca ||',
(select id from shloka_sources where name='Ashtanga Hridaya'),'Sutrasthana 1.6–7',
'Vagbhata''s summary of the tridosha.',
E'कफश्चेति = कफः + च + इति\nविकृताऽविकृता = विकृताः + अविकृताः',
'In brief there are three doshas: vayu, pitta and kapha. Deranged they destroy the body; undisturbed they sustain it.',
E'In brief, vayu, pitta and kapha are the three doshas.\nDisturbed they destroy the body, undisturbed they sustain it.',
'The same three factors maintain health or cause harm, depending on their state.',1,'pending_verification',true),

('11111111-0000-0000-0000-000000000004','Who is healthy (Svastha)',
E'समदोषः समाग्निश्च समधातुमलक्रियः।\nप्रसन्नात्मेन्द्रियमनाः स्वस्थ इत्यभिधीयते॥',
E'samadoṣaḥ samāgniśca samadhātumalakriyaḥ |\nprasannātmendriyamanāḥ svastha ityabhidhīyate ||',
(select id from shloka_sources where name='Sushruta Samhita'),'Sutrasthana 15.41 (numbering varies)',
'Sushruta''s definition of a healthy person.',
E'समाग्निश्च = सम + अग्निः + च\nप्रसन्नात्मेन्द्रियमनाः = प्रसन्न + आत्म + इन्द्रिय + मनाः\nइत्यभिधीयते = इति + अभिधीयते',
'One whose doshas, agni, dhatus and excretory functions are balanced, and whose self, senses and mind are content, is called healthy.',
E'Balanced doshas, balanced agni, balanced functions of dhatus and malas;\ncontented self, senses and mind — such a person is called healthy.',
'Health covers physiology (dosha, agni, dhatu, mala) and also contentment of self, senses and mind.',3,'pending_verification',true);

insert into shloka_word_meanings (shloka_id,position,word,meaning_en,meaning_hi,grammar,sandhi)
select ('11111111-0000-0000-0000-00000000000'||s)::uuid, p, w, en, hi, g, sd from (values
(1,1,'हिताहितं','beneficial and harmful','हितकर और अहितकर','Qualifies ayu','हित + अहित'),
(1,2,'सुखं','happy','सुखी','Qualifies ayu',null),
(1,3,'दुःखम्','unhappy','दुःखी','Qualifies ayu',null),
(1,4,'आयुः','life','आयु','Neuter noun',null),
(1,5,'तस्य','of that (life)','उसका','Genitive pronoun',null),
(1,6,'हिताहितम्','what is good and bad','हित-अहित',null,'हित + अहित'),
(1,7,'मानं','measure, span','मान / प्रमाण',null,null),
(1,8,'च','and','और','Indeclinable',null),
(1,9,'तत्','that','वह','Pronoun',null),
(1,10,'यत्र','where, in which','जहाँ','Indeclinable',null),
(1,11,'उक्तम्','is described','कहा गया','Past passive participle',null),
(1,12,'आयुर्वेदः','Ayurveda, knowledge of life','आयुर्वेद',null,'आयुः + वेदः'),
(1,13,'सः','that','वह','Pronoun',null),
(1,14,'उच्यते','is called','कहा जाता है','Passive verb',null),
(2,1,'वायुः','vayu (vata)','वायु',null,null),
(2,2,'पित्तं','pitta','पित्त',null,null),
(2,3,'कफः','kapha','कफ',null,null),
(2,4,'उक्तः','stated','कहा गया','Past passive participle',null),
(2,5,'शारीरः','bodily','शारीरिक',null,null),
(2,6,'दोषसंग्रहः','the group of doshas','दोषों का संग्रह','Compound','दोष + संग्रह'),
(2,7,'मानसः','mental','मानसिक',null,null),
(2,8,'पुनः','again, on the other hand','पुनः','Indeclinable',null),
(2,9,'उद्दिष्टः','named','बताया गया','Past passive participle',null),
(2,10,'रजः','rajas','रज',null,null),
(2,11,'तमः','tamas','तम',null,null),
(3,1,'वायुः','vayu (vata)','वायु',null,null),
(3,2,'पित्तं','pitta','पित्त',null,null),
(3,3,'कफः','kapha','कफ',null,null),
(3,4,'इति','thus','इस प्रकार','Indeclinable',null),
(3,5,'त्रयः','three','तीन',null,null),
(3,6,'दोषाः','doshas','दोष','Plural',null),
(3,7,'समासतः','in brief','संक्षेप में','Indeclinable',null),
(3,8,'विकृताः','disturbed','विकृत',null,null),
(3,9,'अविकृताः','undisturbed','अविकृत',null,null),
(3,10,'देहं','the body','शरीर को','Accusative',null),
(3,11,'घ्नन्ति','destroy','नष्ट करते हैं','Plural verb',null),
(3,12,'वर्तयन्ति','sustain','धारण करते हैं','Plural verb',null),
(4,1,'समदोषः','with balanced doshas','सम दोष वाला','Compound','सम + दोष'),
(4,2,'समाग्निः','with balanced agni','सम अग्नि वाला','Compound','सम + अग्नि'),
(4,3,'समधातुमलक्रियः','with balanced dhatu and mala functions','सम धातु-मल क्रिया वाला','Compound','सम + धातु + मल + क्रिया'),
(4,4,'प्रसन्नात्मेन्द्रियमनाः','with contented self, senses and mind','प्रसन्न आत्मा, इन्द्रिय और मन वाला','Compound','प्रसन्न + आत्म + इन्द्रिय + मनस्'),
(4,5,'स्वस्थः','healthy','स्वस्थ',null,'स्व + स्थ'),
(4,6,'इति','thus','इस प्रकार','Indeclinable',null),
(4,7,'अभिधीयते','is called','कहलाता है','Passive verb',null)
) as t(s,p,w,en,hi,g,sd);

insert into herb_modules (id,sanskrit_name,botanical_name,common_name,family,identification,reference,status,is_sample) values
('22222222-0000-0000-0000-000000000001','गुडूची (Guduchi)','Tinospora cordifolia','Giloy','Menispermaceae','Climber with heart-shaped leaves.','Bhavaprakasha Nighantu; verify','pending_verification',true),
('22222222-0000-0000-0000-000000000002','आमलकी (Amalaki)','Phyllanthus emblica','Amla','Phyllanthaceae','Small tree with fine leaflet-like leaves and round pale-green fruit.','Bhavaprakasha Nighantu; verify','pending_verification',true),
('22222222-0000-0000-0000-000000000003','हरीतकी (Haritaki)','Terminalia chebula','Harad','Combretaceae','Tree with ridged, oval drupes.','Bhavaprakasha Nighantu; verify','pending_verification',true),
('22222222-0000-0000-0000-000000000004','बिभीतकी (Bibhitaki)','Terminalia bellirica','Baheda','Combretaceae','Large tree with rounded grey-brown drupes.','Bhavaprakasha Nighantu; verify','pending_verification',true),
('22222222-0000-0000-0000-000000000005','तुलसी (Tulsi)','Ocimum tenuiflorum','Holy basil','Lamiaceae','Aromatic herb with toothed leaves and flower spikes.','Bhavaprakasha Nighantu; verify','pending_verification',true);
insert into herb_properties
select ('22222222-0000-0000-0000-00000000000'||h)::uuid, p, v from (values
(1,'rasa','Tikta, Kashaya'),(1,'virya','Ushna'),(1,'vipaka','Madhura'),
(2,'rasa','Five rasas except Lavana; Amla predominant'),(2,'virya','Shita'),(2,'vipaka','Madhura'),
(3,'rasa','Five rasas except Lavana; Kashaya predominant'),(3,'virya','Ushna'),(3,'vipaka','Madhura'),
(4,'rasa','Kashaya'),(4,'virya','Ushna'),(4,'vipaka','Madhura'),
(5,'rasa','Katu, Tikta'),(5,'virya','Ushna'),(5,'vipaka','Katu')) t(h,p,v);

insert into shloka_classifications (id,title,definition,total_count,reference,memory_aid,modern_reference,modern_count,comparison_note,status,is_sample) values
('33333333-0000-0000-0000-000000000001','Asthi','Hard structures that give the body its support.','300 (Sushruta); 360 (Charaka)','Sushruta Sharirasthana 5; Charaka Sharirasthana 7','Five types: Kapala, Ruchaka, Taruna, Valaya, Nalaka.','Adult human skeleton','206 bones',
'The counts are not directly comparable. Classical enumerations include structures such as teeth, nails or cartilage that modern anatomy does not count as bones.','pending_verification',true),
('33333333-0000-0000-0000-000000000002','Sandhi','Junctions where structures meet; in this context chiefly the joints of bones.','210 (Sushruta)','Sushruta Sharirasthana 5','Eight types: Kora, Ulukhala, Samudga, Pratara, Tunnasevani, Vayasatunda, Mandala, Shankhavarta.','Structural classification of joints','Fibrous, cartilaginous and synovial',
'Sushruta groups joints largely by shape; modern anatomy groups them by the tissue joining the bones.','pending_verification',true),
('33333333-0000-0000-0000-000000000003','Snayu','Fibrous binding structures that hold joints together.','900 (Sushruta)','Sushruta Sharirasthana 5','Four types: Pratanavati, Vritta, Prithu, Sushira.','Ligaments, tendons and related connective tissue','No single comparable count',
'Snayu is often explained with reference to ligaments and tendons, but no one modern term covers the same set.','pending_verification',true),
('33333333-0000-0000-0000-000000000004','Peshi','Fleshy masses that cover and support the body''s structures.','500 (Sushruta)','Sushruta Sharirasthana 5','Count: 500, with an additional group described for women.','Skeletal muscles','Commonly quoted as over 600',
'Peshi is defined and divided differently from a modern skeletal muscle, so the totals should not be equated.','pending_verification',true);

insert into classification_types (classification_id,position,name,description)
select ('33333333-0000-0000-0000-00000000000'||c)::uuid, p, n, d from (values
(1,1,'Kapala','Flat, curved bones such as those of the skull'),(1,2,'Ruchaka','Teeth'),(1,3,'Taruna','Soft, cartilaginous bones such as nose and ear'),(1,4,'Valaya','Curved, ring-like bones such as ribs'),(1,5,'Nalaka','Long, tubular bones'),
(2,1,'Kora','Hinge-like, as in fingers, wrist, ankle, knee and elbow'),(2,2,'Ulukhala','Mortar and pestle form, as in axilla, groin and teeth'),(2,3,'Samudga','Casket-like, as at shoulder peak and pelvis'),(2,4,'Pratara','Flat, gliding, as in the neck and back vertebrae'),(2,5,'Tunnasevani','Stitched seam, as in the skull'),(2,6,'Vayasatunda','Crow-beak form, at the two sides of the jaw'),(2,7,'Mandala','Circular, in throat, heart, eye and kloma'),(2,8,'Shankhavarta','Conch spiral, in ear and nose passages'),
(3,1,'Pratanavati','Branching; in limbs and joints'),(3,2,'Vritta','Round cords (kandara)'),(3,3,'Prithu','Broad; in sides, chest, back and head'),(3,4,'Sushira','Hollow or perforated; at ends of amashaya, pakvashaya and basti')) t(c,p,n,d);

insert into exercises (id,kind,item_id,title) values ('44444444-0000-0000-0000-000000000001','shloka','11111111-0000-0000-0000-000000000002','Meaning check');
insert into exercise_questions (exercise_id,prompt,options,correct_index,explanation) values
('44444444-0000-0000-0000-000000000001','Which of these are the doshas of the mind?',array['Rajas and tamas','Vayu and pitta','Pitta and kapha','Sattva and vayu'],0,'The second line names rajas and tamas.'),
('44444444-0000-0000-0000-000000000001','What does "शारीरो दोषसंग्रहः" refer to?',array['The group of bodily doshas','The seven dhatus','The waste products','The digestive fires'],0,'Sharira means bodily.');
