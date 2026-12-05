/**
 * Cities a baby might be born in, for the birth nakshatra finder. The place only sets the time zone (the Moon's
 * nakshatra is the same everywhere on Earth at one instant), so each city carries just its IANA time zone.
 * Kept in the bundle so the birth details never leave the parent's device.
 */

export interface BirthCity {
    name: string;
    /** State for Indian cities, otherwise state/province and country */
    region: string;
    zone: string;
    /** Other spellings people search for, e.g. Bangalore for Bengaluru */
    aka?: string[];
}

const IN = 'Asia/Kolkata';

// [name, region, aka?]
const INDIA: [string, string, string[]?][] = [
    ['Mumbai', 'Maharashtra', ['Bombay']], ['Pune', 'Maharashtra', ['Poona']], ['Nagpur', 'Maharashtra'],
    ['Nashik', 'Maharashtra', ['Nasik']], ['Thane', 'Maharashtra'], ['Navi Mumbai', 'Maharashtra'],
    ['Aurangabad', 'Maharashtra', ['Chhatrapati Sambhajinagar']], ['Solapur', 'Maharashtra'], ['Kolhapur', 'Maharashtra'],
    ['Amravati', 'Maharashtra'], ['Nanded', 'Maharashtra'], ['Sangli', 'Maharashtra'], ['Jalgaon', 'Maharashtra'],
    ['Ahmednagar', 'Maharashtra', ['Ahilyanagar']], ['Latur', 'Maharashtra'], ['Akola', 'Maharashtra'],
    ['Delhi', 'Delhi', ['New Delhi']], ['Noida', 'Uttar Pradesh'], ['Greater Noida', 'Uttar Pradesh'],
    ['Ghaziabad', 'Uttar Pradesh'], ['Gurugram', 'Haryana', ['Gurgaon']], ['Faridabad', 'Haryana'],
    ['Bengaluru', 'Karnataka', ['Bangalore']], ['Mysuru', 'Karnataka', ['Mysore']], ['Mangaluru', 'Karnataka', ['Mangalore']],
    ['Hubballi', 'Karnataka', ['Hubli']], ['Dharwad', 'Karnataka'], ['Belagavi', 'Karnataka', ['Belgaum']],
    ['Kalaburagi', 'Karnataka', ['Gulbarga']], ['Davanagere', 'Karnataka'], ['Ballari', 'Karnataka', ['Bellary']],
    ['Shivamogga', 'Karnataka', ['Shimoga']], ['Tumakuru', 'Karnataka', ['Tumkur']], ['Udupi', 'Karnataka'],
    ['Chennai', 'Tamil Nadu', ['Madras']], ['Coimbatore', 'Tamil Nadu', ['Kovai']], ['Madurai', 'Tamil Nadu'],
    ['Tiruchirappalli', 'Tamil Nadu', ['Trichy']], ['Salem', 'Tamil Nadu'], ['Tirunelveli', 'Tamil Nadu'],
    ['Tiruppur', 'Tamil Nadu', ['Tirupur']], ['Vellore', 'Tamil Nadu'], ['Erode', 'Tamil Nadu'],
    ['Thanjavur', 'Tamil Nadu', ['Tanjore']], ['Thoothukudi', 'Tamil Nadu', ['Tuticorin']], ['Kanchipuram', 'Tamil Nadu'],
    ['Nagercoil', 'Tamil Nadu'], ['Hosur', 'Tamil Nadu'],
    ['Hyderabad', 'Telangana'], ['Secunderabad', 'Telangana'], ['Warangal', 'Telangana'], ['Karimnagar', 'Telangana'],
    ['Nizamabad', 'Telangana'], ['Khammam', 'Telangana'],
    ['Visakhapatnam', 'Andhra Pradesh', ['Vizag']], ['Vijayawada', 'Andhra Pradesh'], ['Guntur', 'Andhra Pradesh'],
    ['Nellore', 'Andhra Pradesh'], ['Tirupati', 'Andhra Pradesh'], ['Kurnool', 'Andhra Pradesh'],
    ['Rajahmundry', 'Andhra Pradesh', ['Rajamahendravaram']], ['Kakinada', 'Andhra Pradesh'], ['Kadapa', 'Andhra Pradesh'],
    ['Anantapur', 'Andhra Pradesh'], ['Amaravati', 'Andhra Pradesh'],
    ['Thiruvananthapuram', 'Kerala', ['Trivandrum']], ['Kochi', 'Kerala', ['Cochin', 'Ernakulam']],
    ['Kozhikode', 'Kerala', ['Calicut']], ['Thrissur', 'Kerala', ['Trichur']], ['Kollam', 'Kerala', ['Quilon']],
    ['Kannur', 'Kerala', ['Cannanore']], ['Kottayam', 'Kerala'], ['Palakkad', 'Kerala', ['Palghat']],
    ['Alappuzha', 'Kerala', ['Alleppey']], ['Malappuram', 'Kerala'],
    ['Kolkata', 'West Bengal', ['Calcutta']], ['Howrah', 'West Bengal'], ['Durgapur', 'West Bengal'],
    ['Asansol', 'West Bengal'], ['Siliguri', 'West Bengal'], ['Kharagpur', 'West Bengal'],
    ['Ahmedabad', 'Gujarat', ['Amdavad']], ['Surat', 'Gujarat'], ['Vadodara', 'Gujarat', ['Baroda']],
    ['Rajkot', 'Gujarat'], ['Bhavnagar', 'Gujarat'], ['Jamnagar', 'Gujarat'], ['Gandhinagar', 'Gujarat'],
    ['Junagadh', 'Gujarat'], ['Anand', 'Gujarat'], ['Bhuj', 'Gujarat'],
    ['Jaipur', 'Rajasthan'], ['Jodhpur', 'Rajasthan'], ['Udaipur', 'Rajasthan'], ['Kota', 'Rajasthan'],
    ['Ajmer', 'Rajasthan'], ['Bikaner', 'Rajasthan'], ['Alwar', 'Rajasthan'], ['Bhilwara', 'Rajasthan'],
    ['Lucknow', 'Uttar Pradesh'], ['Kanpur', 'Uttar Pradesh'], ['Varanasi', 'Uttar Pradesh', ['Banaras', 'Benares', 'Kashi']],
    ['Prayagraj', 'Uttar Pradesh', ['Allahabad']], ['Agra', 'Uttar Pradesh'], ['Meerut', 'Uttar Pradesh'],
    ['Bareilly', 'Uttar Pradesh'], ['Aligarh', 'Uttar Pradesh'], ['Moradabad', 'Uttar Pradesh'],
    ['Gorakhpur', 'Uttar Pradesh'], ['Ayodhya', 'Uttar Pradesh', ['Faizabad']], ['Mathura', 'Uttar Pradesh'],
    ['Jhansi', 'Uttar Pradesh'], ['Saharanpur', 'Uttar Pradesh'],
    ['Patna', 'Bihar'], ['Gaya', 'Bihar'], ['Bhagalpur', 'Bihar'], ['Muzaffarpur', 'Bihar'], ['Darbhanga', 'Bihar'],
    ['Ranchi', 'Jharkhand'], ['Jamshedpur', 'Jharkhand'], ['Dhanbad', 'Jharkhand'], ['Bokaro', 'Jharkhand'],
    ['Bhubaneswar', 'Odisha'], ['Cuttack', 'Odisha'], ['Rourkela', 'Odisha'], ['Puri', 'Odisha'], ['Berhampur', 'Odisha'],
    ['Bhopal', 'Madhya Pradesh'], ['Indore', 'Madhya Pradesh'], ['Jabalpur', 'Madhya Pradesh'],
    ['Gwalior', 'Madhya Pradesh'], ['Ujjain', 'Madhya Pradesh'], ['Sagar', 'Madhya Pradesh'],
    ['Raipur', 'Chhattisgarh'], ['Bhilai', 'Chhattisgarh'], ['Bilaspur', 'Chhattisgarh'],
    ['Chandigarh', 'Chandigarh'], ['Ludhiana', 'Punjab'], ['Amritsar', 'Punjab'], ['Jalandhar', 'Punjab'],
    ['Patiala', 'Punjab'], ['Bathinda', 'Punjab'], ['Mohali', 'Punjab'],
    ['Panipat', 'Haryana'], ['Ambala', 'Haryana'], ['Karnal', 'Haryana'], ['Rohtak', 'Haryana'], ['Hisar', 'Haryana'],
    ['Dehradun', 'Uttarakhand'], ['Haridwar', 'Uttarakhand'], ['Rishikesh', 'Uttarakhand'], ['Haldwani', 'Uttarakhand'],
    ['Shimla', 'Himachal Pradesh'], ['Dharamshala', 'Himachal Pradesh'], ['Mandi', 'Himachal Pradesh'],
    ['Srinagar', 'Jammu and Kashmir'], ['Jammu', 'Jammu and Kashmir'], ['Leh', 'Ladakh'],
    ['Guwahati', 'Assam'], ['Dibrugarh', 'Assam'], ['Silchar', 'Assam'], ['Jorhat', 'Assam'],
    ['Shillong', 'Meghalaya'], ['Imphal', 'Manipur'], ['Agartala', 'Tripura'], ['Aizawl', 'Mizoram'],
    ['Kohima', 'Nagaland'], ['Dimapur', 'Nagaland'], ['Itanagar', 'Arunachal Pradesh'], ['Gangtok', 'Sikkim'],
    ['Panaji', 'Goa', ['Panjim']], ['Margao', 'Goa', ['Madgaon']], ['Vasco da Gama', 'Goa'],
    ['Puducherry', 'Puducherry', ['Pondicherry']], ['Port Blair', 'Andaman and Nicobar Islands', ['Sri Vijaya Puram']],
];

