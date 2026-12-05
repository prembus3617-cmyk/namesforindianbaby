/**
 * Curated name lists (/lists/<slug>): themed pages people search for, such as names from the Ramayana or popular girl
 * names. Each list is hand-picked names first, then any other name whose meaning matches, most popular first.
 * Names that aren't in the database are skipped, so a list never links to a missing page.
 */
import type { NameIndexEntry } from './names';

export interface TwinPair {
    a: string;
    b: string;
    why: string;
}

export interface NameList {
    slug: string;
    /** Page heading and title. */
    title: string;
    /** One line for cards, the share image and search results. */
    description: string;
    /** Opening paragraphs. */
    intro: string[];
    /** Names to show first, in this order. */
    pick?: string[];
    /** Any other name this matches is added after the picks. */
    match?: (n: NameIndexEntry) => boolean;
    /** Twin and sibling pairs, for the twins list. */
    pairs?: TwinPair[];
    /** Related lists to suggest at the bottom. */
    related: string[];
}

/** Whole words in a name's meaning, ignoring case. */
const meaningHas = (...words: string[]) => {
    const re = new RegExp(`\\b(${words.join('|')})\\b`, 'i');
    return (n: NameIndexEntry) => re.test(n.meaning);
};

export const LIST_LIMIT = 60;