// [name, region, zone, aka?]
const WORLD: [string, string, string, string[]?][] = [
    ['Dubai', 'UAE', 'Asia/Dubai'], ['Abu Dhabi', 'UAE', 'Asia/Dubai'], ['Sharjah', 'UAE', 'Asia/Dubai'],
    ['Muscat', 'Oman', 'Asia/Muscat'], ['Doha', 'Qatar', 'Asia/Qatar'], ['Kuwait City', 'Kuwait', 'Asia/Kuwait'],
    ['Manama', 'Bahrain', 'Asia/Bahrain'], ['Riyadh', 'Saudi Arabia', 'Asia/Riyadh'], ['Jeddah', 'Saudi Arabia', 'Asia/Riyadh'],
    ['Dammam', 'Saudi Arabia', 'Asia/Riyadh'],
    ['Kathmandu', 'Nepal', 'Asia/Kathmandu'], ['Colombo', 'Sri Lanka', 'Asia/Colombo'], ['Dhaka', 'Bangladesh', 'Asia/Dhaka'],
    ['Thimphu', 'Bhutan', 'Asia/Thimphu'], ['Malé', 'Maldives', 'Indian/Maldives', ['Male']],
    ['Singapore', 'Singapore', 'Asia/Singapore'], ['Kuala Lumpur', 'Malaysia', 'Asia/Kuala_Lumpur'],
    ['Bangkok', 'Thailand', 'Asia/Bangkok'], ['Hong Kong', 'China', 'Asia/Hong_Kong'], ['Tokyo', 'Japan', 'Asia/Tokyo'],
    ['London', 'England, UK', 'Europe/London'], ['Leicester', 'England, UK', 'Europe/London'],
    ['Birmingham', 'England, UK', 'Europe/London'], ['Manchester', 'England, UK', 'Europe/London'],
    ['Leeds', 'England, UK', 'Europe/London'], ['Bradford', 'England, UK', 'Europe/London'],
    ['Glasgow', 'Scotland, UK', 'Europe/London'], ['Edinburgh', 'Scotland, UK', 'Europe/London'],
    ['Cardiff', 'Wales, UK', 'Europe/London'], ['Belfast', 'Northern Ireland, UK', 'Europe/London'],
    ['Dublin', 'Ireland', 'Europe/Dublin'], ['Amsterdam', 'Netherlands', 'Europe/Amsterdam'], ['Paris', 'France', 'Europe/Paris'],
    ['Berlin', 'Germany', 'Europe/Berlin'], ['Frankfurt', 'Germany', 'Europe/Berlin'], ['Munich', 'Germany', 'Europe/Berlin'],
    ['Zurich', 'Switzerland', 'Europe/Zurich'], ['Stockholm', 'Sweden', 'Europe/Stockholm'], ['Rome', 'Italy', 'Europe/Rome'],
    ['Milan', 'Italy', 'Europe/Rome'], ['Madrid', 'Spain', 'Europe/Madrid'], ['Lisbon', 'Portugal', 'Europe/Lisbon'],
    ['New York', 'New York, USA', 'America/New_York', ['NYC']], ['New Jersey', 'USA', 'America/New_York', ['Edison', 'Jersey City']],
    ['Boston', 'Massachusetts, USA', 'America/New_York'], ['Philadelphia', 'Pennsylvania, USA', 'America/New_York'],
    ['Washington, D.C.', 'USA', 'America/New_York', ['Washington DC']], ['Atlanta', 'Georgia, USA', 'America/New_York'],
    ['Charlotte', 'North Carolina, USA', 'America/New_York'], ['Raleigh', 'North Carolina, USA', 'America/New_York'],
    ['Miami', 'Florida, USA', 'America/New_York'], ['Orlando', 'Florida, USA', 'America/New_York'],
    ['Tampa', 'Florida, USA', 'America/New_York'], ['Detroit', 'Michigan, USA', 'America/Detroit'],
    ['Columbus', 'Ohio, USA', 'America/New_York'], ['Pittsburgh', 'Pennsylvania, USA', 'America/New_York'],
    ['Chicago', 'Illinois, USA', 'America/Chicago'], ['Dallas', 'Texas, USA', 'America/Chicago'],
    ['Houston', 'Texas, USA', 'America/Chicago'], ['Austin', 'Texas, USA', 'America/Chicago'],
    ['San Antonio', 'Texas, USA', 'America/Chicago'], ['Minneapolis', 'Minnesota, USA', 'America/Chicago'],
    ['St. Louis', 'Missouri, USA', 'America/Chicago', ['Saint Louis']], ['Nashville', 'Tennessee, USA', 'America/Chicago'],
    ['Denver', 'Colorado, USA', 'America/Denver'], ['Salt Lake City', 'Utah, USA', 'America/Denver'],
    ['Phoenix', 'Arizona, USA', 'America/Phoenix'],
    ['Los Angeles', 'California, USA', 'America/Los_Angeles', ['LA']], ['San Francisco', 'California, USA', 'America/Los_Angeles'],
    ['San Jose', 'California, USA', 'America/Los_Angeles', ['Bay Area', 'Fremont', 'Sunnyvale']],
    ['San Diego', 'California, USA', 'America/Los_Angeles'], ['Sacramento', 'California, USA', 'America/Los_Angeles'],
    ['Seattle', 'Washington, USA', 'America/Los_Angeles', ['Redmond', 'Bellevue']], ['Portland', 'Oregon, USA', 'America/Los_Angeles'],
    ['Las Vegas', 'Nevada, USA', 'America/Los_Angeles'],
    ['Toronto', 'Ontario, Canada', 'America/Toronto'], ['Brampton', 'Ontario, Canada', 'America/Toronto'],
    ['Mississauga', 'Ontario, Canada', 'America/Toronto'], ['Ottawa', 'Ontario, Canada', 'America/Toronto'],
    ['Montreal', 'Quebec, Canada', 'America/Toronto'], ['Winnipeg', 'Manitoba, Canada', 'America/Winnipeg'],
    ['Calgary', 'Alberta, Canada', 'America/Edmonton'], ['Edmonton', 'Alberta, Canada', 'America/Edmonton'],
    ['Vancouver', 'British Columbia, Canada', 'America/Vancouver'], ['Surrey', 'British Columbia, Canada', 'America/Vancouver'],
    ['Sydney', 'New South Wales, Australia', 'Australia/Sydney'], ['Melbourne', 'Victoria, Australia', 'Australia/Melbourne'],
    ['Brisbane', 'Queensland, Australia', 'Australia/Brisbane'], ['Adelaide', 'South Australia', 'Australia/Adelaide'],
    ['Perth', 'Western Australia', 'Australia/Perth'], ['Canberra', 'Australia', 'Australia/Sydney'],
    ['Auckland', 'New Zealand', 'Pacific/Auckland'], ['Wellington', 'New Zealand', 'Pacific/Auckland'],
    ['Johannesburg', 'South Africa', 'Africa/Johannesburg'], ['Durban', 'South Africa', 'Africa/Johannesburg'],
    ['Cape Town', 'South Africa', 'Africa/Johannesburg'], ['Nairobi', 'Kenya', 'Africa/Nairobi'],
    ['Dar es Salaam', 'Tanzania', 'Africa/Dar_es_Salaam'], ['Kampala', 'Uganda', 'Africa/Kampala'],
    ['Port Louis', 'Mauritius', 'Indian/Mauritius'], ['Suva', 'Fiji', 'Pacific/Fiji'],
    ['Port of Spain', 'Trinidad and Tobago', 'America/Port_of_Spain'], ['Georgetown', 'Guyana', 'America/Guyana'],
    ['Paramaribo', 'Suriname', 'America/Paramaribo'],
];

export const BIRTH_CITIES: BirthCity[] = [
    ...INDIA.map(([name, region, aka]) => ({ name, region, zone: IN, aka })),
    ...WORLD.map(([name, region, zone, aka]) => ({ name, region, zone, aka })),
];

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '');

/** City label as shown in the search box, e.g. "Pune, Maharashtra". */
export const cityLabel = (c: BirthCity) => (c.region === c.name ? c.name : `${c.name}, ${c.region}`);

/**
 * Cities matching what was typed: names (or other spellings) that start with it first, then any word that does,
 * then regions (so "Kerala" or "Texas" lists their cities).
 */
export function searchCities(query: string, limit = 8): BirthCity[] {
    const q = fold(query).trim();
    if (!q) return [];
    const scored: [number, BirthCity][] = [];
    for (const c of BIRTH_CITIES) {
        const names = [c.name, ...(c.aka ?? [])].map(fold);
        let score = -1;
        if (names.some((n) => n === q)) score = 0;
        else if (names.some((n) => n.startsWith(q))) score = 1;
        else if (names.some((n) => n.split(' ').some((w) => w.startsWith(q)))) score = 2;
        else if (fold(c.region).split(' ').some((w) => w.startsWith(q))) score = 3;
        if (score >= 0) scored.push([score, c]);
    }
    return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, c]) => c);
}

/** The city whose label (or name) exactly matches what's in the box, for when a visitor types it out in full. */
export function findCity(text: string): BirthCity | null {
    const q = fold(text).trim();
    if (!q) return null;
    return BIRTH_CITIES.find((c) => fold(cityLabel(c)) === q || [c.name, ...(c.aka ?? [])].some((n) => fold(n) === q)) ?? null;
}