export const NAME_LISTS: NameList[] = [
    {
        slug: 'popular-baby-boy-names',
        title: 'Popular Indian baby boy names',
        description: 'The boy names Indian parents are choosing most often right now, with meanings, rashi and nakshatra.',
        intro: [
            'These are the boy names Indian parents are choosing most often right now. Short, two-syllable Sanskrit names such as Aarav, Vihaan and Advik lead the way: easy to say in any language, with meanings like peace, dawn and uniqueness.',
            'The list is drawn from the names families look at and shortlist on this site, together with the names most often chosen in recent years. It is not an official birth register. Tap any name to see its meaning, rashi, nakshatra and lucky number.',
        ],
        pick: ['Aarav', 'Vihaan', 'Vivaan', 'Advik', 'Reyansh', 'Ayaan', 'Arjun', 'Shivansh', 'Atharv', 'Kabir', 'Ishaan', 'Aditya', 'Rudra', 'Shaurya', 'Dhruv', 'Kiaan', 'Advait', 'Vedant', 'Ansh', 'Krishna', 'Sai', 'Arnav', 'Aryan', 'Yuvraj', 'Veer', 'Madhav', 'Kartik', 'Daksh', 'Rivaan', 'Ivaan', 'Laksh', 'Shivay', 'Ved', 'Pranav', 'Parth', 'Rishi', 'Agastya', 'Ritvik', 'Samarth', 'Siddharth', 'Om', 'Dev', 'Yash', 'Raghav', 'Tejas', 'Soham', 'Darsh', 'Utkarsh', 'Vansh', 'Viraj', 'Lakshya', 'Ekansh', 'Moksh', 'Rehaan', 'Ayan', 'Karan', 'Rohan', 'Harsh', 'Samar', 'Ojas'],
        related: ['popular-baby-girl-names', 'krishna-names', 'shiva-names'],
    },
    {
        slug: 'popular-baby-girl-names',
        title: 'Popular Indian baby girl names',
        description: 'The girl names Indian parents are choosing most often right now, with meanings, rashi and nakshatra.',
        intro: [
            'These are the girl names Indian parents are choosing most often right now. Soft, flowing names such as Aadhya, Saanvi, Anaya and Myra are favourites: they sound modern but carry old meanings, from the first power to Goddess Lakshmi.',
            'The list is drawn from the names families look at and shortlist on this site, together with the names most often chosen in recent years. It is not an official birth register. Tap any name to see its meaning, rashi, nakshatra and lucky number.',
        ],
        pick: ['Aadhya', 'Saanvi', 'Ananya', 'Anaya', 'Myra', 'Diya', 'Pari', 'Anika', 'Navya', 'Kiara', 'Aarna', 'Inaya', 'Zoya', 'Avni', 'Ira', 'Kavya', 'Aavya', 'Vanya', 'Arya', 'Riya', 'Siya', 'Aarohi', 'Ahana', 'Prisha', 'Amaira', 'Samaira', 'Shanaya', 'Advika', 'Vamika', 'Ishita', 'Jhanvi', 'Meera', 'Tara', 'Tanvi', 'Aditi', 'Shreya', 'Shriya', 'Isha', 'Nitya', 'Kashvi', 'Anvi', 'Jiya', 'Pihu', 'Vedika', 'Mahika', 'Lavanya', 'Dhriti', 'Charvi', 'Naavya', 'Miraya', 'Ridhima', 'Siddhi', 'Nandini', 'Khushi', 'Gauri', 'Radha', 'Sara', 'Zara', 'Veda', 'Mahi'],
        related: ['popular-baby-boy-names', 'goddess-names', 'light-and-diwali-names'],
    },
    {
        slug: 'ramayana-names',
        title: 'Baby names from the Ramayana',
        description: 'Names of Ram, Sita, Lakshman, Hanuman and others from the Ramayana, with their meanings.',
        intro: [
            'The Ramayana has given India some of its most loved names. Ram and Sita stand for duty and devotion, Lakshman and Bharat for a brother’s loyalty, and Hanuman for strength and faith.',
            'Here are names of the epic’s heroes and heroines, along with names whose meanings point back to them, such as Raghav (of the Raghu clan) and Janaki (daughter of King Janak).',
        ],
        pick: ['Ram', 'Sita', 'Lakshman', 'Bharat', 'Shatrughna', 'Hanuman', 'Janaki', 'Vaidehi', 'Maithili', 'Urmila', 'Kaushalya', 'Sumitra', 'Raghav', 'Raghunandan', 'Lav', 'Kush', 'Angad', 'Jatayu', 'Siya', 'Ramesh'],
        match: meaningHas('rama', 'ram', 'sita', 'lakshmana', 'lakshman', 'hanuman', 'bharata', 'ayodhya', 'janaki', 'raghu', 'ramayana', 'shatrughna', 'urmila', 'kaushalya', 'sugriva', 'angad'),
        related: ['mahabharata-names', 'krishna-names', 'twin-names'],
    },
    {
        slug: 'mahabharata-names',
        title: 'Baby names from the Mahabharata',
        description: 'Names of Arjun, Draupadi, Abhimanyu and other heroes of the Mahabharata, with their meanings.',
        intro: [
            'The Mahabharata is full of strong, memorable names. Arjun, the great archer, is still one of India’s favourite boy names, and Parth, Dhananjay and Kaunteya are all names for him too.',
            'This list gathers the Pandavas and their family, other heroes and heroines of the epic, and names whose meanings come from its stories.',
        ],
        pick: ['Arjun', 'Parth', 'Dhananjay', 'Bhim', 'Yudhishthir', 'Nakul', 'Sahadev', 'Draupadi', 'Kunti', 'Abhimanyu', 'Karna', 'Bhishma', 'Subhadra', 'Uttara', 'Gandhari', 'Vidur', 'Sanjay', 'Kripa'],
        match: meaningHas('mahabharata', 'pandava', 'pandavas', 'arjuna', 'arjun', 'draupadi', 'bhishma', 'karna', 'abhimanyu', 'yudhishthira', 'bhima', 'nakula', 'sahadeva', 'kunti', 'drona', 'kaurava', 'kauravas'),
        related: ['ramayana-names', 'krishna-names', 'twin-names'],
    },
    {
        slug: 'krishna-names',
        title: 'Names of Lord Krishna for baby boys',
        description: 'Krishna’s many names, from Madhav and Keshav to Govind and Murari, with their meanings.',
        intro: [
            'Lord Krishna is known by hundreds of names, each describing a side of him: Madhav (sweet as honey), Gopal (protector of cows), Murari (enemy of the demon Mura) and Keshav (the one with beautiful hair).',
            'Many parents choose one of these as a blessing. Here are Krishna’s names and other names whose meanings refer to him.',
        ],
        pick: ['Krishna', 'Madhav', 'Keshav', 'Gopal', 'Govind', 'Murari', 'Kanha', 'Kanhaiya', 'Mohan', 'Shyam', 'Ghanshyam', 'Vasudev', 'Damodar', 'Hari', 'Kishan', 'Murli', 'Girdhar', 'Nandlal', 'Darsh', 'Advik'],
        match: meaningHas('krishna', 'govinda', 'gopal', 'gopala', 'murari', 'keshav', 'kanha', 'madhav'),
        related: ['shiva-names', 'ramayana-names', 'popular-baby-boy-names'],
    },
    {
        slug: 'shiva-names',
        title: 'Names of Lord Shiva for baby boys',
        description: 'Names of Lord Shiva, such as Rudra, Shivansh, Mahesh and Neelkanth, with their meanings.',
        intro: [
            'Names of Lord Shiva are a favourite for boys born on Mondays, during the month of Shravan, or around Maha Shivratri. Rudra, Shivansh and Shivay are among the most chosen names in India today.',
            'Here are Shiva’s names and names that carry his blessing, from Mahadev (the great god) to Neelkanth (the blue-throated one).',
        ],
        pick: ['Shiv', 'Shivansh', 'Shivay', 'Rudra', 'Rudransh', 'Mahesh', 'Mahadev', 'Shankar', 'Neelkanth', 'Bholenath', 'Ishaan', 'Eeshan', 'Kailash', 'Trilok', 'Omkar', 'Somnath', 'Vishwanath', 'Shambhu', 'Nataraj'],
        match: meaningHas('shiva', 'shiv', 'mahadev', 'shankar', 'rudra'),
        related: ['ganesha-names', 'krishna-names', 'goddess-names'],
    },
    {
        slug: 'goddess-names',
        title: 'Baby girl names of Hindu goddesses',
        description: 'Names of Lakshmi, Durga, Parvati and Saraswati for baby girls, with their meanings.',
        intro: [
            'Naming a daughter after a goddess is one of the oldest Indian traditions. Lakshmi brings wealth and good fortune, Saraswati knowledge and music, and Durga and Parvati strength and grace.',
            'This list brings together the goddesses’ own names and the many names that describe them, such as Aadhya (the first power), Vaishnavi and Gauri.',
        ],
        pick: ['Lakshmi', 'Saraswati', 'Durga', 'Parvati', 'Gauri', 'Uma', 'Aadhya', 'Vaishnavi', 'Shreya', 'Shriya', 'Anika', 'Ishani', 'Bhavani', 'Ambika', 'Shakti', 'Kamala', 'Padma', 'Vani', 'Sharada'],
        match: (n) => n.gender !== 'Boy' && meaningHas('lakshmi', 'durga', 'parvati', 'saraswati', 'goddess')(n),
        related: ['popular-baby-girl-names', 'shiva-names', 'light-and-diwali-names'],
    },
    {
        slug: 'ganesha-names',
        title: 'Names of Lord Ganesha for baby boys',
        description: 'Names of Lord Ganesha, from Vinayak to Gajanan, for a baby born around Ganesh Chaturthi or any time.',
        intro: [
            'Lord Ganesha removes obstacles and is prayed to before every new beginning, which makes his names a lovely choice for a baby. They are especially popular for boys born around Ganesh Chaturthi.',
            'Here are his names, such as Vinayak, Gajanan and Ekadant, and other names whose meanings refer to him.',
        ],
        pick: ['Ganesh', 'Ganpati', 'Vinayak', 'Gajanan', 'Ekadant', 'Lambodar', 'Vighnesh', 'Heramb'],
        match: meaningHas('ganesha', 'ganesh', 'ganapati', 'vinayak'),
        related: ['shiva-names', 'krishna-names', 'popular-baby-boy-names'],
    },
    {
        slug: 'light-and-diwali-names',
        title: 'Names meaning light, for Diwali babies',
        description: 'Names that mean light, lamp, radiance and glow: a happy choice for a baby born around Diwali.',
        intro: [
            'Diwali is the festival of lights, and a baby born around it is often given a name that means light: Diya and Deepak (lamp), Jyoti (flame), Prakash (brightness) or Roshni (light).',
            'These names suit any baby, whatever their birthday. Here are names for boys and girls whose meanings are about light, lamps and radiance.',
        ],
        pick: ['Diya', 'Deepak', 'Deepika', 'Jyoti', 'Prakash', 'Roshni', 'Roshan', 'Deep', 'Dipti', 'Tejas', 'Ujjwal', 'Lakshmi', 'Kashvi', 'Prabha', 'Aarush'],
        match: meaningHas('lamp', 'light', 'radiance', 'radiant', 'lights', 'glow', 'festival', 'diwali'),
        related: ['names-from-nature', 'goddess-names', 'popular-baby-girl-names'],
    },
    {
        slug: 'names-from-nature',
        title: 'Baby names inspired by nature',
        description: 'Names that mean river, flower, lotus, sky, earth and rain, for boys and girls.',
        intro: [
            'Indian names are full of nature: rivers such as Ganga and Kaveri, flowers such as Kamal and Juhi, the earth (Prithvi, Avni) and the sky (Akash, Vyom).',
            'These names are gentle and easy to love. Here are names for boys and girls whose meanings come from rivers, flowers, trees, mountains, rain and sky.',
        ],
        pick: ['Avni', 'Prithvi', 'Akash', 'Vyom', 'Ganga', 'Kaveri', 'Kamal', 'Padma', 'Juhi', 'Nila', 'Megha', 'Varsha', 'Arnav', 'Sagar', 'Himani', 'Vanya', 'Pallavi'],
        match: meaningHas('river', 'flower', 'lotus', 'tree', 'forest', 'mountain', 'ocean', 'rain', 'cloud', 'earth', 'leaf', 'blossom'),
        related: ['light-and-diwali-names', 'short-baby-names', 'popular-baby-girl-names'],
    },
    {
        slug: 'short-baby-names',
        title: 'Short Indian baby names (3 and 4 letters)',
        description: 'Short, sweet Indian baby names of three or four letters, easy to say anywhere in the world.',
        intro: [
            'Short names travel well. A three- or four-letter name such as Ira, Ved, Diya or Om is easy to spell and to say in any language, sits nicely before a long surname, and rarely gets shortened into a nickname.',
            'Here are short names for boys and girls, most popular first.',
        ],
        pick: ['Ira', 'Ved', 'Om', 'Dev', 'Diya', 'Myra', 'Ansh', 'Yash', 'Riya', 'Siya', 'Isha', 'Veer', 'Ayan', 'Neel', 'Tara', 'Pari', 'Mahi', 'Jiya', 'Avni', 'Shiv', 'Ram', 'Hari', 'Jai', 'Zoya', 'Zara', 'Sara', 'Arya', 'Ojas', 'Kush', 'Tej'],
        match: (n) => n.name.length <= 4,
        related: ['popular-baby-boy-names', 'popular-baby-girl-names', 'names-from-nature'],
    },
    {
        slug: 'twin-names',
        title: 'Twin baby names that go together',
        description: 'Indian name pairs for twins: brothers, sisters, or a boy and a girl, with names that match in sound or meaning.',
        intro: [
            'Twins are a double blessing, and many parents like their names to belong together. Some pairs come from the epics, such as Lav and Kush, the twin sons of Ram and Sita. Others match in meaning, like Prithvi and Akash (earth and sky), or simply in sound, like Aarav and Aarohi.',
            'Tap either name to see its meaning, rashi and nakshatra, and to check that it suits each baby’s birth star.',
        ],
        pairs: [
            { a: 'Lav', b: 'Kush', why: 'The twin sons of Ram and Sita' },
            { a: 'Nakul', b: 'Sahadev', why: 'The twin Pandava brothers of the Mahabharata' },
            { a: 'Ram', b: 'Shyam', why: 'Two names of the divine, often said together' },
            { a: 'Vihaan', b: 'Vivaan', why: 'Dawn and full of life, and they rhyme' },
            { a: 'Aarav', b: 'Aarush', why: 'Peace and the first ray of the sun' },
            { a: 'Ishaan', b: 'Ivaan', why: 'Two modern favourites with the same rhythm' },
            { a: 'Surya', b: 'Chandra', why: 'The sun and the moon' },
            { a: 'Ganga', b: 'Yamuna', why: 'India’s two sacred sister rivers' },
            { a: 'Usha', b: 'Sandhya', why: 'Dawn and dusk' },
            { a: 'Jaya', b: 'Vijaya', why: 'Victory and triumph' },
            { a: 'Riya', b: 'Siya', why: 'Sweet, short and rhyming' },
            { a: 'Gurleen', b: 'Harleen', why: 'Absorbed in the Guru, absorbed in God' },
            { a: 'Prithvi', b: 'Akash', why: 'Earth and sky' },
            { a: 'Aarav', b: 'Aarohi', why: 'A boy and a girl: peace and a rising melody' },
            { a: 'Shiv', b: 'Shakti', why: 'A boy and a girl: Shiva and his divine power' },
            { a: 'Dhruv', b: 'Tara', why: 'A boy and a girl: the pole star and a star' },
            { a: 'Anay', b: 'Ananya', why: 'A boy and a girl: matching sounds and meanings' },
            { a: 'Zain', b: 'Zoya', why: 'A boy and a girl: beauty and light' },
            { a: 'Harpreet', b: 'Manpreet', why: 'Love for God, love from the heart' },
            { a: 'Ayaan', b: 'Inaya', why: 'A boy and a girl: God’s gift and God’s care' },
        ],
        related: ['ramayana-names', 'mahabharata-names', 'short-baby-names'],
    },
    {
        slug: 'popular-muslim-baby-names',
        title: 'Popular Muslim baby names in India',
        description: 'Muslim names Indian families love, from Ayaan and Kabir to Inaya and Zoya, with Urdu spellings and meanings.',
        intro: [
            'Muslim families in India often choose names with Arabic, Persian or Urdu roots that are also easy to say in every Indian language. Ayaan, Kabir, Rehan, Inaya, Zoya and Zara are among the best loved today.',
            'Here are popular boy and girl names, many with their Urdu spelling and a pronunciation guide on the name page.',
        ],
        pick: ['Ayaan', 'Kabir', 'Rehan', 'Rehaan', 'Arhaan', 'Zayan', 'Zain', 'Rayan', 'Amaan', 'Aman', 'Hamza', 'Ibrahim', 'Imran', 'Irfan', 'Faiz', 'Zaid', 'Inaya', 'Zoya', 'Zara', 'Sara', 'Ayesha', 'Aisha', 'Fatima', 'Mariam', 'Noor', 'Sana', 'Hiba', 'Alina', 'Aliya', 'Naira', 'Aayat', 'Mannat', 'Suhana', 'Ruhi', 'Ayra'],
        match: (n) => n.religion === 'muslim',
        related: ['popular-sikh-baby-names', 'popular-baby-boy-names', 'popular-baby-girl-names'],
    },
    {
        slug: 'popular-sikh-baby-names',
        title: 'Popular Sikh baby names',
        description: 'Sikh and Punjabi names, from Harpreet and Gurleen to Fateh and Ekam, with Gurmukhi spellings and meanings.',
        intro: [
            'Most Sikh first names are used for boys and girls alike, with Singh or Kaur after them. Many are chosen through the Naam Karan ceremony, when the first letter of a hymn opened at random in the Guru Granth Sahib guides the name.',
            'Here are popular Sikh names, many with their Gurmukhi spelling and a pronunciation guide on the name page.',
        ],
        pick: ['Harpreet', 'Gurpreet', 'Jaspreet', 'Manpreet', 'Navneet', 'Simran', 'Harleen', 'Gurleen', 'Jasmeet', 'Gurnoor', 'Harjot', 'Prabhjot', 'Manjot', 'Fateh', 'Arjan', 'Ekam', 'Kirat', 'Sukhmani', 'Japji'],
        match: (n) => n.religion === 'sikh',
        related: ['popular-muslim-baby-names', 'twin-names', 'popular-baby-boy-names'],
    },
];

export const getList = (slug: string) => NAME_LISTS.find((l) => l.slug === slug);

/** The names in a list: picks first (in order), then matches, most popular first. */
export function namesForList(list: NameList, all: NameIndexEntry[]): NameIndexEntry[] {
    const byName = new Map(all.map((n) => [n.name.toLowerCase(), n]));
    const picked = (list.pick ?? []).map((p) => byName.get(p.toLowerCase())).filter((n): n is NameIndexEntry => !!n);
    const seen = new Set(picked.map((n) => n.slug));
    const matched = list.match ? all.filter((n) => !seen.has(n.slug) && list.match!(n)) : [];
    return [...picked, ...matched].slice(0, LIST_LIMIT);
}

/** The twin pairs whose names both exist. */
export function pairsForList(list: NameList, all: NameIndexEntry[]) {
    const byName = new Map(all.map((n) => [n.name.toLowerCase(), n]));
    return (list.pairs ?? []).flatMap((p) => {
        const a = byName.get(p.a.toLowerCase());
        const b = byName.get(p.b.toLowerCase());
        return a && b ? [{ a, b, why: p.why }] : [];
    });
}
